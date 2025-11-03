import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import L from "leaflet";
import "leaflet/dist/leaflet.css";


function App() {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const socketRef = useRef(null);
  const markersRef = useRef({});
  const [isConnected, setIsConnected] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(null);
  const [error, setError] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(0);

  // Initialize Socket.IO connection
  useEffect(() => {
    socketRef.current = io("http://localhost:3000");

    socketRef.current.on("connect", () => {
      setIsConnected(true);
      console.log("Connected to server");
    });

    socketRef.current.on("disconnect", () => {
      setIsConnected(false);
      console.log("Disconnected from server");
    });

    socketRef.current.on("receive-location", (data) => {
      if (mapInstance.current) {
        const { id, latitude, longitude } = data;

        // Update map view to the latest location
        mapInstance.current.setView([latitude, longitude], 16);

        // Remove existing marker for this user
        if (markersRef.current[id]) {
          mapInstance.current.removeLayer(markersRef.current[id]);
        }

        // Add new marker for this user
        markersRef.current[id] = L.marker([latitude, longitude])
          .addTo(mapInstance.current)
          .bindPopup(`User ${id.substring(0, 8)}...`);
      }
    });

    socketRef.current.on("user-disconnected", (userId) => {
      if (markersRef.current[userId]) {
        mapInstance.current.removeLayer(markersRef.current[userId]);
        delete markersRef.current[userId];
      }
    });

    socketRef.current.on("users-count", (count) => {
      setOnlineUsers(count);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  // Initialize map
  useEffect(() => {
    if (mapRef.current && !mapInstance.current) {
      // Initialize map centered at default coordinates
      mapInstance.current = L.map(mapRef.current).setView([0, 0], 16);

      // Add OpenStreetMap tiles
      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "OpenStreetMap",
      }).addTo(mapInstance.current);
    }
  }, []);

  // Check for geolocation support and start tracking
  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentPosition({ lat: latitude, lng: longitude });
        setError(null);

        // Emit location to server
        if (socketRef.current && socketRef.current.connected) {
          socketRef.current.emit("send-location", { latitude, longitude });
        }
      },
      (error) => {
        setError(`Location error: ${error.message}`);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold text-gray-900">
                📍 Realtime Tracker
              </h1>

              <div className="flex items-center space-x-4">
                {/* Connection Status */}
                <div
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    isConnected
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {isConnected ? "🟢 Connected" : "🔴 Disconnected"}
                </div>

                {/* Online Users Count */}
                {isConnected && (
                  <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                    👥 {onlineUsers} Online
                  </div>
                )}
              </div>
            </div>

            {/* Current Position */}
            {currentPosition && (
              <div className="mt-2">
                <div className="bg-gray-100 text-gray-700 px-3 py-1 rounded-lg text-sm font-mono inline-block">
                  📍 {currentPosition.lat.toFixed(6)},{" "}
                  {currentPosition.lng.toFixed(6)}
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mt-2">
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  ⚠️ {error}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative">
        <div
          ref={mapRef}
          className="w-full"
          style={{ height: "calc(100vh - 120px)" }}
        ></div>

        {/* Loading Overlay */}
        {!mapInstance.current && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading Map...</p>
            </div>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-white border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="text-center text-gray-600 text-sm">
            <p>
              🚀 Share your location to see real-time tracking • Open multiple
              tabs to test multi-user functionality
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
