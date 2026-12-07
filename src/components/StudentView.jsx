import React, { useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";
import FoodCard from "./FoodCard";
import { foodDrops } from "./FoodDrops";

import CategoryPills from "./CategoryPills";


function StudentView(props) {
  const [drops, setDrops] = useState(foodDrops);
  const [claimedDrops, setClaimedDrops] = useState([]);

  const handleClaim = (dropID) =>{
    
    const selectedDrop = drops.find(drop => drop.id === dropID);

        if (!selectedDrop || selectedDrop.quantity <= 0) {
      return;
    }
    
    setClaimedDrops(prev => [...prev, selectedDrop]);

    setDrops(prevDrops =>
      prevDrops.map(drop =>
        drop.id === dropID
        /*
          Check if the food ID matches.
          If true, decrease quantity by 1.
          Otherwise, keep the original data.
        */
        ?{...drop,quantity: drop.quantity -1}
        :drop
      )
    );
  };

  // Which pill is currently selected. "All" means show everything.
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Keep only the drops that have the selected dietary tag.
  // We lower-case both sides so "Gluten-Free" matches "Gluten-free" in the data.
  const filteredDrops =
    selectedCategory === "All"
      ? drops
      : drops.filter((drop) =>
          drop.dietaryTags.some(
            (tag) => tag.toLowerCase() === selectedCategory.toLowerCase()
          )
        );

  return (
  <div className="app-container">
    <img className="header-logo" src={ecobites_logo} alt="EcoBites logo" />
    <h2>Welcome, Student!</h2>

    <nav className="nav-menu">

      <button
          className="nav-button"
          onClick={() => props.onGoHome()}
        >
      📲 Logout
      </button>

    </nav>

    <main className="main-content">
      <CategoryPills
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />
      <div className="food-list">
        {filteredDrops.map((drop) => (
          <FoodCard key={drop.id} drop={drop} onClaim ={() => handleClaim(drop.id)} />
        ))}
      </div>
    </main>
    
    {claimedDrops.map(drop => (
      <div className="pickup-pass" key={drop.id}>
        <h3>🎟️ Pickup Pass</h3>
        <p>Food: {drop.title}</p>
        <p>Location: {drop.location}</p>
        <p>Expires at: {new Date(drop.expiry).toLocaleString() || "Not set"}</p>
        </div>
      ))}

    <footer className="footer">
      <img className="spice-coders-logo" src={spice_coders_logo} alt="SpiceCoders logo"/>
      SpiceCoders
    </footer>

  </div>
  );
}

export default StudentView;
