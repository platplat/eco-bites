import React, { useEffect, useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";
import { supabase } from '../supabaseClient';
import Countdown from "./Countdown";
import { QRCodeSVG } from "qrcode.react";

function StudentDashboard(props) {

    const [claims, setClaims] = useState([]);

    // Get food drops from SupaBase backend
    useEffect(() => { 
        
        async function fetchUserClaims() {
        const { data, error } = await supabase
        .from('claims')   // FROM claims
        .select('*, food_drops(*)');  // SELECT all joined with food_drops
        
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
        {claims.length === 0
          ? ( <p>No claimed passes found.</p> )
          : (
          <div className="claims-list">
            {claims.map((claim) => (
              <div
                key={claim.id}
                className="claim-card"
                onClick={() => props.viewPickupPass(claim)}
              >
                <div className="claim-card-header">
                  <h4 className="claim-title">{claim.food_drops?.title || "Food Drop"}</h4>
                  {new Date(claim.food_drops?.expiry) > Date.now()
                  ? ( <span className="claim-badge">✅Active</span> )
                  : ( <span className="claim-badge">❌Expired</span> )}
                </div>
                <p className="claim-location"> 📍 {claim.food_drops?.location || "Campus Location"} </p>
                ⌛<Countdown className="claim-countdown" target = {new Date(claim.food_drops?.expiry)}/>
              </div>
            ))}
          </div>
        )}
    </main>

    <footer className="footer">
      <img className="spice-coders-logo" src={spice_coders_logo} alt="SpiceCoders logo"/>
      SpiceCoders
    </footer>

  </div>
  );
}

export default StudentDashboard;
