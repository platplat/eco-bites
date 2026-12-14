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

  // Called when the login form succeeds.
  function handleLogin(loggedInUser) {
    setUser(loggedInUser);
    setCurrentView(role);
  }

  async function handleClaim(dropId){

    if(!user?.id){
      alert("Please log in first.")
      return;
    }

    const { data, error } = await supabase
    .from("food_drops")
    .select("*")
    .eq("id", dropId)
    .single();

      if (error) {
    console.error("Claim error:", error);
    return;
    }

    if (data.quantity <= 0) {
      alert("This food is out of stock.");
      return;
    }
    
    console.log("Selected food:", data);
    const { error: claimError } = await supabase
    .from("claims")

    .insert({
      student_id: user.id,
      drop_id: dropId,
    });
    
    if (claimError) {
      console.error("Failed to save claim:", claimError);
      return;
    }
    
    console.log("Claim saved!");
    setClaimedDrops((prev) => [...prev, data]);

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
      />
    )}
    {currentView === "provider" && (
      <ProviderView onGoHome={() => setCurrentView("landing")} />
    )}
  </div>
  );
}

export default App;