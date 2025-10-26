const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

class PaymentService {
  // Create a payment intent for an order
  static async createPaymentIntent(orderData) {
    try {
      const { amount, currency = 'usd', orderId, customerEmail } = orderData;
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: currency,
        metadata: {
          orderId: orderId,
          customerEmail: customerEmail
        },
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return {
        success: true,
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id
      };
    } catch (error) {
      console.error('Stripe payment intent creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Confirm payment and update order status
  static async confirmPayment(paymentIntentId) {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      if (paymentIntent.status === 'succeeded') {
        return {
          success: true,
          paymentIntent: paymentIntent,
          orderId: paymentIntent.metadata.orderId
        };
      } else {
        return {
          success: false,
          error: 'Payment not completed',
          status: paymentIntent.status
        };
      }
    } catch (error) {
      console.error('Stripe payment confirmation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create a customer in Stripe
  static async createCustomer(customerData) {
    try {
      const { email, name, phone, address } = customerData;
      
      const customer = await stripe.customers.create({
        email: email,
        name: name,
        phone: phone,
        address: address ? {
          line1: address.address,
          city: address.city,
          state: address.state,
          postal_code: address.zipCode,
          country: address.country || 'US'
        } : undefined
      });

      return {
        success: true,
        customerId: customer.id
      };
    } catch (error) {
      console.error('Stripe customer creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get payment methods for a customer
  static async getPaymentMethods(customerId) {
    try {
      const paymentMethods = await stripe.paymentMethods.list({
        customer: customerId,
        type: 'card',
      });

      return {
        success: true,
        paymentMethods: paymentMethods.data
      };
    } catch (error) {
      console.error('Stripe payment methods retrieval error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create a refund
  static async createRefund(paymentIntentId, amount = null) {
    try {
      const refundData = {
        payment_intent: paymentIntentId
      };

      if (amount) {
        refundData.amount = Math.round(amount * 100); // Convert to cents
      }

      const refund = await stripe.refunds.create(refundData);

      return {
        success: true,
        refund: refund
      };
    } catch (error) {
      console.error('Stripe refund creation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get payment intent details
  static async getPaymentIntent(paymentIntentId) {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      return {
        success: true,
        paymentIntent: paymentIntent
      };
    } catch (error) {
      console.error('Stripe payment intent retrieval error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = PaymentService;
