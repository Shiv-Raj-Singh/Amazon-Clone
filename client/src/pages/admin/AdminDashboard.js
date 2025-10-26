import React from 'react';
import { Container } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';

const AdminDashboard = () => {
  return (
    <>
      <Helmet>
        <title>Admin Dashboard - AmazonClone</title>
        <meta name="description" content="Admin dashboard for managing the e-commerce platform." />
      </Helmet>

      <Container className="py-5">
        <h1>Admin Dashboard</h1>
        <p>This page will provide an overview of system metrics and quick access to admin functions.</p>
      </Container>
    </>
  );
};

export default AdminDashboard;
