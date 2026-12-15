import React from "react";
import "../styles.css";
import Countdown from "./Countdown";
import { QRCodeSVG } from "qrcode.react";

function PickupPass(props) {
    if (!props.claim) {
        return (
        <div className="app-container">
            <nav className="nav-menu">
                <p>Error loading pass. Please try again.</p>
                <button
                  className="nav-button"
                  onClick={() => props.onBack()}
                >
                Back
                </button>
            </nav>
        </div>
        );
    }

  const expiry = props.claim.food_drops?.expiry;
  const isActive = expiry && new Date(expiry) > Date.now();
  const providerName = props.claim.food_drops.providers.provider_name || "Campus Provider";
  const location = props.claim.food_drops.providers.location || "Campus Location";

    return (
    <div className="app-container">
        
        <main className="main-content">
          <div className="pickup-pass">

            <h2 className="pass-food-title">
                {props.claim.food_drops?.title || "Food Drop"}
            </h2>
            <p className="pass-location">
                📍Pickup at:<br></br><strong>{providerName}, {location}</strong>
            </p>

            <div className="qr-container">
                <QRCodeSVG
                  value={props.claim.id} // Encodes unique claim id
                  size={200}
                  //fgColor="#15803D"
                />
              </div>

          <p className="claim-countdown">
            {isActive ? (
              <>
                ⌛ Expires in: <Countdown target={new Date(expiry)} />
              </>
            ) : (
              "❌ This pass has expired"
            )}
          </p>

              <p className="pass-instructions">
                Present this QR code to the provider at pickup.
              </p>

              <button className="nav-button" onClick={() => props.onBack()}>
                Close Pass
              </button>
            </div>
        </main>
    </div>
    );
}

export default PickupPass;
