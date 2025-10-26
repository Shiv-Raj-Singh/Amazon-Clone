import React from 'react';
import { Container } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';

const AdminProducts = () => {
  return (
    <>
      <Helmet>
        <title>Manage Products - Admin | AmazonClone</title>
        <meta name="description" content="Admin panel for managing products in the e-commerce platform." />
      </Helmet>

      <Container className="py-5">
        <h1>Manage Products</h1>
        <p>This page will allow admins to manage products (CRUD operations).</p>
      </Container>
    </>
  );
};

export default AdminProducts;
