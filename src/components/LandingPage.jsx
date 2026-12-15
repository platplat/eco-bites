import React, { useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";

// Entry landing screen where users choose whether to log in as a student or provider.
function LandingPage(props) {
  return (
    <div className="app-container">
      {/* Branding header */}
      <p className="tagline">
        Connecting campus food providers with hungry students to help eliminate food waste.
      </p>
      <img className="header-logo" src={ecobites_logo} alt="EcoBites logo" />

      <h2>Welcome!</h2>

      {/* Role selection navigation */}
      <nav className="nav-menu">
        <p>Are you a:</p>

        <button
          className="nav-button"
          onClick={() => props.onNavigate("login", "student")}
        >
          🎓 Student
        </button>

        <p>or</p>

        <button
          className="nav-button"
          onClick={() => props.onNavigate("login", "provider")}
        >
          🥗 Provider
        </button>
      </nav>

      {/* Spacer main element keeps the footer pushed to the bottom */}
      <main className="main-content">
        <p></p>
      </main>

      {/* Team footer */}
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

export default LandingPage;

