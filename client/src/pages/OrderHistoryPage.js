import React from 'react';
import { Container } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';

const OrderHistoryPage = () => {
  return (
    <>
      <Helmet>
        <title>Order History - AmazonClone</title>
        <meta name="description" content="View your order history and track your purchases." />
      </Helmet>

      <Container className="py-5">
        <h1>Order History</h1>
        <p>This page will display the user's order history.</p>
      </Container>
    </>
  );
};

export default OrderHistoryPage;
