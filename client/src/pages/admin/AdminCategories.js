import React from 'react';
import { Container } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';

const AdminCategories = () => {
  return (
    <>
      <Helmet>
        <title>Manage Categories - Admin | AmazonClone</title>
        <meta name="description" content="Admin panel for managing product categories." />
      </Helmet>

      <Container className="py-5">
        <h1>Manage Categories</h1>
        <p>This page will allow admins to manage product categories.</p>
      </Container>
    </>
  );
};

export default AdminCategories;
