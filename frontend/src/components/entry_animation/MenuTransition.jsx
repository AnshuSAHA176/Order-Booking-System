import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const STRIPS = Array.from({ length: 7 });

const Layer = ({ name, color }) => (
  <div className="absolute inset-0 flex flex-col">
    {STRIPS.map((_, i) => (
      <div
        key={i}
        className={`${name} flex-1 scale-y-[1.02] -translate-x-full ${color}`}
      />
    ))}
  </div>
);

export default function MenuTransition({ onCovered, onReveal, onComplete }) {
  const root = useRef(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      // Let GSAP control the position (clears the Tailwind starting offset)
      gsap.set(".white, .black", { translate: "none", x: 0, xPercent: -101 });
      gsap.set(".word", { opacity: 0, y: 40 });

      const tl = gsap.timeline({
        defaults: { duration: 0.75, ease: "expo.inOut" },
        onComplete,
      });

      tl.to(".white", { xPercent: 0, stagger: { each: 0.08, from: "center" } })
        .to(
          ".word",
          { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" },
          "-=0.35",
        )
        .set(".black", { xPercent: 0 })
        .call(onCovered)
        .to(
          ".word",
          { opacity: 0, y: -40, duration: 0.35, ease: "power2.in" },
          "+=0.35",
        )
        .call(onReveal)
        .to(".white", {
          xPercent: -101,
          stagger: { each: 0.08, from: "edges" },
        })
        .to(
          ".black",
          { xPercent: -101, stagger: { each: 0.08, from: "edges" } },
          "<0.18",
        );

      if (reduce) tl.timeScale(4);
    },
    { scope: root },
  );

  return (
    <div ref={root} className="absolute inset-0 z-[6] overflow-hidden">
      <Layer name="black" color="bg-orange-500" />

      <Layer name="white" color="bg-white" />

      <h2 className="word absolute inset-0 flex items-center justify-center bg-gradient-to-r from-orange-400 via-orange-600 to-orange-900 bg-clip-text text-[18vw] font-black uppercase tracking-tight text-transparent opacity-0 sm:text-9xl">
        Menu
      </h2>
    </div>
  );
}
