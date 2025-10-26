import React from 'react';
import { Container } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';

const AdminOrders = () => {
  return (
    <>
      <Helmet>
        <title>Manage Orders - Admin | AmazonClone</title>
        <meta name="description" content="Admin panel for managing orders in the e-commerce platform." />
      </Helmet>

      <Container className="py-5">
        <h1>Manage Orders</h1>
        <p>This page will allow admins to manage and track orders.</p>
      </Container>
    </>
  );
};

export default AdminOrders;
