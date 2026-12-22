import React, { useEffect, useMemo, useState } from "react";
import { CrossedSwords } from "./Ornaments.jsx";

const PHASES = [
  "ПРОБУЖДЕНИЕ ЗАЛА СЛАВЫ",
  "КОВКА КЛИНКОВ И ПЕЧАТЕЙ",
  "СБОР НОМИНАНТОВ",
  "ОТКРЫТИЕ ЦЕРЕМОНИИ",
];

function Preloader({ onFinish }) {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  // Build alternating forged/rusted chain links around a circle
  const chainLinks = useMemo(() => {
    const count = 24;
    const radius = 192;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const deg = (angle * 180) / Math.PI + 90;
      const x = 220 + Math.cos(angle) * radius;
      const y = 220 + Math.sin(angle) * radius;
      return { i, x, y, deg, flat: i % 2 === 0 };
    });
  }, []);

  const ticks = useMemo(() => {
    const count = 48;
    const outer = 162;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const major = i % 6 === 0;
      const mid = i % 3 === 0;
      const inner = major ? 148 : mid ? 153 : 156;
      return {
        i,
        major,
        x1: 220 + Math.cos(angle) * inner,
        y1: 220 + Math.sin(angle) * inner,
        x2: 220 + Math.cos(angle) * outer,
        y2: 220 + Math.sin(angle) * outer,
      };
    });
  }, []);

  useEffect(() => {
    const totalMs = 2850;
    const start = performance.now();
    let rafId = 0;
    let finishTimer = 0;

    function tick(now) {
      const t = Math.min(1, (now - start) / totalMs);
      // Heavy cinematic ease-out with slight pause near 92% like forged iron locking in
      const eased = 1 - Math.pow(1 - t, 2.4);
      const pct = Math.round(eased * 100);
      setProgress(pct);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setLeaving(true);
        finishTimer = window.setTimeout(() => {
          onFinish();
        }, 880);
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(finishTimer);
    };
  }, [onFinish]);

  const phaseIndex = Math.min(
    PHASES.length - 1,
    Math.floor((progress / 100) * PHASES.length)
  );

  return (
    <div
      className={`preloader ${leaving ? "preloader-exit" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Загрузка SLAY AWARDS 2026"
    >
      <div className="preloader-aura" aria-hidden="true" />
      <div className="preloader-vignette" aria-hidden="true" />

      <div className="preloader-stage">
        {/* Outer rotating rusted chain + rune astrolabe */}
        <svg
          className="preloader-rings"
          viewBox="0 0 440 440"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="rustChain" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d49562" />
              <stop offset="38%" stopColor="#7a4224" />
              <stop offset="68%" stopColor="#43281b" />
              <stop offset="100%" stopColor="#b07346" />
            </linearGradient>
            <linearGradient id="rustEdge" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f0c79c" />
              <stop offset="50%" stopColor="#804b2b" />
              <stop offset="100%" stopColor="#2e1b11" />
            </linearGradient>
          </defs>

          {/* Rotating rusted iron chain */}
          <g className="chain-ring-spin">
            <circle
              cx="220"
              cy="220"
              r="192"
              stroke="rgba(122, 66, 36, 0.25)"
              strokeWidth="2"
              strokeDasharray="6 10"
            />
            {chainLinks.map((link) => (
              <g
                key={link.i}
                transform={`translate(${link.x} ${link.y}) rotate(${link.deg})`}
              >
                {link.flat ? (
                  <rect
                    x="-17"
                    y="-7"
                    width="34"
                    height="14"
                    rx="7"
                    fill="none"
                    stroke="url(#rustChain)"
                    strokeWidth="4.2"
                  />
                ) : (
                  <>
                    <rect
                      x="-12"
                      y="-3.2"
                      width="24"
                      height="6.4"
                      rx="3.2"
                      fill="url(#rustEdge)"
                    />
                    <rect
                      x="-9"
                      y="-1.5"
                      width="18"
                      height="3"
                      rx="1.5"
                      fill="#180e08"
                      opacity="0.55"
                    />
                  </>
                )}
              </g>
            ))}
          </g>

          {/* Counter-rotating ancient forged compass ring */}
          <g className="rune-ring-spin">
            <circle
              cx="220"
              cy="220"
              r="164"
              stroke="rgba(217, 169, 128, 0.4)"
              strokeWidth="1.2"
            />
            <circle
              cx="220"
              cy="220"
              r="142"
              stroke="rgba(169, 114, 70, 0.3)"
              strokeWidth="1"
              strokeDasharray="3 7"
            />
            {ticks.map((t) => (
              <line
                key={t.i}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.major ? "#e6b889" : "rgba(189, 136, 92, 0.45)"}
                strokeWidth={t.major ? "2" : "1"}
              />
            ))}
            {/* Cardinal diamond rivets */}
            <path d="M220 49 L227 56 L220 63 L213 56 Z" fill="#ecc498" />
            <path d="M220 377 L227 384 L220 391 L213 384 Z" fill="#ecc498" />
            <path d="M49 220 L56 227 L63 220 L56 213 Z" fill="#ecc498" />
            <path d="M377 220 L384 227 L391 220 L384 213 Z" fill="#ecc498" />
          </g>

          {/* Inner slow glowing arc */}
          <g className="inner-arc-spin">
            <circle
              cx="220"
              cy="220"
              r="128"
              stroke="url(#rustEdge)"
              strokeWidth="1.5"
              strokeDasharray="88 112"
              strokeLinecap="round"
              opacity="0.7"
            />
          </g>
        </svg>

        {/* Crossed greatswords behind logo */}
        <CrossedSwords className="preloader-swords" />

        {/* Central emblem */}
        <div className="preloader-core">
          <div className="preloader-kicker">THE ORDER OF</div>
          <div className="preloader-logo">SLAY</div>
          <div className="preloader-sub">
            <span />
            2026
            <span />
          </div>
        </div>
      </div>

      {/* Forged progress blade */}
      <div className="preloader-meter">
        <div className="preloader-status">
          <span>{PHASES[phaseIndex]}</span>
          <b>{String(progress).padStart(2, "0")}%</b>
        </div>
        <div className="preloader-track">
          <div
            className="preloader-fill"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
      </div>
    </div>
  );
}

export default Preloader;
