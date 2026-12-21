import React, { useEffect, useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";
import FoodCard from "./FoodCard";
import CategoryPills from "./CategoryPills";
import { supabase } from "../supabaseClient";

// Student feed for browsing, searching, filtering, and claiming available food drops.
function StudentView(props) {
  const [drops, setDrops] = useState([]);
  const [claimedDrops, setClaimedDrops] = useState([]);
  const [claiming, setClaiming] = useState(false);

  // Search query and selected dietary category pill
  const [searchTerm, setSearchTerm] = useState("");
  // Which pill is currently selected. "All" means show everything.
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Record a student claim via the Supabase RPC function.
  async function handleClaim(dropId) {
    // Prevent multiple clicks while processing
    if (claiming) return;
    setClaiming(true);

    try {
      if (!props.user?.id) {
        alert("Please log in first.");
        return;
      }

      // Check current drop availability before invoking the claim RPC
      const { data, error } = await supabase
        .from("food_drops")
        .select("*")
        .eq("id", dropId)
        .single();

      if (error) {
        console.error("Error fetching food drop:", error);
        alert(error.message);
        return;
      }

      if (data.quantity <= 0) {
        alert("This food is out of stock.");
        return;
      }

      // Decrement quantity and insert claim on the backend
      const { error: claimError } = await supabase.rpc(
        "claim_food_drop",
        { p_drop_id: dropId }
      );

      if (claimError) {
        console.error("Failed to save claim:", claimError);
        alert(claimError.message);
        return;
      }

      console.log("Claim saved!");
      setClaimedDrops((prev) => [...prev, data]);
    } finally {
      // Reset processing state even if the claim fails
      setClaiming(false);
    }
  }

  // Get food drops from Supabase backend on initial mount
  useEffect(() => {
    async function fetchFoodDrops() {
      const { data, error } = await supabase
        .from("food_drops") // FROM food_drops joined with providers
        .select("*, providers(*)") // SELECT all
        .gt("expiry", new Date().toISOString())
        .gt("quantity", 0)
        .order("expiry", { ascending: true });

      if (error) {
        console.error("Error fetching food drops:", error);
      } else {
        setDrops(data); // If no error, set drops to the data retrieved
      }
    }

    fetchFoodDrops();
  }, []);

  // Refresh the food drops list after a student completes a claim
  useEffect(() => {
    if (!claimedDrops.length) return;

    async function refreshFoodDrops() {
      const { data, error } = await supabase
        .from("food_drops")
        .select("*, providers(*)")
        .gt("expiry", new Date().toISOString())
        .gt("quantity", 0)
        .order("expiry", { ascending: true });

      if (error) {
        console.error("Refresh error:", error);
      } else {
        setDrops(data);
      }
    }

    refreshFoodDrops();
  }, [claimedDrops]);

  // Remove leading/trailing spaces and lower-case the search term for case-insensitive matching
  const query = searchTerm.trim().toLowerCase();

  // Keep only the drops matching both the selected dietary category and search query.
  // Lower-case both sides so "Gluten-Free" matches "Gluten-free" in the data.
  const filteredDrops = drops.filter((drop) => {
    const matchesCategory =
      selectedCategory === "All" ||
      drop.dietary_tags.some(
        (tag) => tag.toLowerCase() === selectedCategory.toLowerCase()
      );

    const matchesSearch =
      query === "" || // Nothing typed, so every food drop passes search
      drop.title.toLowerCase().includes(query) || // Title contains the typed text
      drop.providers?.provider_name.toLowerCase().includes(query) || // Provider name contains the typed text
      drop.providers?.location.toLowerCase().includes(query) || // Location contains the typed text
      drop.dietary_tags.some((tag) => tag.toLowerCase().includes(query)); // Any dietary tag contains the typed text

    return matchesCategory && matchesSearch; // Must pass both filters
  });

  return (
    <div className="app-container">
      {/* Header logo and greeting */}
      <img className="header-logo" src={ecobites_logo} alt="EcoBites logo" />
      <h2>Welcome, Student!</h2>

      <nav className="nav-menu">
        <button
          className="nav-button"
          onClick={() => props.onDashboard()}
        >
          🎟️ My Claims
        </button>

        <button
          className="nav-button"
          onClick={() => props.onLogout()}
        >
          📲 Logout
        </button>
      </nav>

      <main className="main-content">
        {/* Real-time search input */}
        <div className="search-bar">
          <label htmlFor="food-search" className="search-label">
            Search today's food drops by:
          </label>

          <input
            id="food-search"
            type="search"
            className="search-input"
            placeholder="Food type, location or dietary preference"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Dietary category filter pills */}
        <CategoryPills
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        {/* Filtered food drop cards */}
        <div className="food-list">
          {filteredDrops.map((drop) => (
            <FoodCard
              key={drop.id}
              drop={drop}
              claiming={claiming}
              handleClaim={handleClaim}
            />
          ))}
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

export default StudentView;

