import React, { useState } from "react";
import { supabase } from "./supabaseClient.js";

// Import child components
import LandingPage from "./components/LandingPage.jsx";
import StudentView from "./components/StudentView.jsx";
import StudentDashboard from "./components/StudentDashboard.jsx";
import ProviderView from "./components/ProviderView.jsx";
import LoginScreen from "./components/LoginScreen.jsx";
import PickupPass from "./components/PickupPass.jsx";

function App() {
  // Top-level states managed by App.js
  const [currentView, setCurrentView] = useState("landing");

  // Which kind of account is logging in: "student" or "provider".
  const [role, setRole] = useState("student");

  // The logged-in account object. Kept here so later features can read it;
  // nothing displays it yet.
  const [user, setUser] = useState(null);

  const[selectedClaim, setSelectedClaim] = useState(null);

  // Called when the login form succeeds.
  function handleLogin(loggedInUser) {
    setUser(loggedInUser);
    setCurrentView(role);
  }

async function logout() {
  const { error } = await supabase.auth.signOut();
  
  if (error) {
    console.error("Error signing out:", error.message);
  } else {
    setUser(null); // 👈 Clear the user state in React
    setCurrentView("landing");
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
        user={user}
        onLogout={() => logout()}
        onDashboard={() => setCurrentView("studentDashboard")}
      />
    )}
    {currentView === "studentDashboard" && (
      <StudentDashboard
        onBack={() => setCurrentView("student")}
        viewPickupPass={(claim) => {
          setSelectedClaim(claim)
          setCurrentView("pickupPass")
        }
        }
      />
    )}
    {currentView === "provider" && (
      <ProviderView
        user={user}
        onLogout={() => logout()}
      />
    )}
    {currentView === "pickupPass" && (
      <PickupPass
        claim={selectedClaim}
        onBack={() => setCurrentView("studentDashboard")}
      />
    )}
  </div>
  );
}

export default App;