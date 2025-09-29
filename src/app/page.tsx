"use client";
import { Html5Qrcode } from "html5-qrcode";
import { useEffect, useState } from "react";

export default function Home() {
  const [scanner, setScanner] = useState<Html5Qrcode | null>(null);
  const [scannedResult, setScannedResult] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  // Start scanner when isScanning becomes true
  useEffect(() => {
    const qrCodeRegionId = "reader";

    if (isScanning && !scanner) {
      const html5QrCode = new Html5Qrcode(qrCodeRegionId);

      html5QrCode
        .start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            console.log("✅ QR Code:", decodedText);
            setScannedResult(decodedText);

            // Stop scanner after success
            html5QrCode
              .stop()
              .then(() => {
                html5QrCode.clear();
                setScanner(null);
                setIsScanning(false);
              })
              .catch((err) => console.error("Stop error:", err));
          },
          (errorMessage) => {
            console.log("⏳ Scanning…", errorMessage);
          }
        )
        .catch((err) => console.error("Camera start failed:", err));

      setScanner(html5QrCode);
    }

    // Cleanup on unmount
    return () => {
      if (scanner) {
        scanner.stop().catch(() => {});
        scanner.clear();
      }
    };
  }, [isScanning]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-indigo-50 to-purple-100 p-6">
      <h1 className="text-3xl font-extrabold mb-8 text-indigo-700">
        📷 QR Code Scanner
      </h1>

      {/* Show button if not scanning and no result */}
      {!isScanning && !scannedResult && (
        <button
          onClick={() => setIsScanning(true)}
          className="bg-indigo-600 text-white font-semibold py-3 px-8 rounded-2xl shadow-lg hover:bg-indigo-700 transition-transform hover:scale-105"
        >
          Open Camera
        </button>
      )}

      {/* Camera Scanner */}
      {isScanning && (
        <div
          id="reader"
          className="w-[320px] h-[320px] max-w-full border-4 border-indigo-500 rounded-2xl shadow-xl bg-black"
        ></div>
      )}

      {/* Show success after scanning */}
      {scannedResult && (
        <div className="mt-6 w-[320px] max-w-full p-6 bg-green-100 border-2 border-green-400 rounded-xl shadow-md text-center">
          <p className="text-green-800 font-bold text-xl">🎉 Yay! QR Code Scanned</p>
          {scannedResult.startsWith("http") ? (
            <a
              href={scannedResult}
              target="_blank"
              rel="noopener noreferrer"
              className="block mt-2 text-blue-600 font-semibold underline break-words"
            >
              {scannedResult}
            </a>
          ) : (
            <p className="mt-2 text-gray-900 font-medium break-words">
              {scannedResult}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
