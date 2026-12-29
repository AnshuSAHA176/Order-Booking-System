import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { gsap } from "../hook/gsap.js";

export default function PageTransition({ children }) {
  const pageRef = useRef(null);
  const location = useLocation();

  useLayoutEffect(() => {
    const page = pageRef.current;

    if (!page) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        page,
        {
          autoAlpha: 0,
          y: 10,
        },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          ease: "power2.out",
          clearProps: "transform,opacity,visibility",
        },
      );
    }, page);

    return () => ctx.revert();
  }, [location.pathname]);

  return <div ref={pageRef}>{children}</div>;
}