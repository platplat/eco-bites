import { useState, useEffect } from "react";

// Displays a live HH:MM:SS countdown timer until the target Date/timestamp.
function Countdown({ target }) {
  // Initialize remaining time in whole seconds
  const [timeLeft, setTimeLeft] = useState(
    Math.max(0, Math.floor((target - Date.now()) / 1000))
  );

  // Tick once per second while time remains, and clear the interval on unmount.
  useEffect(() => {
    if (timeLeft <= 0) return;
    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [timeLeft]);

  // Break total seconds into hours, minutes, and seconds for display.
  const h = Math.floor(timeLeft / 3600);
  const m = Math.floor((timeLeft % 3600) / 60);
  const s = timeLeft % 60;

  return (
    <>
      {String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
    </>
  );
}

export default Countdown;
