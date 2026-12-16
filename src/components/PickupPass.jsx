import React from "react";
import "../styles.css";
import Countdown from "./Countdown";
import { QRCodeSVG } from "qrcode.react";

// Displays a digital pickup pass with a QR code and live expiry countdown for a claimed drop.
function PickupPass(props) {
  // Guard against missing claim data if navigated to without a selection.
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

  // Extract pass details and check whether the pickup window is still active.
  const expiry = props.claim.food_drops?.expiry;
  const isActive = expiry && new Date(expiry) > Date.now();
  const providerName = props.claim.food_drops.providers.provider_name || "Campus Provider";
  const location = props.claim.food_drops.providers.location || "Campus Location";

  return (
    <div className="app-container">
      <main className="main-content">
        <div className="pickup-pass">
          {/* Food drop title and pickup location */}
          <h2 className="pass-food-title">
            {props.claim.food_drops?.title || "Food Drop"}
          </h2>
          <p className="pass-location">
            📍Pickup at:<br></br>
            <strong>{providerName}, {location}</strong>
          </p>

          {/* QR code encoding the unique claim ID for provider verification */}
          {isActive && (
            <div className="qr-container">
              <QRCodeSVG
                value={props.claim.id} // Encodes unique claim id
                size={200}
                // fgColor="#15803D"
              />
            </div>
          )}

          {/* Live countdown while active, or expired notice */}
          <p className="claim-countdown">
            {isActive ? (
              <>
                ⌛ Expires in: <Countdown target={new Date(expiry)} />
              </>
            ) : (
              "❌ This pass has expired"
            )}
          </p>

          {/* Don't show instruction if pass is expired */}
          {isActive && (
            <p className="pass-instructions">
              Present this QR code to the provider at pickup.
            </p>
          )}

          <button className="nav-button" onClick={() => props.closePass()}>
            Close Pass
          </button>
        </div>
      </main>
    </div>
  );
}

export default PickupPass;

