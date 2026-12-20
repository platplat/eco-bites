import React from "react";
import Countdown from "./Countdown";

// Displays a single food drop listing with provider info, dietary tags, and a claim button.
function FoodCard(props) {
  const { drop } = props;

  return (
    <div className="food-card">
      {/* Header row: food title and remaining quantity badge */}
      <div className="food-card-header">
        <h3 className="food-title">{drop.title}</h3>
        <span className="food-quantity">Qty: {drop.quantity}</span>
      </div>

      {/* Provider name and pickup location */}
      <p className="food-provider">
        <strong>{drop.providers?.provider_name}</strong>
      </p>
      <p className="food-location">📍 {drop.providers?.location}</p>

      {/* Dietary restriction tags */}
      <div className="dietary-tags">
        {drop.dietary_tags.map((tag, index) => (
          <span key={index} className="tag">
            {tag}
          </span>
        ))}
      </div>

      <p className="claim-countdown">
        ⌛ Expires in: <Countdown target={new Date(drop.expiry)} />
      </p>

      {/* Disabled when out of stock or while a claim request is in progress */}
      {props.handleClaim && (
        <button
        className="claim-button"
        onClick={() => props.handleClaim(drop.id)}
        disabled={drop.quantity <= 0 || props.claiming}
        >
          Claim
        </button>
      )}
      
    </div>
  );
}

export default FoodCard;

