import React, { useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";
import FoodCard from "./FoodCard";
import { foodDrops } from "./FoodDrops";



function StudentView(props) {
  const drops = props.drops;
  const onClaim = props.onClaim;
  const claimedDrops = props.claimedDrops;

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
      <div className="food-list">
        {drops.map((drop) => (
          <FoodCard 
          key={drop.id} 
          drop={drop} 
          onClaim ={onClaim}
          />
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
