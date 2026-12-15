import React from "react";

function FoodCard(props) {
  const { drop } = props;

  return (
    <div className="food-card">
      <div className="food-card-header">
        <h3 className="food-title">{drop.title}</h3>
        <span className="food-quantity">Qty: {drop.quantity}</span>
      </div>
      <p className="food-provider"><strong>{drop.providers?.provider_name}</strong></p>
      <p className="food-location">📍 {drop.providers?.location}</p>
      <div className="dietary-tags">
        {drop.dietary_tags.map((tag, index) => (
          <span key={index} className="tag">{tag}</span>
        ))}
      </div>
      <button
        className="claim-button"
        onClick={() => props.handleClaim(drop.id)}
        disabled={drop.quantity <= 0 || props.claiming}
      >
      Claim
      </button>
    </div>
  );
}

export default FoodCard;
