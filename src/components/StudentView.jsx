import React, { useEffect, useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";
import FoodCard from "./FoodCard";
import CategoryPills from "./CategoryPills";
import { supabase } from '../supabaseClient';

function StudentView(props) {

  const [drops, setDrops] = useState([]);

  // Get food drops from SupaBase backend
  useEffect(() => { 
    
    async function fetchFoodDrops() {
      const { data, error } = await supabase
      .from("food_drops")   // FROM food_drops joined with providers
      .select("*, providers(*)");         // SELECT all
      
      if (error) {
        console.error("Error fetching food drops:", error);
      } else {
        setDrops(data);     // If no error, set drops to the data retrieved
      }
    }
    
    fetchFoodDrops();

  }, []);

  useEffect(() => {
  if (!props.claimedDrops.length) return;

  async function refreshFoodDrops() {
    const { data, error } = await supabase
      .from("food_drops")
      .select("*, providers(*)");

    if (error) {
      console.error("Refresh error:", error);
    } else {
      setDrops(data);
    }
  }

  refreshFoodDrops();
}, [props.claimedDrops]);

  
  const[searchTerm, setSearchTerm] = useState(""); // State for the search term
  // Which pill is currently selected. "All" means show everything.
  const [selectedCategory, setSelectedCategory] = useState("All");

  const query = searchTerm.trim().toLowerCase(); //remove spaces and lower-cases the search term for case-insensitive matching
 // Keep only the drops that have the selected dietary tag.
  // We lower-case both sides so "Gluten-Free" matches "Gluten-free" in the data.
  const filteredDrops = drops.filter((drop) => {
    const matchesCategory = selectedCategory === "All"
      || drop.dietary_tags.some((tag) => tag.toLowerCase() === selectedCategory.toLowerCase()
    );

    const matchesSearch = ( //search check 
        query === "" || // nothing typed so every food drop is shown
        drop.title.toLowerCase().includes(query) || //title contains typed the text
        drop.providers?.provider_name.toLowerCase().includes(query) || //provider name contains the typed text
        drop.providers?.location.toLowerCase().includes(query) || //location contains the typed text
        drop.dietary_tags.some((tag) => tag.toLowerCase().includes(query)) //any dietary tag contains the typed text
      ); 

      return matchesCategory && matchesSearch; // must pass both 
    });
    // made this section above nicer because it was nasty. Z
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

      <div className="search-bar">
      <label htmlFor="food-search" className="search-label">
        Search today's food drops by:
      </label>

      <input id="food-search"
      type="search"
      
      className="search-input"
      placeholder="Food type, location or dietary preference" // didn't include provider here as location covers that I suppose? not sure 
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      />
      </div>


      <CategoryPills
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />
      
      <div className="food-list">
          {props.claimedDrops.length > 0 && (
            <h3>My Pickup Passes</h3>
          )} 

        {props.claimedDrops.map((drop, index) => (
          <div className="pickup-pass" key={index}>
            <h4>Pickup Pass</h4>
            <p>Food: {drop.title}</p>
            <p>Location: {drop.providers?.location}</p>
            
            <p>
              Expires at: {drop.expiry
              ? new Date(drop.expiry).toLocaleString("en-IE", {
                timeZone: "Europe/Dublin"
              })
              : "Not set"
              }
            </p>

            </div>
          ))}
        
        {filteredDrops.map((drop) => (
          
          <FoodCard
          key ={drop.id}
          drop = {drop}
          onClaim={props.onClaim}
          claiming={props.claiming}
          />

        ))}
      </div>
    
    </main>
    <footer className="footer">
      <img className="spice-coders-logo" src={spice_coders_logo} alt="SpiceCoders logo"/>
      SpiceCoders
    </footer>

  </div>
  );
}

export default StudentView;
