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

  // Called when the login form succeeds.
  function handleLogin(loggedInUser) {
    setUser(loggedInUser);
    setCurrentView(role);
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
      user={user}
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