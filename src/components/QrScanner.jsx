/**
 * QrScanner.jsx - QR Code Scanning Component
 * 
 * Built using the open-source html5-qrcode library.
 * Library: html5-qrcode (https://www.npmjs.com/package/html5-qrcode)
 * Repository: https://github.com/scanapp-org/html5-qrcode
 * Author: Minhaz Bhayani (ScanApp)
 * License: Apache-2.0
 * */

import { useEffect, useState, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";

export function QrScanner({ onScanSuccess, onScanError }) {
  const [errorMessage, setErrorMessage] = useState("");
  const [isInitializing, setIsInitializing] = useState(true);

  // Generate a unique ID per component instance to prevent element ID collisions
  const regionIdRef = useRef(`qr-reader-${Math.random().toString(36).substring(2, 9)}`);

  useEffect(() => {
    let isMounted = true;
    let html5QrcodeInstance = null;
    const regionId = regionIdRef.current;

    const startScanner = async () => {
      try {
        setIsInitializing(true);
        setErrorMessage("");

        const container = document.getElementById(regionId);
        if (container) {
          container.innerHTML = "";
        }

        const scanner = new Html5Qrcode(regionId);
        html5QrcodeInstance = scanner;

        // Fetch cameras safely
        const devices = await Html5Qrcode.getCameras().catch(() => []);

        // If unmounted while fetching cameras, stop immediately
        if (!isMounted) return;

        let cameraConfig = { facingMode: "environment" };
        if (devices && devices.length > 0) {
          const backCamera = devices.find((device) =>
            device.label.toLowerCase().includes("back") ||
            device.label.toLowerCase().includes("rear") ||
            device.label.toLowerCase().includes("environment")
          );
          cameraConfig = backCamera ? { deviceId: { exact: backCamera.id } } : { deviceId: devices[0].id };
        }

        await scanner.start(
          cameraConfig,
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText, decodedResult) => {
            if (isMounted && onScanSuccess) {
              onScanSuccess(decodedText, decodedResult);
            }
          },
          (errorMessage) => {
            if (isMounted && onScanError) {
              onScanError(errorMessage);
            }
          }
        );

        // Crucial: Handle case where unmount happened WHILE scanner.start() was resolving (React StrictMode)
        if (!isMounted) {
          if (scanner.isScanning) {
            await scanner.stop();
          }
          scanner.clear();
          if (container) container.innerHTML = "";
        } else {
          setIsInitializing(false);
        }
      } catch (err) {
        console.error("Camera initialization error:", err);
        if (isMounted) {
          setIsInitializing(false);
          setErrorMessage(
            err?.message || "Could not access camera. Please check browser permissions."
          );
        }
      }
    };

    startScanner();

    return () => {
      isMounted = false;
      if (html5QrcodeInstance) {
        if (html5QrcodeInstance.isScanning) {
          html5QrcodeInstance
            .stop()
            .then(() => {
              html5QrcodeInstance.clear();
              const container = document.getElementById(regionId);
              if (container) container.innerHTML = "";
            })
            .catch((err) => console.error("Failed to stop scanner on unmount:", err));
        } else {
          try {
            html5QrcodeInstance.clear();
          } catch (e) {}
          const container = document.getElementById(regionId);
          if (container) container.innerHTML = "";
        }
      }
    };
  }, []);

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "400px",
        margin: "0 auto",
        minHeight: "300px",
        position: "relative",
        borderRadius: "12px",
        overflow: "hidden",
        backgroundColor: "#1f2937",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#ffffff",
      }}
    >
      <div id={regionIdRef.current} style={{ width: "100%", height: "100%" }} />

      {isInitializing && (
        <div style={{ position: "absolute", textAlign: "center", padding: "16px", zIndex: 10 }}>
          <p>⏳ Starting camera...</p>
        </div>
      )}

      {errorMessage && (
        <div style={{ position: "absolute", textAlign: "center", padding: "20px", color: "#f87171", zIndex: 10 }}>
          <p>⚠️ {errorMessage}</p>
        </div>
      )}
    </div>
  );
}

export default QrScanner;
