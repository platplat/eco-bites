import React, { useEffect, useState } from "react";
import "../styles.css";
import ecobites_logo from "../assets/ecobites_full_logo.png";
import spice_coders_logo from "../assets/spicecoders_icon.png";
import { supabase } from "../supabaseClient";
import FoodCard from "./FoodCard";
import QrScanner from "./QrScanner";

// Portal for campus food providers to create new food drops and view their listings.
function ProviderView(props) {
  // Food drops and form toggle state
  const [drops, setDrops] = useState([]);
  const [claims, setClaims] = useState([]);
  const [showForm, setShowForm] = useState(false);

  // Controlled form inputs for a new food drop
  const [title, setTitle] = useState("");
  const [quantity, setQuantity] = useState("");
  const [expiry, setExpiry] = useState("");
  const [dietaryTags, setDietaryTags] = useState([]);

  // Validation, submission, and provider metadata state
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [closingTime, setClosingTime] = useState("");

  // Date strings (YYYY-MM-DD) for the Today / Tomorrow expiry quick-select buttons
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  const todayDate = today.toISOString().slice(0, 10);
  const tomorrowDate = tomorrow.toISOString().slice(0, 10);


  // QR Scanner
  const [isScanning, setIsScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState("");

  const handleScanSuccess = async (scannedClaimId) => {
    // 1. Close scanner upon successful scan
    setIsScanning(false);
    // 2. Update claim status in Supabase
    const { data, error } = await supabase
        .from("claims")
        .update({ collected: true })
        .eq("id", scannedClaimId)
        .eq("collected", false) // Ensure pass hasn't been redeemed already
        .select("*, food_drops(title)")
        .maybeSingle();
        
        if (error || !data) {
          setScanMessage("❌ Invalid or already redeemed pickup pass.");
        } else {
          setScanMessage(`✅ Successfully verified collection for: ${data.food_drops?.title}`);
        }
      };


  // Fetch food drops added by provider (re-runs after a successful submission)
  useEffect(() => {
    async function fetchProviderDrops() {
      const { data, error } = await supabase
        .from("food_drops")
        .select("*, providers(*)");

      if (error) {
        console.error("Error fetching provider food drops:", error);
      } else {
        setDrops(data);
      }
    }

    fetchProviderDrops();
  }, [success]);

  // Fetch closing time from providers table to use as default expiry time
  useEffect(() => {
    async function fetchClosingTime() {
      const { data, error } = await supabase
        .from("providers")
        .select("closing_time")
        .eq("id", props.user.id)
        .single();

      if (error) {
        console.error("Error fetching provider info:", error);
      } else {
        setClosingTime(data.closing_time);
      }
    }

    fetchClosingTime();
  }, []);
  useEffect(() => {
    async function fetchClaims() {
    const { data, error } = await supabase
      .from("claims")
      .select("*, food_drops(*), students(*)")
      .eq("food_drops.provider_id", props.user.id);

      if (error) {
        console.error("Error fetching claims:", error);
      } else {
        console.log("Provider claims:", data);
        setClaims(data);
      }
  }
  fetchClaims();
}, []);

  // Validate form inputs and populate field-level error messages.
  function handleValidate() {
    const newErrors = {};

    if (!title.trim()) newErrors.title = "Food title is required.";
    if (!quantity || quantity <= 0) newErrors.quantity = "Quantity must be greater than 0.";
    if (!expiry) {
      newErrors.expiry = "Pickup expiry is required.";
    } else if (new Date(expiry) <= new Date()) {
      newErrors.expiry = "Pickup expiry cannot be in the past.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // Validate and insert a new food drop record into Supabase.
  async function handleSubmit() {
    if (!handleValidate()) return;

    setLoading(true);
    setErrors({});
    setSuccess(false);

    const { error } = await supabase.from("food_drops").insert([
      {
        title: title,
        quantity: parseInt(quantity),
        expiry: expiry,
        dietary_tags: dietaryTags,
      },
    ]);

    setLoading(false);

    if (error) {
      setErrors({ submit: "Failed to submit: " + error.message });
    } else {
      setSuccess(true);
      setTitle("");
      setQuantity("");
      setExpiry(`${todayDate}T${closingTime.slice(0, 8)}`);
      setDietaryTags([]);
      setShowForm(false); // Hide form on successful submit
    }
  }
// Mak a claim as collected
async function markAsCollected(claimId) {

  const { data, error } = await supabase
  .from("claims")
  .update({ collected: true })
  .eq("id", claimId)
  .select("id, collected");
  console.log("Update result:", { data, error });

  if (error) {
    alert(error.message);
  } else if (data && data.length > 0) {
    setClaims((prev) =>
      prev.map((claim) =>
        claim.id === claimId
          ? { ...claim, collected: true }
          : claim
      )
    );
  }
}

  return (
    <div className="app-container">
      {/* Header logo and greeting */}
      <img className="header-logo" src={ecobites_logo} alt="EcoBites logo" />
      <h2>Welcome, Provider!</h2>

      <nav className="nav-menu">
        <button
          className="nav-button"
          onClick={() => props.onLogout()}
        >
          📲 Logout
        </button>
      </nav>

      <main className="main-content">
        {/* Toggle button to show or cancel the create-drop form */}
        <div className="add-drop-toggle">
          <button
            className="nav-button"
            onClick={() => {
              setShowForm(!showForm);
              setSuccess(false);
              setErrors({});
            }}
          >
            {showForm ? "Cancel" : "+ 🥗 Add Food Drop"}
          </button>
        </div>

        {/* New food drop creation form */}
        {showForm && (
          <div className="provider-form">
            <h3>Create New Food Drop</h3>

            {/* Food title input */}
            <label>Food Title:</label>
            {errors.title && <p className="error">{errors.title}</p>}
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter food name"
            />

            {/* Quantity input */}
            <label>Quantity:</label>
            {errors.quantity && <p className="error">{errors.quantity}</p>}
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Enter quantity"
              min="1"
            />

            {/* Pickup expiry quick-select buttons and datetime picker */}
            <label>Pickup Expiry:</label>
            {errors.expiry && <p className="error">{errors.expiry}</p>}

            <div className="expiry-day-buttons">
              <button
                type="button"
                className={`pill ${expiry.startsWith(todayDate) ? "pill-active" : ""}`}
                onClick={() =>
                  setExpiry(`${todayDate}T${closingTime.slice(0, 8)}`)
                }
              >
                Today
              </button>
              <button
                type="button"
                className={`pill ${expiry.startsWith(tomorrowDate) ? "pill-active" : ""}`}
                onClick={() =>
                  setExpiry(`${tomorrowDate}T${closingTime.slice(0, 8)}`)
                }
              >
                Tomorrow
              </button>
            </div>

            <input
              type="datetime-local"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
            />

            {/* Dietary tag checkboxes */}
            <label>Dietary Tags:</label>

            <label>
              <input
                type="checkbox"
                checked={dietaryTags.includes("Vegetarian")}
                onChange={(e) => {
                  if (e.target.checked) {
                    setDietaryTags([...dietaryTags, "Vegetarian"]);
                  } else {
                    setDietaryTags(dietaryTags.filter((tag) => tag !== "Vegetarian"));
                  }
                }}
              />
              Vegetarian
            </label>

            <label>
              <input
                type="checkbox"
                checked={dietaryTags.includes("Vegan")}
                onChange={(e) => {
                  if (e.target.checked) {
                    setDietaryTags([...dietaryTags, "Vegan"]);
                  } else {
                    setDietaryTags(dietaryTags.filter((tag) => tag !== "Vegan"));
                  }
                }}
              />
              Vegan
            </label>

            <label>
              <input
                type="checkbox"
                checked={dietaryTags.includes("Gluten-free")}
                onChange={(e) => {
                  if (e.target.checked) {
                    setDietaryTags([...dietaryTags, "Gluten-free"]);
                  } else {
                    setDietaryTags(dietaryTags.filter((tag) => tag !== "Gluten-free"));
                  }
                }}
              />
              Gluten-free
            </label>
{/* Added dietary tags for, Dairy-Free, and Halal just copied your above ones :) */}
            <label>
            <input
              type="checkbox"
              checked={dietaryTags.includes("Dairy-Free")}
              onChange={(e) => {
                if (e.target.checked) {
                  setDietaryTags([...dietaryTags, "Dairy-Free"]);
                } else {
                  setDietaryTags(dietaryTags.filter((tag) => tag !== "Dairy-Free"));
                }
              }}
            />
            Dairy-Free
          </label>

          <label>
            <input
              type="checkbox"
              checked={dietaryTags.includes("Halal")}
              onChange={(e) => {
                if (e.target.checked) {
                  setDietaryTags([...dietaryTags, "Halal"]);
                } else {
                  setDietaryTags(dietaryTags.filter((tag) => tag !== "Halal"));
                }
              }}
            />
            Halal
          </label>

            {errors.submit && <p className="error">{errors.submit}</p>}

            <button
              className="submit-button"
              type="button"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Food Drop"}
            </button>
          </div>
        )}

        {/* Confirmation message after a successful submission */}
        {success && (
          <p className="success">
            Food drop submitted successfully!
          </p>
        )}


        {/* QR Code Scanner Implementation */}
        <div>
          <button
            type="button"
            className="submit-button"
            onClick={() => {
              setScanMessage("");
              setIsScanning(!isScanning);
            }}
          >
            {isScanning ? "Close Scanner" : "📷 Scan QR Code"}
          </button>

          {/* Verification Result Notification */}
          {scanMessage && <p>{scanMessage}</p>}
          
          {/* Render scanner container when active */}
          {isScanning && (
            <div>
              <QrScanner onScanSuccess={handleScanSuccess}/>
            </div>
          )}
        </div>


        {/* List of food drops belonging to this provider */}
        {/* Student claims section */}
        <h3>Student Claims</h3>
        <div className="food-list">
          {claims.map((claim) => (
            <div className="food-card" key={claim.id}>
          
          <div className="food-card-header">
            <h1 className="food-title">
            {claim.food_drops?.title || "Unknown food"}
            </h1>

            <p className="food-quantity">
              {claim.food_drops?.expiry && new Date(claim.food_drops.expiry) > new Date()
              ? "Active"
              : "❌Expired"}
            </p>
          </div>

          <p className="food-location">
            <b>Name:</b> {claim.students?.first_name} {claim.students?.last_name}
          </p>

          <p className="food-location">
            <b>Student ID:</b> {claim.students?.student_number}
          </p>
    
          <p className="tag">
            Claimed at: {new Date(claim.created_at).toLocaleString("en-IE", {
            timeZone: "Europe/Dublin",
            })}
          </p>

          {claim.collected ? (
          <p>✅ Collected</p>
          ) : (
          <button className="claim-button" type="button" onClick={() => markAsCollected(claim.id)}>
            Mark as Collected </button>
          )}

          </div>
        ))}
      </div>
      
      {/* List of food drops belonging to this provider */}
       <h3>Your Food Drops</h3>
      <div className="food-list">
      {drops.length === 0 ? (
      <p className="empty-drops-message">
      No food drops added yet.
      </p>
          ) : (
            drops.map((drop) => (
              <FoodCard key={drop.id} drop={drop} />
            ))
          )}
        </div>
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

export default ProviderView;
