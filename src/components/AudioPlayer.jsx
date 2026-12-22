import React, { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, SkipForward, Volume2, VolumeX } from "lucide-react";
import { formatIndex } from "../data.js";

const TRACKS = [
  { id: 1, src: "/audio/track-04.mp3", label: "Трек I" },
  { id: 2, src: "/audio/track-03.mp3", label: "Трек II" },
  { id: 3, src: "/audio/track-01.mp3", label: "Трек III" },
  { id: 4, src: "/audio/track-02.mp3", label: "Трек IV" },
];

const DEFAULT_VOLUME = 0.22; // тихий аккуратный фон
const FADE_IN_SEC = 2.4;
const FADE_OUT_SEC = 3.0;
const GAP_BETWEEN_MS = 450;
const MANUAL_FADE_MS = 380;

function AudioPlayer() {
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [isMuted, setIsMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const gainNodeRef = useRef(null);
  const sourceConnectedRef = useRef(false);
  const rafRef = useRef(0);
  const gapTimerRef = useRef(0);
  const manualFadeRef = useRef(1);
  const manualRampRef = useRef(null);
  const userPausedRef = useRef(false);
  const waitingUnlockRef = useRef(false);
  const volumeRef = useRef(DEFAULT_VOLUME);
  const mutedRef = useRef(false);
  const trackIndexRef = useRef(0);

  volumeRef.current = volume;
  mutedRef.current = isMuted;
  trackIndexRef.current = trackIndex;

  const applyGain = useCallback((value) => {
    const safe = Math.max(0, Math.min(1, value));
    const audio = audioRef.current;
    if (gainNodeRef.current && audioCtxRef.current?.state === "running") {
      gainNodeRef.current.gain.value = safe;
      if (audio) audio.volume = 1;
    } else if (audio) {
      audio.volume = safe;
    }
  }, []);

  // Web Audio graph для плавного fade-in / fade-out на всех устройствах (включая iOS Safari)
  const ensureAudioGraph = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;

      if (!sourceConnectedRef.current) {
        const source = ctx.createMediaElementSource(audio);
        const gain = ctx.createGain();
        gain.gain.value = 0;
        source.connect(gain);
        gain.connect(ctx.destination);
        gainNodeRef.current = gain;
        sourceConnectedRef.current = true;
      }

      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
    } catch {
      // fallback на обычный audio.volume
    }
  }, []);

  const computeEnvelope = useCallback((audio) => {
    const dur = audio.duration;
    const t = audio.currentTime || 0;
    if (!Number.isFinite(dur) || dur <= 0) {
      return Math.min(1, t / FADE_IN_SEC);
    }

    const maxFadeSum = dur * 0.72;
    const scale =
      FADE_IN_SEC + FADE_OUT_SEC > maxFadeSum
        ? maxFadeSum / (FADE_IN_SEC + FADE_OUT_SEC)
        : 1;
    const fadeIn = FADE_IN_SEC * scale;
    const fadeOut = FADE_OUT_SEC * scale;

    if (t < fadeIn) {
      const p = Math.max(0, Math.min(1, t / fadeIn));
      return Math.sin(p * (Math.PI / 2));
    }

    const remaining = dur - t;
    if (remaining < fadeOut) {
      const p = Math.max(0, Math.min(1, remaining / fadeOut));
      return Math.sin(p * (Math.PI / 2));
    }

    return 1;
  }, []);

  const startEnvelopeLoop = useCallback(() => {
    window.cancelAnimationFrame(rafRef.current);

    function tick() {
      const audio = audioRef.current;
      if (audio) {
        const env = computeEnvelope(audio);

        if (manualRampRef.current) {
          const { from, to, start, duration, onDone } = manualRampRef.current;
          const p = Math.min(1, (performance.now() - start) / duration);
          const eased = 0.5 - 0.5 * Math.cos(p * Math.PI);
          manualFadeRef.current = from + (to - from) * eased;
          if (p >= 1) {
            manualRampRef.current = null;
            if (onDone) onDone();
          }
        }

        const target = mutedRef.current ? 0 : volumeRef.current;
        applyGain(target * env * manualFadeRef.current);
      }

      rafRef.current = window.requestAnimationFrame(tick);
    }

    rafRef.current = window.requestAnimationFrame(tick);
  }, [applyGain, computeEnvelope]);

  const stopEnvelopeLoop = useCallback(() => {
    window.cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
  }, []);

  const rampManual = useCallback((to, duration = MANUAL_FADE_MS, onDone) => {
    manualRampRef.current = {
      from: manualFadeRef.current,
      to,
      start: performance.now(),
      duration,
      onDone,
    };
  }, []);

  const playCurrent = useCallback(
    async ({ withGraph = false, fromStart = false } = {}) => {
      const audio = audioRef.current;
      if (!audio) return false;
      if (withGraph) ensureAudioGraph();
      if (fromStart) audio.currentTime = 0;

      audio.muted = false;
      manualRampRef.current = null;
      manualFadeRef.current = 0;
      applyGain(0);

      try {
        await audio.play();
        waitingUnlockRef.current = false;
        setIsPlaying(true);
        startEnvelopeLoop();
        rampManual(1, 700);
        return true;
      } catch {
        // Браузер заблокировал автовоспроизведение со звуком —
        // пробуем запустить элемент без звука, чтобы на первом же движении/тапе мгновенно включить громкость
        waitingUnlockRef.current = true;
        audio.muted = true;
        audio.play().catch(() => {});
        setIsPlaying(false);
        return false;
      }
    },
    [applyGain, ensureAudioGraph, rampManual, startEnvelopeLoop]
  );

  // Мгновенный автоматический старт при открытии сайта (без задержек и без кнопок)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = TRACKS[0].src;
    audio.load();
    playCurrent({ withGraph: false });

    const unlockEvents = [
      "pointerdown",
      "pointerup",
      "click",
      "touchstart",
      "touchend",
      "keydown",
      "wheel",
      "scroll",
    ];

    function tryUnlock(e) {
      if (!waitingUnlockRef.current || userPausedRef.current) return;
      if (e.target && e.target.closest?.(".audio-dock")) return;
      playCurrent({ withGraph: true, fromStart: true }).then((ok) => {
        if (ok) {
          unlockEvents.forEach((evt) =>
            window.removeEventListener(evt, tryUnlock)
          );
        }
      });
    }

    unlockEvents.forEach((evt) =>
      window.addEventListener(evt, tryUnlock, { passive: true })
    );

    return () => {
      unlockEvents.forEach((evt) =>
        window.removeEventListener(evt, tryUnlock)
      );
      window.clearTimeout(gapTimerRef.current);
      stopEnvelopeLoop();
    };
  }, [playCurrent, stopEnvelopeLoop]);

  // Переход к следующему припеву по очереди с короткой паузой и fade-in
  const handleTrackEnded = useCallback(() => {
    if (userPausedRef.current || waitingUnlockRef.current) return;
    applyGain(0);
    window.clearTimeout(gapTimerRef.current);
    const nextIdx = (trackIndexRef.current + 1) % TRACKS.length;
    setTrackIndex(nextIdx);

    gapTimerRef.current = window.setTimeout(() => {
      const audio = audioRef.current;
      if (!audio || userPausedRef.current) return;
      audio.src = TRACKS[nextIdx].src;
      audio.load();
      playCurrent({ withGraph: sourceConnectedRef.current });
    }, GAP_BETWEEN_MS);
  }, [applyGain, playCurrent]);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      userPausedRef.current = true;
      waitingUnlockRef.current = false;
      window.clearTimeout(gapTimerRef.current);
      rampManual(0, MANUAL_FADE_MS, () => {
        audio.pause();
        stopEnvelopeLoop();
        setIsPlaying(false);
      });
    } else {
      userPausedRef.current = false;
      playCurrent({ withGraph: true });
    }
  }

  function handleNext() {
    const audio = audioRef.current;
    if (!audio) return;
    window.clearTimeout(gapTimerRef.current);
    const nextIdx = (trackIndex + 1) % TRACKS.length;
    userPausedRef.current = false;

    const startNext = () => {
      setTrackIndex(nextIdx);
      audio.src = TRACKS[nextIdx].src;
      audio.load();
      playCurrent({ withGraph: true });
    };

    if (isPlaying) {
      rampManual(0, 320, startNext);
    } else {
      startNext();
    }
  }

  function toggleMute() {
    setIsMuted((m) => !m);
  }

  function handleVolumeChange(e) {
    const next = Number(e.target.value);
    setVolume(next);
    if (next > 0 && isMuted) setIsMuted(false);
  }

  const activeTrack = TRACKS[trackIndex];

  return (
    <div
      className={`audio-dock ${isPlaying ? "is-playing" : ""} ${
        expanded ? "is-expanded" : ""
      }`}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <audio
        ref={audioRef}
        autoPlay
        preload="auto"
        playsInline
        onEnded={handleTrackEnded}
      />

      <button
        type="button"
        className="audio-btn audio-play-btn"
        onClick={togglePlay}
        aria-label={isPlaying ? "Пауза" : "Включить музыку"}
        title={isPlaying ? "Пауза" : "Включить музыку"}
      >
        {isPlaying ? <Pause size={13} /> : <Play size={13} />}
      </button>

      <div className="audio-eq" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="audio-meta">
        <small>
          {formatIndex(trackIndex + 1)} / {formatIndex(TRACKS.length)}
        </small>
        <span>{activeTrack.label}</span>
      </div>

      <button
        type="button"
        className="audio-btn"
        onClick={handleNext}
        aria-label="Следующий трек"
        title="Следующий трек"
      >
        <SkipForward size={13} />
      </button>

      <div className="audio-volume-wrap">
        <button
          type="button"
          className="audio-btn"
          onClick={toggleMute}
          aria-label={isMuted ? "Включить звук" : "Выключить звук"}
          title={isMuted ? "Включить звук" : "Выключить звук"}
        >
          {isMuted || volume === 0 ? (
            <VolumeX size={13} />
          ) : (
            <Volume2 size={13} />
          )}
        </button>
        <input
          type="range"
          min="0"
          max="0.6"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={handleVolumeChange}
          aria-label="Громкость музыки"
          className="audio-slider"
        />
      </div>
    </div>
  );
}

export default AudioPlayer;
