import { useState, useRef } from "react";
import { BellRing, LoaderCircle, CheckCircle2 } from "lucide-react";
import { useCart } from "../../../context/CartContext.jsx";

import axios from "axios";
import { playWaiterSuccessSound } from "../../../hook/soundManager.js";

export default function CallWaiterButton() {
  const [isOpen, setIsOpen] = useState(false);

  const [note, setNote] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRequested, setIsRequested] = useState(false);

  const requestLockRef = useRef(false);

  const { cartCount } = useCart();

  // Keep the button above the bottom cart bar.
  const positionClass =
    cartCount > 0
      ? "bottom-[calc(6.5rem+env(safe-area-inset-bottom))]"
      : "bottom-5";

  const handleCallWaiter = async () => {
    // Prevent duplicate requests.
    if (requestLockRef.current || isRequested) return;

    requestLockRef.current = true;
    setIsLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/waiter-calls`,
        {
          qr_token: "7c0f68ab8fb40f7fdcd1eeb502455bfd",
          lat: 25.6100,
          lng: 88.1200,
          note: note.trim(),
        },
        {
          timeout: 15000,
        },
      );

      // Axios resolves successfully for HTTP 2xx responses.

      if (response.status < 200 || response.status >= 300) {
        throw new Error("Waiter request failed.");
      }

      // Update UI only after successful API response.
      setIsRequested(true);
      setIsOpen(false);
      setNote("");
      
      void playWaiterSuccessSound();

    } catch (error) {
      console.error("Waiter API Error:", error);
    } finally {
      requestLockRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Call Waiter Button */}

      <button
        type="button"
        onClick={() => {
          if (!isRequested) setIsOpen(true);
        }}
        disabled={isRequested}
        aria-label={isRequested ? "Waiter requested" : "Call waiter"}
        className={`fixed right-3 ${positionClass} z-40
          flex h-[76px] w-[76px] shrink-0
          flex-col items-center justify-center
          gap-1.5 rounded-full
          border-[2.5px] border-white
          bg-gradient-to-br from-[#F46C14] to-[#D14B02]
          px-2 py-2 text-white
          shadow-[0_5px_18px_rgba(209,75,2,0.30)]
          transition-all duration-200
          hover:scale-105 active:scale-95
          disabled:cursor-not-allowed disabled:opacity-80
          sm:right-6`}
      >
        {isRequested ? (
          <div className="flex flex-col items-center justify-center gap-1">
            <CheckCircle2 size={21} strokeWidth={2.4} className="shrink-0" />

            <span className="text-center text-[9px] font-extrabold leading-[1.1] tracking-wide">
              Waiter
              <br />
              Requested
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-1.5">
            <BellRing size={22} strokeWidth={2.2} />

            <span className="text-center text-[10px] font-bold leading-tight tracking-wide">
              Call
              <br />
              Waiter
            </span>
          </div>
        )}
      </button>

      {/* Confirmation popup */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
            <h2 className="text-lg font-bold text-stone-900">Call a waiter?</h2>

            <p className="mt-1 text-sm text-stone-500">
              Would you like assistance from our staff?
            </p>

            <div className="mt-4">
              <label
                htmlFor="waiter-note"
                className="mb-2 block text-sm font-semibold text-stone-700"
              >
                Additional note
                <span className="ml-1 font-normal text-stone-400">
                  (Optional)
                </span>
              </label>

              <textarea
                id="waiter-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Example: Please turn on the A/C..."
                maxLength={200}
                rows={3}
                className="w-full resize-none rounded-xl border border-stone-200 bg-[#F8F7F3] px-3 py-2.5 text-sm text-stone-800 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />

              <p className="mt-1 text-right text-xs text-stone-400">
                {note.length}/200
              </p>
            </div>

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setIsOpen(false);
                  setNote("");
                }}
                className="flex-1 rounded-xl border border-stone-200 px-4 py-3 text-sm font-semibold text-stone-600 transition hover:bg-stone-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleCallWaiter}
                disabled={isLoading || isRequested}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F46C14] to-[#E85A0C] py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Yes, Call"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
