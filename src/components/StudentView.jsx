import React, { useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";
import FoodCard from "./FoodCard";
import CategoryPills from "./CategoryPills";
{/* This is commented out because it was causing an error bc of hardcoded array
  import { FoodDrops } from "./FoodDrops"; */}

function StudentView(props) {
  const [drops] = useState([ //hardcoded data and needs to be fixed? Z
    {
      id: 1,
      title: "Vegetable Pasta",
      providerName: "Central Canteen",
      location: "Building A, 2nd Floor",
      quantity: 5,
      dietaryTags: ["Vegetarian", "Nut-free"]
    },
    {
      id: 2,
      title: "Chicken Sandwich",
      providerName: "Blue Cafe",
      location: "Library Plaza",
      quantity: 3,
      dietaryTags: ["Halal"]
    },
    {
      id: 3,
      title: "Fresh Fruit Bowl",
      providerName: "Green Deli",
      location: "Student Union",
      quantity: 8,
      dietaryTags: ["Vegan", "Gluten-free"]
    }
  ]);
  const[searchTerm, setSearchTerm] = useState(""); // State for the search term
  // Which pill is currently selected. "All" means show everything.
  const [selectedCategory, setSelectedCategory] = useState("All");

  const query = searchTerm.trim().toLowerCase(); //remove spaces and lower-cases the search term for case-insensitive matching
 // Keep only the drops that have the selected dietary tag.
  // We lower-case both sides so "Gluten-Free" matches "Gluten-free" in the data.
  const filteredDrops = drops.filter((drop) => {
    const matchesCategory = selectedCategory === "All"
      || drop.dietaryTags.some((tag) => tag.toLowerCase() === selectedCategory.toLowerCase()
    );

    const matchesSearch = ( //search check 
        query === "" || // nothing typed so every food drop is shown
        drop.title.toLowerCase().includes(query) || //title contains typed the text
        drop.providerName.toLowerCase().includes(query) || //provider name contains the typed text
        drop.location.toLowerCase().includes(query) || //location contains the typed text
        drop.dietaryTags.some((tag) => tag.toLowerCase().includes(query)) //any dietary tag contains the typed text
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

      {filteredDrops.length === 0 ? (
        <p className="no-results-message">No food drops match your search today!</p>
      ) : (
        filteredDrops.map((drop) => (
          <FoodCard key={drop.id} drop={drop} />
        ))
      )}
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
