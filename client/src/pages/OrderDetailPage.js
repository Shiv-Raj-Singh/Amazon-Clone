import React from 'react';
import { Container } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';

const OrderDetailPage = () => {
  return (
    <>
      <Helmet>
        <title>Order Details - AmazonClone</title>
        <meta name="description" content="View detailed information about your order." />
      </Helmet>

      <Container className="py-5">
        <h1>Order Details</h1>
        <p>This page will display detailed information about a specific order.</p>
      </Container>
    </>
  );
};

export default OrderDetailPage;
