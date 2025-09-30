"use client";
import { verify } from "crypto";
import { Html5Qrcode } from "html5-qrcode";
import { useEffect, useState } from "react";
import { Toaster,toast } from "react-hot-toast";

export default function Home() {
  const [scanner, setScanner] = useState<Html5Qrcode | null>(null);
  const [scannedResult, setScannedResult] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [ScannedData,setScannedData] = useState<qrData | null>(null)

interface qrData{
  fullname: String,
  email: String,
  phone: String,
  qrCodeData: String, // This will store the value encoded in QR
  userID : Number,
  age: String,
  Gender: String,
  DOB: String,
  Address: String,
  School: String,
  Class: String,
  isScanner: Boolean,
  error:String
}  

  async function VerifyQRString(qrstring:any) {
    const response = await fetch(`/api/readQrData`,{
      method:"PUT",
      headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({qrstring})
    })
    if(response.ok){
      let data = await response.json()
      console.log(data)
      if(data.data === "NoEntryFound"){
        toast.error("No Entry Found")
      }
      else if(data.data === "ContactCoder"){
        toast.error("Internal Server Error")
      }
      else{
        console.log(data?.data[0])
        setScannedData(data.data[0])
      }
    }
  }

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

            VerifyQRString(decodedText)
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
      <div><Toaster/></div>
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
      {ScannedData && (
        <div className="mt-6 w-[320px] max-w-full p-6 bg-green-100 border-2 border-green-400 rounded-xl shadow-md text-center">
          <p className="text-green-800 font-bold text-xl">🎉 Yay! QR Code Scanned</p>
          <h6 className="text-zinc-900">Name: {ScannedData?.fullname}</h6>
          {!ScannedData?.isScanner ? <p className="text-green-600">Welcome to the fest ✅</p> : <p className="text-red-600">Already Scanned ❌</p>}
        </div>
      )}
    </div>
  );
}
