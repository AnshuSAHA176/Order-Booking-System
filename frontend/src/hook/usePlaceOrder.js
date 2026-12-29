import { useState } from "react";
import axios from "axios";

const getCurrentLocation = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Location services are not supported by your browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            reject(new Error("Please allow location access to place your order."));
            break;

          case error.POSITION_UNAVAILABLE:
            reject(new Error("Your current location is unavailable."));
            break;

          case error.TIMEOUT:
            reject(new Error("Location request timed out. Please try again."));
            break;

          default:
            reject(new Error("Unable to access your location."));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  });

export default function usePlaceOrder({ tableId, items, onSuccess }) {
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  const placeOrder = async () => {
    if (isPlacingOrder) return;

    if (!tableId) {
      setError("Invalid table. Please scan the restaurant QR code again.");
      return;
    }

    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }

    try {
      setIsPlacingOrder(true);
      setError("");

      // Get customer's current location.
      const location = await getCurrentLocation();

      // Send order to backend.
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/orders`,
        {
          table_id: tableId,
          lat: location.lat,
          lng: location.lng,
          items,
        },
      );

      onSuccess?.(data);

      return data;
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Unable to place your order. Please try again.";

      setError(errorMessage);

      return null;
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return {
    placeOrder,
    isPlacingOrder,
    error,
  };
}