import { supabase } from "../supabaseClient"; //new line to import supabase photos!
import React from "react";
import Countdown from "./Countdown";


// Displays a single food drop listing with provider info, dietary tags, and a claim button.
function FoodCard(props) {
  const { drop } = props;
  // Build the public photo URL from the file name stored in food_drops.image_path
  const imageUrl = drop.image_path
    ? supabase.storage.from("food-photos").getPublicUrl(drop.image_path).data.publicUrl
    : null;
  return (
    <div className="food-card">
      {/* Header row: food title and remaining quantity badge */}
      <div className="food-card-header">
        <h3 className="food-title">{drop.title}</h3>
        <span className="food-quantity">Qty: {drop.quantity}</span>
      </div>


      {/* NEW: body row puts the text on the left and the photo on the right, under the quantity */}
      <div className="food-card-body">
        {/* NEW: wrapper keeps the existing text content together in the left column */}
        <div className="food-card-info">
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
        </div>


        {/* NEW: food photo, only shown when the drop has an image_path; lazy loads when scrolled near */}
        {imageUrl && (
          <img
            className="food-card-photo"
            src={imageUrl}
            alt={drop.title}
            loading="lazy"
          />
        )}
      </div>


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