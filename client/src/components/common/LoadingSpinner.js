import React from 'react';
import { Spinner } from 'react-bootstrap';

const LoadingSpinner = ({ size = 'lg', text = 'Loading...' }) => {
  return (
    <div className="loading-spinner">
      <div className="text-center">
        <Spinner animation="border" size={size} role="status">
          <span className="visually-hidden">{text}</span>
        </Spinner>
        {text && <div className="mt-3">{text}</div>}
      </div>
    </div>
  );
};

export default LoadingSpinner;
