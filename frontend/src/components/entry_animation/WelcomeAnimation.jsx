import { useCallback, useEffect, useState } from "react";
import { restaurantBrand as brand } from "../../config/restaurant.js";
import MenuTransition from "./MenuTransition.jsx";
import logo from "../../assets/logo.png";
import "./WelcomeAnimation.css";
import { Link } from "react-router-dom";

// Duration (ms) of each step:
// 0 logo, 1 tap logo, 2 menu, 3 added, 4 go to cart, 5 cart,
// 6 confirm, 7 success, 8 welcome, 9 doors open
const TIMES = [600, 550, 650, 300, 400, 600, 0, 600, 1200, 1100];

const ITEMS = [
  { name: "Paneer Tikka", price: 249, emoji: "🍢" },
  { name: "Mutton Biryani", price: 199, emoji: "🍛" },
];

const Finger = () => (
  <span className="finger" aria-hidden="true">
    👆
  </span>
);

const Thumb = ({ emoji }) => (
  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-2xl">
    {emoji}
  </span>
);

const BigButton = ({ children }) => (
  <div className="relative rounded-xl bg-orange-600 py-3 text-center text-xs font-bold text-white">
    {children}
    <Finger />
  </div>
);

const Card = ({ children, className = "" }) => (
  <div
    className={`enter relative w-[260px] rounded-2xl bg-white p-4 shadow-xl ${className}`}
  >
    {children}
  </div>
);

export default function WelcomeAnimation({ onOpen, onFinish, onCovered }) {
  const [step, setStep] = useState(0);
  const [skipping, setSkipping] = useState(false);
  const [covered, setCovered] = useState(false);
  const handleCovered = useCallback(() => {
    setCovered(true);
    onCovered?.();
  }, [onCovered]);

  useEffect(() => {
    // Step 9 is timed by GSAP, not by this timer
    if (skipping || step === 9) return;
    const timer = setTimeout(() => setStep(step + 1), TIMES[step]);
    return () => clearTimeout(timer);
  }, [step, skipping, onFinish]);

  // Skip: fade the whole intro out, then remove it
  useEffect(() => {
    if (!skipping) return;
    // onOpen();
    const timer = setTimeout(onFinish, 500);
    return () => clearTimeout(timer);
  }, [skipping, onOpen, onFinish]);

  const added = step >= 3;

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden text-stone-800 transition-opacity duration-500 ${skipping ? "pointer-events-none opacity-0" : ""}`}
    >
      {/* Cream scenes */}
      {step < 9 && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#F8F7F3]">
          {step <= 1 && (
            <div className="enter flex flex-col items-center text-center">
              <div
                className={`relative flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-lg ${step === 1 ? "press" : ""}`}
              >
                <img src={logo} alt="" className="h-14 w-14 object-contain" />
                {step === 1 && <Finger />}
              </div>
              <h1 className="mt-5 text-lg font-bold">{brand.name}</h1>
              <p className="mt-1 text-[9px] tracking-[0.25em] text-stone-500">
                {brand.tagline}
              </p>
            </div>
          )}

          {step >= 2 && step <= 4 && (
            <Card className="h-[215px]">
              <div className="mb-4 flex justify-between text-sm font-bold">
                Our Menu
                <span className="relative">
                  🛒
                  {step === 4 && (
                    <span className="enter absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-orange-600 text-[9px] text-white">
                      1
                    </span>
                  )}
                </span>
              </div>

              {ITEMS.map((item, i) => {
                const done = added && i === 0;
                return (
                  <div key={item.name} className="mb-3 flex items-center gap-3">
                    <Thumb emoji={item.emoji} />
                    <div className="flex-1">
                      <p className="text-xs font-semibold">{item.name}</p>
                      <p className="text-[11px] text-stone-500">
                        ₹{item.price}
                      </p>
                    </div>
                    <div
                      className={`relative w-[60px] rounded-lg border border-orange-500 py-1 text-center text-[10px] font-bold ${done ? "bg-orange-600 text-white" : "text-orange-600"}`}
                    >
                      {done ? "Added ✓" : "Add"}
                      {i === 0 && step <= 3 && <Finger />}
                    </div>
                  </div>
                );
              })}

              {step === 3 && (
                <div className="fly absolute">
                  <Thumb emoji={ITEMS[0].emoji} />
                </div>
              )}
              {step === 4 && (
                <div className="enter">
                  <BigButton>Go to cart · ₹249 →</BigButton>
                </div>
              )}
            </Card>
          )}

          {step === 5 && (
            <Card>
              <p className="mb-4 text-sm font-bold">Your Cart</p>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <Thumb emoji={ITEMS[0].emoji} />
                <div className="flex-1">
                  <p>{ITEMS[0].name}</p>
                  <p className="font-normal text-stone-500">Qty 1</p>
                </div>
                ₹249
              </div>
              <div className="my-4 flex justify-between border-t border-dashed pt-3 text-xs">
                Total <b>₹249</b>
              </div>
              <BigButton>Place order</BigButton>
            </Card>
          )}

          {step === 6 && (
            <Card className="text-center">
              <p className="text-sm font-bold">Confirm your order?</p>
              <p className="my-3 text-[11px] text-stone-500">
                Paneer Tikka × 1 · ₹249
              </p>
              <BigButton>Confirm order</BigButton>
            </Card>
          )}

          {step >= 7 && (
            <div className="enter text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-600 text-5xl text-white">
                ✓
              </div>
              <p className="mt-4 text-lg font-bold">Order confirmed!</p>
              <p className="text-[11px] text-stone-500">It’s that easy.</p>
            </div>
          )}
        </div>
      )}

      {/* Orange welcome screen, split into two doors */}
      {step >= 8 && !covered && (
        <div className="wipe absolute inset-0 text-white">
          <div className="absolute inset-0 bg-gradient-to-b from-orange-500 to-orange-700" />
          <div className="relative flex h-full flex-col items-center justify-center px-5 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-xl">
              <img src={logo} alt="" className="h-14 w-14 object-contain" />
            </div>
            <h2 className="mt-4 text-xl font-bold">{brand.name}</h2>
            <p className="mt-2 text-[9px] tracking-[0.25em]">{brand.tagline}</p>
            <p className="mt-3 text-xs">{brand.welcomeMessage}</p>

            <dl className="mt-5 w-full max-w-[280px] divide-y divide-white/15 rounded-2xl bg-black/10 px-4 text-[11px]">
              {[
                ["Open daily", brand.hours],
                ["Find us", brand.address],
                ["Call", brand.phone],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 py-3">
                  <dt>{label}</dt>
                  <dd className="text-right font-bold">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-4 flex gap-2">
              {brand.services.map((service) => (
                <span
                  key={service}
                  className="rounded-full border border-white/40 px-3 py-1 text-[10px]"
                >
                  {service}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 9 && (
        <MenuTransition
          onCovered={handleCovered}
          onReveal={onOpen}
          onComplete={onFinish}
        />
      )}

      {/* Available at every step */}
      <Link
        to="/menu"
        onClick={() => {
          setSkipping(true);
        }}
        className={`absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-10 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-500 ${step >= 8 ? "bg-black/25 text-white" : "bg-black/10 text-stone-800"}`}
      >
        Skip
      </Link>
    </div>
  );
}
