import React, { useState } from "react";

// Import child components
import LandingPage from "./components/LandingPage.jsx";
import StudentView from "./components/StudentView.jsx";
import ProviderView from "./components/ProviderView.jsx";
import { foodDrops } from "./components/FoodDrops"; 
 
function App() {
  // Top-level states managed by App.js
  const [currentView, setCurrentView] = useState("landing");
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

  return (

  <div className="app">
    {currentView === "landing" && (
      <LandingPage onNavigate={(view) => setCurrentView(view)} />
    )}
    {currentView === "student" && (
      <StudentView
      onGoHome={() => setCurrentView("landing")}
      drops={drops}
      onClaim={handleClaim}
      claimedDrops={claimedDrops}
      />
    )}
    {currentView === "provider" && (
      <ProviderView onGoHome={() => setCurrentView("landing")} />
    )}
  </div>
  );
}

export default App;
