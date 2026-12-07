import React, { useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";


function ProviderView(props) {
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [quantity, setQuantity] = useState("");
  const [expiry, setExpiry] = useState("");
  const [dietaryTags, setDietaryTags] = useState([]);
  const [errors, setErrors] = useState({});

function handleValidate() {
  const newErrors = {};

  if (!title.trim()) newErrors.title = "Food title is required.";
  if (!location.trim()) newErrors.location = "Location is required.";
  if (!quantity || quantity <= 0) newErrors.quantity = "Quantity must be greater than 0.";
  if (!expiry) newErrors.expiry = "Pickup expiry is required.";

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
}
  

  return (
  <div className="app-container">
    <img className="header-logo" src={ecobites_logo} alt="EcoBites logo" />
    <h2>Welcome, Provider!</h2>
      
    <nav className="nav-menu">

      <button 
          className="nav-button"
          onClick={() => props.onGoHome()}
        >
      📲 Logout
      </button>
    </nav>

      <main className="main-content">
        <div className="provider-form">

          <label>Food Title:</label>

          {errors.title && <p className="error">{errors.title}</p>}

          <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter food name"
          />
          
          <label>Location:</label>

          {errors.location && <p className="error">{errors.location}</p>}

          <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Enter pickup location"
          
          />
          <label>Quantity:</label>
          {errors.quantity && <p className="error">{errors.quantity}</p>}

          <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="Enter quantity"
          min="1"
          />

          <label>Pickup Expiry:</label>
          {errors.expiry && <p className="error">{errors.expiry}</p>}

          <input
          type="datetime-local"
          value={expiry}
          onChange={(e) => setExpiry(e.target.value)}
          />

          <label>Dietary Tags:</label>

          <button type="button" onClick={handleValidate}>
            Check Form
          </button>

          <label>
            <input
            type="checkbox"
            checked={dietaryTags.includes("Vegetarian")}
            onChange={(e) => {
              if (e.target.checked) {
                setDietaryTags([...dietaryTags, "Vegetarian"]);
              } else {
                setDietaryTags(dietaryTags.filter(tag => tag !== "Vegetarian"));
              }
            }}
            />
             Vegetarian
             </label>
             <label>
              <input
              type="checkbox"
              checked={dietaryTags.includes("Vegan")}
              onChange={(e) => {
                if (e.target.checked) {
                  setDietaryTags([...dietaryTags, "Vegan"]);
                } else {
                  setDietaryTags(dietaryTags.filter(tag => tag !== "Vegan"));
                }
              }}
              />
              Vegan
              </label>
              
              <label>
                <input
                type="checkbox"
                checked={dietaryTags.includes("Gluten-free")}
                onChange={(e) => {
                  if (e.target.checked) {
                    setDietaryTags([...dietaryTags, "Gluten-free"]);
                  } else {
                    setDietaryTags(dietaryTags.filter(tag => tag !== "Gluten-free"));
                  }
                  }}
                  />
                  Gluten-free
                  </label>
             
          </div>  
      </main>

<footer className="footer">
  <img
    className="spice-coders-logo"
    src={spice_coders_logo}
    alt="SpiceCoders logo"
  />
  SpiceCoders
</footer>

<button type="button" onClick={handleValidate}>
  Check Form
</button>

</div>
  );
}

export default ProviderView;
