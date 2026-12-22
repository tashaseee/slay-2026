import { VOTES_ENDPOINT } from "../config.js";

const VOTER_KEY = "slay-2026-voter";
const VOTES_KEY = "slay-demo-votes";
const DEVICE_KEY = "slay-2026-device-id";

export function isLiveVotingEnabled() {
  return Boolean(VOTES_ENDPOINT && VOTES_ENDPOINT.trim().startsWith("https://"));
}

export function getDeviceId() {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return "unknown-device";
  }
}

export function loadStoredVoter() {
  try {
    const raw = localStorage.getItem(VOTER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.name !== "string" || !parsed.name.trim()) {
      return null;
    }
    return {
      name: parsed.name.trim(),
      handle: typeof parsed.handle === "string" ? parsed.handle.trim() : "",
    };
  } catch {
    return null;
  }
}

export function saveStoredVoter(voter) {
  try {
    localStorage.setItem(VOTER_KEY, JSON.stringify(voter));
  } catch {
    // ignore storage errors
  }
}

export function loadStoredVotes() {
  try {
    return JSON.parse(localStorage.getItem(VOTES_KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveStoredVotes(votes) {
  try {
    localStorage.setItem(VOTES_KEY, JSON.stringify(votes));
  } catch {
    // ignore storage errors
  }
}

/**
 * Отправляет голос в Google Sheets (через Apps Script Web App).
 * Если VOTES_ENDPOINT не задан — работает локальный демо-режим.
 */
export async function submitVote({ voter, nomination, nominee }) {
  const payload = {
    voterName: voter.name,
    voterHandle: voter.handle || "",
    nominationId: nomination.id,
    nominationNumber: nomination.number,
    nominationTitle: nomination.title,
    nomineeId: nominee.id,
    nomineeName: nominee.name,
    deviceId: getDeviceId(),
    timestamp: new Date().toISOString(),
  };

  if (!isLiveVotingEnabled()) {
    return { ok: true, mode: "demo", payload };
  }

  // Используем text/plain, чтобы браузер не блокировал запрос CORS preflight (OPTIONS)
  // на Google Apps Script Web App.
  const response = await fetch(VOTES_ENDPOINT.trim(), {
    method: "POST",
    redirect: "follow",
    headers: {
      "Content-Type": "text/plain;charset=utf-8",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const rawText = await response.text();
  let data = null;
  try {
    data = JSON.parse(rawText);
  } catch {
    // Google вернул HTML вместо JSON — значит скрипт не опубликован для "Все" (Anyone),
    // либо в самом Apps Script произошла ошибка.
    const err = new Error(
      "Google Таблица не подтвердила запись. Проверь доступ веб-приложения («Все» / Anyone)."
    );
    err.code = "INVALID_RESPONSE";
    throw err;
  }

  if (!data || data.ok !== true) {
    const err = new Error(data?.error || "Не удалось сохранить голос");
    err.code = data?.code;
    throw err;
  }

  return { ok: true, mode: "live", data };
}
