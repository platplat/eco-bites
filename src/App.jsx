import React, { useState } from "react";
import { supabase } from "./supabaseClient.js";

// Import child components
import LandingPage from "./components/LandingPage.jsx";
import StudentView from "./components/StudentView.jsx";
import StudentDashboard from "./components/StudentDashboard.jsx";
import ProviderView from "./components/ProviderView.jsx";
import LoginScreen from "./components/LoginScreen.jsx";

function App() {
  // Top-level states managed by App.jsx
  const [currentView, setCurrentView] = useState("landing");

  // Which kind of account is logging in: "student" or "provider".
  const [role, setRole] = useState("student");

  // The logged-in account object passed down to student and provider views.
  const [user, setUser] = useState(null);

  // Called when the login form succeeds.
  function handleLogin(loggedInUser) {
    setUser(loggedInUser);
    setCurrentView(role);
  }

  // Sign out from Supabase Auth and reset local session state.
  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Error signing out:", error.message);
    } else {
      setUser(null); // Clear the user state in React
      setCurrentView("landing");
    }
  }

  return (
    <div className="app">
      {/* Entry screen where users choose Student or Provider login */}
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

      {/* Role-specific login screen */}
      {currentView === "login" && (
        <LoginScreen
          role={role}
          onLogin={handleLogin}
          onBack={() => setCurrentView("landing")}
        />
      )}

      {/* Student browser and claim screen */}
      {currentView === "student" && (
        <StudentView
          user={user}
          onLogout={() => logout()}
          onDashboard={() => setCurrentView("studentDashboard")}
        />
      )}

      {/* Student impact metrics and claimed food list */}
      {currentView === "studentDashboard" && (
        <StudentDashboard
          onBack={() => setCurrentView("student")}
        />
      )}

      {/* Provider portal for creating and listing food drops */}
      {currentView === "provider" && (
        <ProviderView
          user={user}
          onLogout={() => logout()}
        />
      )}
    </div>
  );
}

export default App;
