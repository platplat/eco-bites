import React, { useEffect, useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";
import { supabase } from "../supabaseClient";
import FoodCard from "./FoodCard";

function ProviderView(props) {
  const [drops, setDrops] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [quantity, setQuantity] = useState("");
  const [expiry, setExpiry] = useState("");
  const [dietaryTags, setDietaryTags] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Fetch food drops added by provider
  useEffect(() => {
    async function fetchProviderDrops() {
      const { data, error } = await supabase
        .from("food_drops")
        .select("*");

      if (error) {
        console.error("Error fetching provider food drops:", error);
      } else {
        setDrops(data || []);
      }
    }

    fetchProviderDrops();
  }, [success]);

function handleValidate() {
  const newErrors = {};

  if (!title.trim()) newErrors.title = "Food title is required.";
  if (!location.trim()) newErrors.location = "Location is required.";
  if (!quantity || quantity <= 0) newErrors.quantity = "Quantity must be greater than 0.";
  if (!expiry) newErrors.expiry = "Pickup expiry is required.";

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
}

async function handleSubmit() {
  if (!handleValidate()) return;

  setLoading(true);
  setErrors({});
  setSuccess(false);

  const { error } = await supabase.from("food_drops").insert([
    {
      title: title,
      location: location,
      quantity: parseInt(quantity),
      expiry: expiry,
      dietary_tags: dietaryTags,
      provider_name: "Provider", // Default placeholder
    },
  ]);

  setLoading(false);

  if (error) {
    setErrors({ submit: "Failed to submit: " + error.message });
  } else {
    setSuccess(true);
    setTitle("");
    setLocation("");
    setQuantity("");
    setExpiry("");
    setDietaryTags([]);
    setShowForm(false); // Hide form on successful submit
  }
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
        <div style={{ margin: "1rem 0" }}>
          <button
            className="nav-button"
            onClick={() => {
              setShowForm(!showForm);
              setSuccess(false);
              setErrors({});
            }}
          >
            {showForm ? "Cancel" : "+ Add Food Drop"}
          </button>
        </div>

        {showForm && (
          <div className="provider-form" style={{ marginBottom: "2rem" }}>
            <h3>Create New Food Drop</h3>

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

            {errors.submit && <p className="error">{errors.submit}</p>}

            <button type="button" onClick={handleSubmit} disabled={loading}>
              {loading ? "Submitting..." : "Submit Food Drop"}
            </button>

          </div>
        )}

        {success && <p className="success" style={{ textAlign: "center" }}>Food drop submitted successfully!</p>}

        <h3>Your Food Drops</h3>
        <div className="food-list">
          {drops.length === 0 ? (
            <p style={{ textAlign: "center", color: "#64748b" }}>No food drops added yet.</p>
          ) : (
            drops.map((drop) => (
              <FoodCard key={drop.id} drop={drop} />
            ))
          )}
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
</div>
  );
}

export default ProviderView;