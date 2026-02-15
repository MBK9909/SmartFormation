import React from 'react';
import './Card.css';

const Card = ({ title, description, image, onClick, className = '' }) => {
  return (
    <div className={`card ${className}`} onClick={onClick}>
      {image && <div className="card-image">{image}</div>}
      <div className="card-content">
        <h3 className="card-title">{title}</h3>
        {description && <p className="card-description">{description}</p>}
      </div>
    </div>
  );
};

export default Card;
