import React, { useEffect, useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";
import FoodCard from "./FoodCard";
import CategoryPills from "./CategoryPills";
import { supabase } from '../supabaseClient';

function StudentView(props) {

  const [drops, setDrops] = useState([]);
  const [claims, setClaims] = useState([]);

  // Get food drops from SupaBase backend
  useEffect(() => { 
    
    async function fetchFoodDrops() {
      const { data, error } = await supabase
      .from('food_drops')   // FROM food_drops
      .select('*');         // SELECT all
      
      if (error) {
        console.error("Error fetching food drops:", error);
      } else {
        setDrops(data);     // If no error, set drops to the data retrieved
      }
    }

    // !!! Needs to be updated to only fetch claims made by logged in student !!!
    async function fetchClaims() {
      const { data, error } = await supabase
      .from('claims')       // FROM claims
      .select('*');         // SELECT all
      
      if (error) {
        console.error("Error fetching claims:", error);
      } else {
        setClaims(data);     // If no error, set drops to the data retrieved
      }
    }
    
    fetchFoodDrops();
    fetchClaims();

  }, []);

  async function handleClaim(dropID) {
    
    const selectedDrop = drops.find(drop => drop.id === dropID);

    if (!selectedDrop || selectedDrop.quantity <= 0) {
      return;
    }
    
    // !!! This needs to be changed to use Supabase instead !!!
    // The 2 functions will look similar to fetchFoodDrops() and fetchClaims() above
    setClaims(prev => [...prev, selectedDrop]);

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
        drop.provider_name.toLowerCase().includes(query) || //provider name contains the typed text
        drop.location.toLowerCase().includes(query) || //location contains the typed text
        drop.dietary_tags.some((tag) => tag.toLowerCase().includes(query)) //any dietary tag contains the typed text
      ); 

      return matchesCategory && matchesSearch; // must pass both 
    });
    // made this section above nicer because it was nasty. Z
  return (
  <div className="app-container">
    <img className="header-logo" src={ecobites_logo} alt="EcoBites logo" />
    <h2>Welcome, {props.user.name}!</h2>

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
        
        {filteredDrops.map((drop) => (
          <FoodCard key={drop.id} drop={drop} onClaim ={() => handleClaim(drop.id)} />
        ))}
      </div>
    </main>
    
    {claims.map(drop => (
      <div className="pickup-pass" key={drop.id}>
        <h3>🎟️ Pickup Pass</h3>
        <p>Food: {drop.title}</p>
        <p>Location: {drop.location}</p>
        <p>Expires at: {drop.expiry || "Not set"}</p>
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
