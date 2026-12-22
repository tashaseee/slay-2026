import React, { useEffect, useRef } from "react";

function EmberCanvas({ className = "", count = 36 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext("2d");
    let animId = 0;
    let width = 0;
    let height = 0;

    function resize() {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    const embers = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.9,
      vy: 0.18 + Math.random() * 0.45,
      vx: (Math.random() - 0.5) * 0.28,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.004 + Math.random() * 0.008,
      alpha: 0.2 + Math.random() * 0.58,
      flickerPhase: Math.random() * Math.PI * 2,
      hue: 18 + Math.random() * 24,
    }));

    function draw() {
      ctx.clearRect(0, 0, width, height);

      for (const e of embers) {
        e.y -= e.vy;
        e.driftPhase += e.driftSpeed;
        e.flickerPhase += 0.025;
        e.x += e.vx + Math.sin(e.driftPhase) * 0.22;

        if (e.y < -12) {
          e.y = height + 10;
          e.x = Math.random() * width;
        }
        if (e.x < -12) e.x = width + 10;
        if (e.x > width + 12) e.x = -10;

        const a = e.alpha * (0.65 + Math.sin(e.flickerPhase) * 0.35);

        const glow = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 4.2);
        glow.addColorStop(0, `hsla(${e.hue}, 95%, 72%, ${a})`);
        glow.addColorStop(0.45, `hsla(${e.hue - 4}, 88%, 52%, ${a * 0.35})`);
        glow.addColorStop(1, `hsla(${e.hue - 8}, 80%, 35%, 0)`);

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `hsla(${e.hue + 10}, 100%, 86%, ${Math.min(1, a * 1.15)})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = window.requestAnimationFrame(draw);
    }

    animId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      className={`ember-canvas ${className}`}
      aria-hidden="true"
    />
  );
}

export default EmberCanvas;
