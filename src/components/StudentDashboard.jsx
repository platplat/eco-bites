import React, { useEffect, useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";
import PickupPass from "./PickupPass";
import { supabase } from "../supabaseClient";

// Filter options for the student's claimed pickup passes
const PASS_FILTERS = ["All", "Active", "Expired"];

// Returns true when a claim's food drop has a future expiry timestamp.
function isClaimActive(claim) {
  if (!claim.food_drops?.expiry) return false;
  return new Date(claim.food_drops.expiry) > Date.now();
}

// Formats an ISO expiry timestamp.
function formatExpiry(expiry) {
  if (!expiry) return "No expiry set";
  return new Date(expiry).toLocaleString("en-ie");
}

// Student impact summary and pickup passes view.
function StudentDashboard(props) {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All");

  // Claim object selected from the student dashboard to display in PickupPass.
  const [selectedClaim, setSelectedClaim] = useState(null);

  // Get claims from Supabase
  useEffect(() => {
    async function fetchUserClaims() {
      setLoading(true);
      setErrorMessage("");

      const { data, error } = await supabase
        .from("claims") // FROM claims
        .select("*, food_drops(*, providers(*))"); // SELECT all joined with food_drops joined with providers

      if (error) {
        console.error("Error fetching user claims:", error);
        setErrorMessage("Could not load your pickup passes. Please try again.");
      } else {
        // Sort by expiry descending
        const sortedClaims = [...data].sort((a, b) => {
          const dateA = new Date(a.food_drops.expiry);
          const dateB = new Date(b.food_drops.expiry);
          return dateB - dateA;
        });

        setClaims(sortedClaims);
      }
      setLoading(false);
    }

    fetchUserClaims();
  }, []);

  // Calculate student impact metrics from claimed drops (2.5 kg CO2 estimated per meal)
  const activeClaims = claims.filter(
  (claim) => !claim.collected && isClaimActive(claim)
);
  const mealsSaved = claims.length;
  const co2Saved = (mealsSaved * 2.5).toFixed(1);

  // Filter passes according to the selected pill ("All", "Active", or "Expired")
  const filteredClaims = claims.filter((claim) => {
  if (selectedFilter === "Active")
  return !claim.collected && isClaimActive(claim);

  if (selectedFilter === "Expired")
return !claim.collected && !isClaimActive(claim);
    return true;
  });

  return (
    <div className="app-container">
      {/* Header logo and page title */}
      <img className="header-logo" src={ecobites_logo} alt="EcoBites logo" />
      <h2>My Impact & Claims</h2>

      <nav className="nav-menu">
        <button
          className="nav-button"
          onClick={() => props.onBack()}
        >
          ← Back to Food Drops
        </button>
      </nav>

      <main className="main-content">
        {/* Impact summary cards */}
        <div className="impact-summary">
          <div className="impact-card">
            <span className="impact-value">{mealsSaved}</span>
            <span className="impact-label">Meals Saved</span>
          </div>
          <div className="impact-card">
            <span className="impact-value">{co2Saved} kg</span>
            <span className="impact-label">Est. CO₂ Offset</span>
          </div>
          <div className="impact-card">
            <span className="impact-value">{activeClaims.length}</span>
            <span className="impact-label">Active Passes</span>
          </div>
        </div>

        <h3>Pick up passes</h3>

        {/* QR code pickup pass view for a selected claim */}
        {selectedClaim && (
          <div>
              <PickupPass
              claim={selectedClaim}
              closePass={() => setSelectedClaim()}
              />
          </div>
        )}

        {/* Pass status filter pills */}
        {!selectedClaim && (
          <div className="category-pills">
            {PASS_FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                className={filter === selectedFilter ? "pill pill-active" : "pill"}
                onClick={() => setSelectedFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        )}

        {/* Loading, error, and empty state messages */}
        {loading && (
          <p className="no-results-message">Loading your pickup passes...</p>
        )}

        {!loading && errorMessage && (
          <p className="login-error dashboard-error">{errorMessage}</p>
        )}

        {!loading && !errorMessage && claims.length === 0 && (
          <p className="no-results-message">No claimed passes found</p>
        )}

        {!loading && !errorMessage && claims.length > 0 && filteredClaims.length === 0 && (
          <p className="no-results-message">
            No {selectedFilter.toLowerCase()} passes found.
          </p>
        )}

        {/* Clickable claim cards opening the QR pickup pass */}
        {!loading && !errorMessage && !selectedClaim && filteredClaims.length > 0 && (
          <div className="claims-list">
            {filteredClaims.sort().map((claim) => {
              const active = isClaimActive(claim);

              return (
                <div
                  key={claim.id}
                  className={active ? "claim-card" : "claim-card claim-card-expired"}
                  onClick={() => setSelectedClaim(claim)}
                >
                  <div className="claim-card-header">
                    <h4 className="claim-title">{claim.food_drops?.title}</h4>
                    <span
                      className={
                        active ? "claim-badge" : "claim-badge claim-badge-expired"
                      }
                    >
                    {claim.collected ? "✅ Collected" : active ? "✅ Active" : "❌ Expired"}
                    </span>
                  </div>
                  <p className="claim-provider">
                    <b>{claim.food_drops.providers?.provider_name}</b>
                  </p>
                  <p className="claim-location">
                    📍 {claim.food_drops.providers?.location}
                  </p>
                  <p className="claim-countdown">
                    ⌛ {active ? "Expires" : "Expired"} {formatExpiry(claim.food_drops?.expiry)}
                  </p>
                </div>
              );
            })}
          </div>
        )}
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

export default StudentDashboard;

