const express = require('express');
const Order = require('../models/Order');
const PaymentService = require('../services/PaymentService');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { validateId } = require('../middleware/validation');

const router = express.Router();

// @route   POST /api/payments/create-payment-intent
// @desc    Create payment intent
// @access  Private
router.post('/create-payment-intent', authenticateToken, async (req, res) => {
  try {
    const { amount, currency = 'usd', orderId } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Valid amount is required' });
    }

    // Create payment intent using PaymentService
    const result = await PaymentService.createPaymentIntent({
      amount,
      currency,
      orderId: orderId || '',
      customerEmail: req.user.email
    });

    if (result.success) {
      res.json({
        clientSecret: result.clientSecret,
        paymentIntentId: result.paymentIntentId
      });
    } else {
      res.status(400).json({ message: result.error });
    }
  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({ message: 'Payment intent creation failed' });
  }
});

// @route   POST /api/payments/confirm-payment
// @desc    Confirm payment and update order
// @access  Private
router.post('/confirm-payment', authenticateToken, async (req, res) => {
  try {
    const { paymentIntentId, orderId } = req.body;

    if (!paymentIntentId || !orderId) {
      return res.status(400).json({ message: 'Payment intent ID and order ID are required' });
    }

    // Confirm payment using PaymentService
    const result = await PaymentService.confirmPayment(paymentIntentId);

    if (!result.success) {
      return res.status(400).json({ message: result.error });
    }

    // Get order details
    const order = await Order.getById(orderId);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Update order payment status
    const updatedOrder = await Order.update(orderId, {
      paymentStatus: 'paid',
      status: 'confirmed'
    });

    res.json({
      message: 'Payment confirmed successfully',
      order: updatedOrder,
      paymentIntent
    });
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({ message: 'Payment confirmation failed' });
  }
});

// @route   POST /api/payments/refund
// @desc    Process refund
// @access  Private (Admin only)
router.post('/refund', authenticateToken, authorizeRoles(['admin']), async (req, res) => {
  try {
    const { orderId, amount, reason = 'requested_by_customer' } = req.body;

    if (!orderId) {
      return res.status(400).json({ message: 'Order ID is required' });
    }

    // Get order details
    const order = await Order.getById(orderId);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.paymentStatus !== 'paid') {
      return res.status(400).json({ message: 'Order is not paid' });
    }

    // Create refund in Stripe
    const refundAmount = amount ? Math.round(amount * 100) : Math.round(order.totalAmount * 100);
    
    const refund = await stripe.refunds.create({
      payment_intent: order.paymentIntentId || '',
      amount: refundAmount,
      reason: reason,
      metadata: {
        orderId: orderId,
        userId: order.userId
      }
    });

    // Update order status
    await Order.update(orderId, {
      paymentStatus: 'refunded'
    });

    res.json({
      message: 'Refund processed successfully',
      refund
    });
  } catch (error) {
    console.error('Refund error:', error);
    res.status(500).json({ message: 'Refund processing failed' });
  }
});

// @route   GET /api/payments/transactions
// @desc    Get payment transactions (Admin only)
// @access  Private (Admin only)
router.get('/transactions', authenticateToken, authorizeRoles(['admin']), async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const orders = await Order.list({
      page: parseInt(page),
      limit: parseInt(limit)
    });

    // Filter paid and refunded orders
    const transactions = orders.filter(order => 
      order.paymentStatus === 'paid' || order.paymentStatus === 'refunded'
    );

    res.json({
      transactions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(transactions.length / limit),
        totalTransactions: transactions.length,
        hasNext: parseInt(page) < Math.ceil(transactions.length / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Failed to retrieve transactions' });
  }
});

// @route   GET /api/payments/webhook
// @desc    Handle Stripe webhooks
// @access  Public
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        console.log('Payment succeeded:', paymentIntent.id);
        
        // Update order status if orderId is in metadata
        if (paymentIntent.metadata.orderId) {
          await Order.update(paymentIntent.metadata.orderId, {
            paymentStatus: 'paid',
            status: 'confirmed'
          });
        }
        break;

      case 'payment_intent.payment_failed':
        const failedPayment = event.data.object;
        console.log('Payment failed:', failedPayment.id);
        
        // Update order status if orderId is in metadata
        if (failedPayment.metadata.orderId) {
          await Order.update(failedPayment.metadata.orderId, {
            paymentStatus: 'failed'
          });
        }
        break;

      case 'charge.dispute.created':
        const dispute = event.data.object;
        console.log('Dispute created:', dispute.id);
        break;

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

module.exports = router;