import React, { useEffect, useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";
import { supabase } from '../supabaseClient';

function StudentDashboard(props) {

    const [claims, setClaims] = useState([]);
    // Get food drops from SupaBase backend
    useEffect(() => { 
        
        async function fetchUserClaims() {
        const { data, error } = await supabase
        .from('claims')   // FROM profiles
        .select('*');         // SELECT all
        
        if (error) {
            console.error("Error fetching user claims:", error);
        } else {
            setClaims(data);     // If no error, set userData to the data retrieved
        }
        }
        
        fetchUserClaims();

    }, []);

  return (
  <div className="app-container">
    <img className="header-logo" src={ecobites_logo} alt="EcoBites logo" />

    <nav className="nav-menu">

      <button
          className="nav-button"
          onClick={() => props.onBack()}
        >
      Back
      </button>

    </nav>


    <main className="main-content">
        <h3>Pick up passes</h3>
    </main>

    <footer className="footer">
      <img className="spice-coders-logo" src={spice_coders_logo} alt="SpiceCoders logo"/>
      SpiceCoders
    </footer>

  </div>
  );
}

export default StudentDashboard;
