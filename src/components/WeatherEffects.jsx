import React, { useEffect, useRef } from "react";

/**
 * Lightweight, non-interactive atmospheric canvas overlay for rain, snow, and storms.
 * Automatically disables when reduced-motion is preferred or toggled off.
 */
export default function WeatherEffects({ weatherKey = "default", enabled = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;
    if (!["rain", "storm", "snow"].includes(weatherKey)) return undefined;
    if (
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let animId = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const isSnow = weatherKey === "snow";
    const isStorm = weatherKey === "storm";
    const count = isSnow ? 52 : isStorm ? 85 : 65;

    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      speedY: isSnow ? 0.7 + Math.random() * 1.4 : 7 + Math.random() * 6,
      speedX: isSnow ? -0.4 + Math.random() * 0.8 : -1.2 - Math.random() * 1.1,
      size: isSnow ? 1.5 + Math.random() * 2.8 : 12 + Math.random() * 14,
      opacity: isSnow ? 0.3 + Math.random() * 0.45 : 0.14 + Math.random() * 0.24,
    }));

    let flashAlpha = 0;
    let nextFlashAt = performance.now() + 4500 + Math.random() * 5000;

    const render = (now) => {
      ctx.clearRect(0, 0, width, height);

      if (isStorm) {
        if (now >= nextFlashAt) {
          flashAlpha = 0.22;
          nextFlashAt = now + 5000 + Math.random() * 7000;
        }
        if (flashAlpha > 0.005) {
          ctx.fillStyle = `rgba(226, 232, 240, ${flashAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, width, height);
          flashAlpha *= 0.86;
        }
      }

      if (isSnow) {
        particles.forEach((p) => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity.toFixed(2)})`;
          ctx.fill();

          p.y += p.speedY;
          p.x += p.speedX + Math.sin(now * 0.0008 + p.y * 0.01) * 0.3;

          if (p.y > height + 10) {
            p.y = -10;
            p.x = Math.random() * width;
          }
          if (p.x > width + 10) p.x = -10;
          if (p.x < -10) p.x = width + 10;
        });
      } else {
        ctx.lineWidth = 1.25;
        ctx.lineCap = "round";
        particles.forEach((p) => {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.speedX * 1.4, p.y + p.size);
          ctx.strokeStyle = `rgba(224, 242, 254, ${p.opacity.toFixed(2)})`;
          ctx.stroke();

          p.x += p.speedX;
          p.y += p.speedY;

          if (p.y > height + p.size) {
            p.y = -p.size;
            p.x = Math.random() * (width + 120);
          }
          if (p.x < -40) {
            p.x = width + 20;
          }
        });
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      if (animId) window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [weatherKey, enabled]);

  if (!enabled || !["rain", "storm", "snow"].includes(weatherKey)) {
    return null;
  }

  return <canvas ref={canvasRef} className="weather-effects-canvas" aria-hidden="true" />;
}
