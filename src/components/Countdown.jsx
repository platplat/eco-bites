import { useState, useEffect } from "react";

function Countdown({ target }) {
  const [timeLeft, setTimeLeft] = useState(
    Math.max(0, Math.floor((target - Date.now()) / 1000))
  );

  useEffect(() => {
    if (timeLeft <= 0) return;
    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [timeLeft]);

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