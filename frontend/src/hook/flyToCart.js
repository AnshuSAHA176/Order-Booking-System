import gsap from "gsap";

export function flyToCart(sourceElement, imageUrl) {
  const cartElement = document.querySelector("[data-cart-target]");

  if (!sourceElement || !cartElement || !imageUrl) {
    console.warn("Fly-to-cart: missing source, target or image URL");
    return;
  }

  const source = sourceElement.getBoundingClientRect();
  const target = cartElement.getBoundingClientRect();

  const size = 38;

  // Starting and ending positions
  const startX = source.left + source.width / 2 - size / 2;
  const startY = source.top + source.height / 2 - size / 2;

  const endX = target.left + target.width / 2 - size / 2;
  const endY = target.top + target.height / 2 - size / 2;

  // Calculate a curved control point
  const deltaX = endX - startX;
  const deltaY = endY - startY;

  const distance = Math.sqrt(deltaX ** 2 + deltaY ** 2) || 1;
  const curve = Math.min(150, Math.max(90, distance * 0.25));

  const controlX =
    (startX + endX) / 2 + (deltaY / distance) * curve;

  const controlY =
    (startY + endY) / 2 - (deltaX / distance) * curve;

  // Create flying food image
  const flyer = document.createElement("img");

  flyer.src = imageUrl;
  flyer.alt = "";

  Object.assign(flyer.style, {
    position: "fixed",
    left: `${startX}px`,
    top: `${startY}px`,
    width: `${size}px`,
    height: `${size}px`,
    objectFit: "cover",
    borderRadius: "50%",
    zIndex: "999999",
    pointerEvents: "none",
    boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
    willChange: "transform, opacity",
  });

  document.body.appendChild(flyer);

  // Animate along a quadratic Bézier curve
  const progress = { value: 0 };

  gsap.to(progress, {
    value: 1,
    duration: 1.1,
    ease: "power2.inOut",

    onUpdate: () => {
      const t = progress.value;
      const inverse = 1 - t;

      const x =
        inverse ** 2 * startX +
        2 * inverse * t * controlX +
        t ** 2 * endX;

      const y =
        inverse ** 2 * startY +
        2 * inverse * t * controlY +
        t ** 2 * endY;

      // Keep image visible, then shrink near arrival
      const scale = t < 0.72
        ? 1
        : 1 - ((t - 0.72) / 0.28) * 0.8;

      const opacity = t < 0.82
        ? 1
        : 1 - ((t - 0.82) / 0.18);

      gsap.set(flyer, {
        x: x - startX,
        y: y - startY,
        scale,
        opacity,
      });
    },

    onComplete: () => {
      flyer.remove();

      // Bounce cart when food arrives
      gsap.fromTo(
        cartElement,
        { scale: 1 },
        {
          scale: 1.2,
          duration: 0.15,
          repeat: 1,
          yoyo: true,
          ease: "power1.out",
        }
      );
    },
  });
}