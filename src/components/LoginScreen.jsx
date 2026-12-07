import React, { useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";
import { students } from "../data/students";
import { providers } from "../data/providers";

function LoginScreen(props) {
  // "role" is either "student" or "provider" — it decides which accounts we show.
  const { role, onLogin, onBack } = props;

  // Controlled inputs: React keeps the value, the page re-draws when it changes.
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Pick the right mock dataset for this role, then label the page.
  const accounts = role === "student" ? students : providers;
  const roleTitle = role === "student" ? "Student" : "Provider";

  // Clicking an account button fills the form for you (handy for a demo).
  function handlePickAccount(account) {
    setUsername(account.username);
    setPassword(account.password);
    setErrorMessage("");
  }

  function handleSubmit(event) {
    // Stop the browser from reloading the whole page.
    event.preventDefault();

    // Look for an account whose username AND password both match what was typed.
    const matchedUser = accounts.find(
      (account) =>
        account.username === username.trim() && account.password === password
    );

    if (matchedUser) {
      setErrorMessage("");
      onLogin(matchedUser);
    } else {
      setErrorMessage("Invalid username or password. Please try again.");
    }
  }

  return (
    <div className="app-container">
      <img className="header-logo" src={ecobites_logo} alt="EcoBites logo" />
      <h2>Welcome, {roleTitle}!</h2>

      <main className="main-content">
        <form className="login-form" onSubmit={handleSubmit}>
          <p className="login-hint">Choose an account:</p>

          <div className="account-choices">
            {accounts.map((account) => (
              <button
                key={account.id}
                type="button"
                className="account-button"
                onClick={() => handlePickAccount(account)}
              >
                {account.name}
              </button>
            ))}
          </div>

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

          <button type="submit" className="nav-button">
            Login
          </button>
        </form>

        <button type="button" className="nav-button" onClick={() => onBack()}>
          ← Back
        </button>
      </main>

      <footer className="footer">
        <img className="spice-coders-logo" src={spice_coders_logo} alt="SpiceCoders logo" />
        SpiceCoders
      </footer>
    </div>
  );
}

export default LoginScreen;
