import React from 'react';
import { Container } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';

const AdminUsers = () => {
  return (
    <>
      <Helmet>
        <title>Manage Users - Admin | AmazonClone</title>
        <meta name="description" content="Admin panel for managing users in the e-commerce platform." />
      </Helmet>

      <Container className="py-5">
        <h1>Manage Users</h1>
        <p>This page will allow admins to manage user accounts.</p>
      </Container>
    </>
  );
};

export default AdminUsers;
