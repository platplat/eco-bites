import React, { useState } from "react";

// Import child components
import LandingPage from "./components/LandingPage.jsx";
import StudentView from "./components/StudentView.jsx";
import ProviderView from "./components/ProviderView.jsx";
import LoginScreen from "./components/LoginScreen.jsx";

// Supabase connection
import { supabase } from "./supabaseClient";

function App() {
  // Top-level states managed by App.js
  const [currentView, setCurrentView] = useState("landing");

  // Which kind of account is logging in: "student" or "provider".
  const [role, setRole] = useState("student");

  // The logged-in account object. Kept here so later features can read it;
  // nothing displays it yet.
  const [user, setUser] = useState(null);
  const [claimedDrops, setClaimedDrops] = useState([]);
  const [claiming, setClaiming] = useState(false);

  // Called when the login form succeeds.
  function handleLogin(loggedInUser) {
    setUser(loggedInUser);
    setCurrentView(role);
  }
  
  async function handleClaim(dropId) {

  // Prevent multiple clicks while processing
  if (claiming) return;
  setClaiming(true);

  try {
    if (!user?.id) {
      alert("Please log in first.");
      return;
    }

    const { data, error } = await supabase
      .from("food_drops")
      .select("*")
      .eq("id", dropId)
      .single();

      if (error) {
        console.error("Error fetching food drop:", error);
        alert(error.message)
        return;
      }
      
      if (data.quantity <= 0) {
      alert("This food is out of stock.");
      return;
    }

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

  return (
  <div className="app">
    {currentView === "landing" && (
      <LandingPage
        onNavigate={(view, nextRole) => {
          setCurrentView(view);
          if (nextRole) {
            setRole(nextRole);
          }
        }}
      />
    )}
    {currentView === "login" && (
      <LoginScreen
        role={role}
        onLogin={handleLogin}
        onBack={() => setCurrentView("landing")}
      />
    )}
    {currentView === "student" && (

      <StudentView 
      onGoHome={()=> setCurrentView("landing")} 
      onClaim = {handleClaim}
      claimedDrops={claimedDrops}
      claiming={claiming}

      />
    )}
    {currentView === "provider" && (
      <ProviderView
        onGoHome={() => setCurrentView("landing")}
        user={user}
      />
    )}
  </div>
  );
}

export default App;