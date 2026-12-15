import React, { useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";
import { supabase } from "../supabaseClient";

function LoginScreen(props) {
  // "role" is either "student" or "provider" — it decides which portal the user is signing into.
  const { role, onLogin, onBack } = props;

  // Controlled inputs: pre-filled with demo credentials for the selected role.
  const [username, setUsername] = useState(role === "student" ? "demo-student" : "demo-provider");
  const [password, setPassword] = useState(role === "student" ? "demo123" : "demo123");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    // Stop the browser from reloading the whole page.
    event.preventDefault();

    // Check if username field or password field is empty.
    if (!username.trim() || !password) {
      setErrorMessage("Please enter both username and password.");
      return;
    }

    // Set loading to true while the app communicates with Supabase.
    setLoading(true);
    setErrorMessage("");

    // Convert username to synthetic email string required by Supabase Auth.
    const syntheticEmail = `${username.toLowerCase().trim()}@ecobites.local`;

    // Authenticate via Supabase Auth.
    const { data, error } = await supabase.auth.signInWithPassword({
      email: syntheticEmail,
      password: password,
    });

    if (error) {
      setLoading(false);
      console.error("Supabase login error:", error.message);
      setErrorMessage("Invalid username or password. Please try again.");
      return;
    }

    // Check the user's role from metadata against the component's 'role' prop.
    const userRole = data.user?.user_metadata?.role;
    if (userRole !== role) {
      // Log out immediately if the role doesn't match this login portal.
      await supabase.auth.signOut();
      setLoading(false);
      // Ask the user to login using the correct portal.
      setErrorMessage(`This account is registered as a ${userRole}. Please log in through the ${userRole} portal.`);
      return;
    }

    // Role verified successfully; proceed to app view.
    setLoading(false);
    onLogin(data.user);
  }

  return (
    <div className="app-container">
      {/* Branding header and role greeting */}
      <img className="header-logo" src={ecobites_logo} alt="EcoBites logo" />
      <h2>Welcome, {role[0].toUpperCase() + role.slice(1)}!</h2>

      <main className="main-content">
        {/* Login credentials form */}
        <form className="login-form" onSubmit={handleSubmit}>
          <label className="login-label" htmlFor="username">
            Username
          </label>
          <input
            id="username"
            className="login-input"
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Enter your username"
          />

          <label className="login-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            className="login-input"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
          />

          {/* Only shows up after a failed login attempt. */}
          {errorMessage && <p className="login-error">{errorMessage}</p>}

          <button type="submit" className="nav-button" disabled={loading}>
            {loading ? "Logging in.." : "Login"}
          </button>
        </form>

        {/* Return to role selection landing screen */}
        <button type="button" className="nav-button" onClick={() => onBack()}>
          ← Back
        </button>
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

export default LoginScreen;

