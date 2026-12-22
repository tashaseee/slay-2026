import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Shield, UserCheck, X } from "lucide-react";
import { CornerRivets, SwordDivider } from "./Ornaments.jsx";

function VoterModal({
  initialVoter,
  pendingVote,
  isLive,
  onConfirm,
  onClose,
}) {
  const [name, setName] = useState(initialVoter?.name || "");
  const [handle, setHandle] = useState(initialVoter?.handle || "");
  const [error, setError] = useState("");
  const nameRef = useRef(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => nameRef.current?.focus(), 120);

    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  function handleSubmit(e) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanHandle = handle.trim();

    if (cleanName.length < 2) {
      setError("Впиши своё имя (минимум 2 символа), чтобы мы знали, кто голосует.");
      nameRef.current?.focus();
      return;
    }

    setError("");
    onConfirm({ name: cleanName, handle: cleanHandle });
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="voter-modal" role="dialog" aria-modal="true" aria-labelledby="voter-modal-title">
        <CornerRivets />
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Закрыть"
        >
          <X size={18} />
        </button>

        <div className="voter-modal-crest">
          <UserCheck size={24} strokeWidth={1.45} />
        </div>

        <span className="section-kicker">BOOK OF VOTES · 2026</span>
        <h2 id="voter-modal-title">
          {initialVoter ? "Изменить данные" : "Представьтесь перед голосованием"}
        </h2>
        <p className="voter-modal-desc">
          Чтобы каждый голос был честным и понятным, впиши своё имя перед тем,
          как голосовать. Эти данные сохранятся в таблице организаторов вместе с
          твоим выбором.
        </p>

        {pendingVote && (
          <div className="pending-vote-banner">
            <Shield size={16} strokeWidth={1.5} />
            <div>
              <small>ПОСЛЕ ПОДТВЕРЖДЕНИЯ ГОЛОС СРАЗУ ЗАСЧИТАЕТСЯ</small>
              <strong>
                {pendingVote.nominee.name} · <em>{pendingVote.nomination.title}</em>
              </strong>
            </div>
          </div>
        )}

        <SwordDivider className="voter-divider" />

        <form className="voter-form" onSubmit={handleSubmit} noValidate>
          <label className="voter-field">
            <span>
              Имя и фамилия <em>*</em>
            </span>
            <input
              ref={nameRef}
              type="text"
              maxLength={60}
              placeholder="Например: Амина К."
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              autoComplete="name"
            />
          </label>

          <label className="voter-field">
            <span>
              Instagram или Telegram <small>(по желанию)</small>
            </span>
            <input
              type="text"
              maxLength={40}
              placeholder="@твой_ник"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              autoComplete="username"
            />
          </label>

          {error && <div className="voter-error">{error}</div>}

          <button type="submit" className="forged-vote-btn voter-submit-btn">
            {pendingVote
              ? "Подтвердить и отдать голос"
              : initialVoter
              ? "Сохранить данные"
              : "Войти в зал голосования"}
            <ArrowUpRight size={15} />
          </button>

          <p className="voter-mode-note">
            {isLive
              ? "Голоса отправляются напрямую в таблицу организаторов."
              : "Сейчас включён локальный демо-режим. После подключения Google Таблицы голоса будут записываться онлайн."}
          </p>
        </form>
      </div>
    </div>
  );
}

export default VoterModal;
