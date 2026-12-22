import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  Check,
  Edit3,
  Menu,
  Shield,
  UserCheck,
  X,
} from "lucide-react";
import { formatIndex, nominations, nominees } from "./data.js";
import {
  isLiveVotingEnabled,
  loadStoredVoter,
  loadStoredVotes,
  saveStoredVoter,
  saveStoredVotes,
  submitVote,
} from "./services/votes.js";
import Preloader from "./components/Preloader.jsx";
import EmberCanvas from "./components/EmberCanvas.jsx";
import NominationPage from "./components/NominationPage.jsx";
import VoterModal from "./components/VoterModal.jsx";
import AudioPlayer from "./components/AudioPlayer.jsx";
import {
  CornerRivets,
  CrossedSwords,
  SwordDivider,
} from "./components/Ornaments.jsx";
import "./styles.css";

function getNominationIdFromHash() {
  const match = window.location.hash.match(/^#nomination\/([^/]+)$/);
  return match ? match[1] : null;
}

function App() {
  const [loading, setLoading] = useState(true);
  const [siteReady, setSiteReady] = useState(false);
  const [activeNominationId, setActiveNominationId] = useState(() => {
    const id = getNominationIdFromHash();
    return nominations.some((n) => n.id === id) ? id : null;
  });
  const [activeNominee, setActiveNominee] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [pageTransition, setPageTransition] = useState(false);

  const [voter, setVoter] = useState(() => loadStoredVoter());
  const [voterModalOpen, setVoterModalOpen] = useState(false);
  const [pendingVote, setPendingVote] = useState(null);
  const [submittingId, setSubmittingId] = useState(null);

  const [votes, setVotes] = useState(() => loadStoredVotes());
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(0);
  const heroBgRef = useRef(null);

  const liveMode = isLiveVotingEnabled();
  const totalNominations = formatIndex(nominations.length);
  const candidateList = useMemo(() => nominees, []);
  const activeNomination = useMemo(
    () => nominations.find((n) => n.id === activeNominationId) || null,
    [activeNominationId]
  );

  const votedFor = activeNomination ? votes[activeNomination.id] : null;
  const votesCount = Object.keys(votes).length;

  function showToast(message, type = "success") {
    window.clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }

  const handlePreloaderFinish = useCallback(() => {
    setLoading(false);
    requestAnimationFrame(() => setSiteReady(true));
  }, []);

  // Hash navigation support (back/forward buttons)
  useEffect(() => {
    function onHashChange() {
      const id = getNominationIdFromHash();
      if (id && nominations.some((n) => n.id === id)) {
        setActiveNominationId(id);
        setActiveNominee(null);
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        setActiveNominationId(null);
      }
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Top scroll progress bar + subtle hero parallax
  useEffect(() => {
    let rafId = 0;
    function updateScroll() {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, window.scrollY / docHeight) : 0;
      setScrollProgress(pct);

      if (heroBgRef.current && !activeNominationId) {
        const offset = Math.min(window.scrollY * 0.22, 180);
        heroBgRef.current.style.transform = `translate3d(0, ${offset}px, 0)`;
      }
      rafId = 0;
    }

    function onScroll() {
      if (!rafId) rafId = requestAnimationFrame(updateScroll);
    }

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [activeNominationId]);

  // Heavy dignified scroll-reveal observer
  useEffect(() => {
    if (!siteReady) return;
    const targets = document.querySelectorAll("[data-reveal]");
    if (!targets.length) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      targets.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [siteReady, activeNominationId]);

  // Lock scroll when nominee profile modal is open
  useEffect(() => {
    if (!activeNominee) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e) {
      if (e.key === "Escape") setActiveNominee(null);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeNominee]);

  function transitionTo(fn) {
    setPageTransition(true);
    window.setTimeout(() => {
      fn();
      window.scrollTo({ top: 0, behavior: "instant" });
      window.setTimeout(() => setPageTransition(false), 60);
    }, 240);
  }

  function openNomination(item) {
    setMobileMenu(false);
    setActiveNominee(null);
    transitionTo(() => {
      setActiveNominationId(item.id);
      window.history.pushState(null, "", `#nomination/${item.id}`);
    });
  }

  function backToHome(sectionHash = "#nominations") {
    setMobileMenu(false);
    setActiveNominee(null);
    transitionTo(() => {
      setActiveNominationId(null);
      window.history.pushState(null, "", sectionHash);
      window.setTimeout(() => {
        const id = sectionHash.replace("#", "");
        const el = document.getElementById(id);
        if (el && id !== "home") {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 120);
    });
  }

  async function executeVote(currentVoter, targetNomination, targetNominee) {
    if (votes[targetNomination.id]) {
      showToast("Ты уже голосовал(а) в этой номинации", "error");
      return;
    }

    setSubmittingId(targetNominee.id);
    try {
      const result = await submitVote({
        voter: currentVoter,
        nomination: targetNomination,
        nominee: targetNominee,
      });

      const next = { ...votes, [targetNomination.id]: targetNominee.id };
      setVotes(next);
      saveStoredVotes(next);

      if (result.mode === "live") {
        showToast(
          `Голос за ${targetNominee.name} записан в таблицу (${currentVoter.name})`
        );
      } else {
        showToast(
          `Голос за ${targetNominee.name} сохранён (демо-режим · ${currentVoter.name})`
        );
      }
    } catch (err) {
      if (err && err.code === "DUPLICATE_VOTE") {
        showToast(
          "В таблице уже есть голос от тебя в этой номинации",
          "error"
        );
      } else if (err && err.code === "INVALID_RESPONSE") {
        showToast(err.message, "error");
      } else {
        showToast(
          "Не удалось отправить голос. Проверь интернет и настройки таблицы.",
          "error"
        );
      }
    } finally {
      setSubmittingId(null);
    }
  }

  function requestVote(nominee) {
    if (!activeNomination) return;
    if (!voter) {
      setPendingVote({ nomination: activeNomination, nominee });
      setVoterModalOpen(true);
      return;
    }
    executeVote(voter, activeNomination, nominee);
  }

  function openVoterModal() {
    setPendingVote(null);
    setVoterModalOpen(true);
  }

  function handleVoterConfirm(nextVoter) {
    setVoter(nextVoter);
    saveStoredVoter(nextVoter);
    setVoterModalOpen(false);

    if (pendingVote) {
      const { nomination, nominee } = pendingVote;
      setPendingVote(null);
      executeVote(nextVoter, nomination, nominee);
    } else {
      showToast(`Добро пожаловать, ${nextVoter.name}!`);
    }
  }

  function handleNavClick(e, sectionId) {
    setMobileMenu(false);
    if (activeNominationId) {
      e.preventDefault();
      backToHome(`#${sectionId}`);
    }
  }

  return (
    <div
      className={`site-shell ${siteReady ? "site-ready" : "site-loading"} ${
        pageTransition ? "is-transitioning" : ""
      }`}
    >
      {loading && <Preloader onFinish={handlePreloaderFinish} />}

      {/* Molten bronze scroll progress line */}
      <div className="scroll-progress-track" aria-hidden="true">
        <div
          className="scroll-progress-bar"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Curtain overlay for smooth page transitions */}
      <div className="page-curtain" aria-hidden="true" />

      <header className={`topbar ${activeNomination ? "topbar-solid" : ""}`}>
        <a
          className="brand"
          href="#home"
          onClick={(e) => handleNavClick(e, "home")}
          aria-label="SLAY Awards home"
        >
          <Shield size={18} strokeWidth={1.6} className="brand-crest" />
          SLAY<span>®</span>
        </a>
        <button
          className="menu-toggle"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Открыть меню"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
        <nav className={mobileMenu ? "nav nav-open" : "nav"}>
          <a href="#about" onClick={(e) => handleNavClick(e, "about")}>
            О премии
          </a>
          <a href="#nominees" onClick={(e) => handleNavClick(e, "nominees")}>
            Номинанты
          </a>
          <a
            href="#nominations"
            onClick={(e) => handleNavClick(e, "nominations")}
          >
            Номинации
          </a>
          <a href="#how" onClick={(e) => handleNavClick(e, "how")}>
            Голосование
          </a>
          <a href="#faq" onClick={(e) => handleNavClick(e, "faq")}>
            FAQ
          </a>
        </nav>
        <button
          type="button"
          className="nav-cta"
          onClick={openVoterModal}
        >
          {voter ? (
            <>
              <UserCheck size={14} />
              <span className="nav-cta-name">{voter.name}</span>
              <span className="nav-cta-count">
                {votesCount}/{nominations.length}
              </span>
            </>
          ) : (
            <>
              Представиться <ArrowUpRight size={15} />
            </>
          )}
        </button>
      </header>

      <main className="main-stage">
        {activeNomination ? (
          <NominationPage
            nomination={activeNomination}
            allNominations={nominations}
            nominees={candidateList}
            votedFor={votedFor}
            voter={voter}
            submittingId={submittingId}
            isLive={liveMode}
            onVote={requestVote}
            onOpenVoterModal={openVoterModal}
            onBack={() => backToHome("#nominations")}
            onSelectNomination={openNomination}
            onOpenNominee={(person) => setActiveNominee(person)}
          />
        ) : (
          <>
            {/* HERO — Knight aura farming clearly visible behind SLAY */}
            <section className="hero" id="home">
              <div className="hero-bg" ref={heroBgRef} aria-hidden="true">
                <img src="/images/hero-knight.jpg" alt="" />
              </div>
              <div className="hero-vignette" aria-hidden="true" />
              <div className="hero-halo" aria-hidden="true" />
              <EmberCanvas count={38} className="hero-embers" />

              <div className="hero-copy">
                <div className="eyebrow">
                  <span /> THE AWARD OF THE YEAR <span />
                </div>
                <div className="hero-logo">SLAY</div>
                <div className="hero-awards">AWARDS</div>
                <div className="hero-year">2026</div>
                <div className="hero-rule">
                  <i />
                </div>
                <p className="hero-tagline">ГЛАВНАЯ ПРЕМИЯ. ГЛАВНЫЕ ЛЮДИ.</p>
                <div className="hero-actions">
                  <a href="#nominations" className="hero-button">
                    Открыть номинации <ArrowUpRight size={16} />
                  </a>
                  <button
                    type="button"
                    className="hero-ghost-btn"
                    onClick={openVoterModal}
                  >
                    {voter
                      ? `Голосую как: ${voter.name}`
                      : "Указать имя для голосования"}
                  </button>
                </div>
              </div>

              <div className="hero-foot hero-foot-left">
                <span className="vertical-line" />
                SLAY AWARDS 2026
                <br />
                ТВОЙ ГОЛОС РЕШАЕТ
              </div>
              <a className="scroll-cue" href="#nominees">
                ЛИСТАЙ ВНИЗ <ArrowDown size={15} />
              </a>
              <div className="hero-index">
                01 <span>/</span> 04
              </div>
            </section>

            {/* NOMINEES */}
            <section className="section nominees-section" id="nominees">
              <div className="section-heading" data-reveal="true">
                <div>
                  <span className="section-kicker">THE KNIGHTS &amp; ICONS</span>
                  <h2>Номинанты</h2>
                </div>
                <p>
                  Лица. Характеры. Истории.
                  <br />
                  {candidateList.length} участников премии.
                </p>
              </div>

              <div className="nominee-grid">
                {candidateList.map((person, index) => (
                  <button
                    className="nominee-card"
                    key={person.id}
                    data-reveal="true"
                    style={{ "--stagger": `${(index % 4) * 75}ms` }}
                    onClick={() => setActiveNominee(person)}
                  >
                    <CornerRivets />
                    <div className="nominee-image">
                      <div className="steel-sheen" aria-hidden="true" />
                      {person.image ? (
                        <img
                          src={person.image}
                          alt={person.name}
                          style={{
                            "--img-scale": person.imageScale || 1,
                            objectPosition: person.imagePosition,
                          }}
                        />
                      ) : (
                        <div
                          className={`portrait-placeholder placeholder-${
                            index % 4
                          }`}
                        >
                          <Shield size={36} strokeWidth={1.3} />
                          <span>ФОТО СКОРО</span>
                        </div>
                      )}
                      <span className="card-number">
                        {formatIndex(index + 1)}
                      </span>
                      <span className="card-open">
                        <ArrowUpRight size={16} />
                      </span>
                    </div>
                    <div className="nominee-meta">
                      <span>{person.name}</span>
                      <small>
                        {person.image ? "НОМИНАНТ" : "ОЖИДАЕТСЯ ФОТО"}
                      </small>
                    </div>
                  </button>
                ))}
              </div>

              <div className="section-bottom-note" data-reveal="true">
                <span /> {candidateList.length} НОМИНАНТОВ · SLAY AWARDS 2026
              </div>
            </section>

            <div className="divider-band">
              <SwordDivider />
            </div>

            {/* NOMINATIONS — Forged medieval plaques opening dedicated pages */}
            <section className="section nominations-section" id="nominations">
              <div className="section-heading" data-reveal="true">
                <div>
                  <span className="section-kicker">CHOOSE YOUR CATEGORY</span>
                  <h2>Номинации</h2>
                </div>
                <p>
                  Десять категорий. Отдельный зал для каждой.
                  <br />
                  Выбери номинацию, чтобы перейти к голосованию.
                </p>
              </div>

              {/* Forged Voter Identity Plaque */}
              <div
                className={`voter-plaque ${voter ? "plaque-verified" : ""}`}
                data-reveal="true"
              >
                <CornerRivets />
                <div className="voter-plaque-left">
                  <div className="voter-plaque-icon">
                    <UserCheck size={20} strokeWidth={1.5} />
                  </div>
                  <div>
                    <small>
                      {voter ? "АКТИВНЫЙ ГОЛОСУЮЩИЙ" : "ПРАВИЛА ГОЛОСОВАНИЯ"}
                    </small>
                    <strong>
                      {voter ? (
                        <>
                          {voter.name}
                          {voter.handle ? <span> {voter.handle}</span> : null}
                        </>
                      ) : (
                        "Чтобы голосовать, представьтесь — укажите своё имя"
                      )}
                    </strong>
                    <p>
                      {voter
                        ? `Отдано голосов: ${votesCount} из ${nominations.length} · ${
                            liveMode
                              ? "онлайн-запись в таблицу активна"
                              : "демо-режим (таблица ещё не подключена)"
                          }`
                        : "Так мы точно поймём, кто и за кого проголосовал — один честный голос в каждой номинации."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="voter-plaque-btn"
                  onClick={openVoterModal}
                >
                  {voter ? (
                    <>
                      <Edit3 size={13} /> Изменить
                    </>
                  ) : (
                    <>
                      Указать имя <ArrowUpRight size={14} />
                    </>
                  )}
                </button>
              </div>

              <div className="category-grid">
                {nominations.map((item, index) => {
                  const Icon = item.icon;
                  const alreadyVoted = Boolean(votes[item.id]);
                  return (
                    <button
                      className={`category-card ${
                        alreadyVoted ? "category-voted" : ""
                      }`}
                      key={item.id}
                      data-reveal="true"
                      style={{ "--stagger": `${(index % 5) * 65}ms` }}
                      onClick={() => openNomination(item)}
                    >
                      <CornerRivets />
                      <div className="steel-sheen" aria-hidden="true" />
                      <span className="category-top-row">
                        <span className="category-number">
                          {item.number} / {totalNominations}
                        </span>
                        <span className="category-roman">{item.roman}</span>
                      </span>

                      <span className="category-medallion">
                        <Icon className="category-icon" strokeWidth={1.35} />
                      </span>

                      <span className="category-title">{item.title}</span>
                      <span className="category-sub">{item.subtitle}</span>

                      <span className="category-footer">
                        {alreadyVoted ? (
                          <span className="category-voted-tag">
                            <Check size={12} /> ГОЛОС ОТДАН
                          </span>
                        ) : (
                          <span className="category-open-label">
                            ОТКРЫТЬ ЗАЛ
                          </span>
                        )}
                        <span className="category-arrow">
                          <ArrowUpRight size={15} />
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* HOW IT WORKS */}
            <section className="how-section" id="how">
              <CrossedSwords className="how-swords-bg" />
              <div className="how-content" data-reveal="true">
                <span className="section-kicker">YOUR VOICE MATTERS</span>
                <h2>
                  Твой голос.
                  <br />
                  <em>Твоя история.</em>
                </h2>
                <p>
                  Впиши своё имя один раз, зайди в каждую номинацию и оставь
                  свой голос за того, кто действительно достоин победы.
                </p>
                <a href="#nominations" className="outline-button">
                  Перейти к номинациям <ArrowUpRight size={16} />
                </a>
              </div>
              <div className="how-steps" data-reveal="true">
                <div>
                  <span>I</span>
                  <b>Представься</b>
                  <small>Укажи своё имя (и ник по желанию) перед голосованием.</small>
                </div>
                <div>
                  <span>II</span>
                  <b>Выбери номинацию</b>
                  <small>Откроется отдельная страница с описанием и карточками.</small>
                </div>
                <div>
                  <span>III</span>
                  <b>Отдай свой голос</b>
                  <small>Выбери чемпиона — голос сразу запишется организаторам.</small>
                </div>
              </div>
            </section>

            {/* ABOUT */}
            <section className="about-section" id="about">
              <div data-reveal="true">
                <SwordDivider className="about-divider" />
                <span className="section-kicker">BE PART OF THE LEGEND</span>
                <h2>
                  Признание
                  <br />
                  <em>начинается с тебя.</em>
                </h2>
                <p>
                  SLAY AWARDS 2026 — премия, в которой главными становятся люди,
                  их характер, аура и моменты, которые запомнятся всем.
                </p>
                <div className="about-signature">
                  SLAY <span>AWARDS 2026</span>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="footer" id="faq">
        <a
          className="brand"
          href="#home"
          onClick={(e) => handleNavClick(e, "home")}
        >
          <Shield size={16} strokeWidth={1.6} className="brand-crest" />
          SLAY<span>®</span>
        </a>
        <span>© 2026 SLAY AWARDS</span>
        <a href="mailto:hello@slayawards.example">
          Связаться с организаторами <ArrowUpRight size={14} />
        </a>
      </footer>

      {/* Voter Identity Modal */}
      {voterModalOpen && (
        <VoterModal
          initialVoter={voter}
          pendingVote={pendingVote}
          isLive={liveMode}
          onConfirm={handleVoterConfirm}
          onClose={() => {
            setVoterModalOpen(false);
            setPendingVote(null);
          }}
        />
      )}

      {/* Nominee Dossier Modal */}
      {activeNominee && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setActiveNominee(null);
          }}
        >
          <div className="detail-modal">
            <CornerRivets />
            <button
              className="modal-close"
              onClick={() => setActiveNominee(null)}
              aria-label="Закрыть"
            >
              <X />
            </button>
            <div className="profile-layout">
              <div className="profile-photo">
                {activeNominee.image ? (
                  <img
                    src={activeNominee.image}
                    alt={activeNominee.name}
                    style={{
                      "--img-scale": activeNominee.imageScale || 1,
                      objectPosition: activeNominee.imagePosition,
                    }}
                  />
                ) : (
                  <div className="portrait-placeholder">
                    <Shield size={48} strokeWidth={1.2} />
                    <span>ФОТО СКОРО</span>
                  </div>
                )}
              </div>
              <div className="profile-copy">
                <span className="section-kicker">
                  SLAY AWARDS 2026 / DOSSIER
                </span>
                <h2>{activeNominee.name}</h2>
                <p>{activeNominee.about}</p>
                <span className="profile-note">ДОСЬЕ НОМИНАНТА</span>
                <button
                  className="outline-button"
                  onClick={() => setActiveNominee(null)}
                >
                  <ArrowLeft size={15} />{" "}
                  {activeNomination ? "Назад к номинации" : "Закрыть"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`toast ${toast.type === "error" ? "toast-error" : ""}`}>
          {toast.type === "error" ? (
            <AlertCircle size={16} />
          ) : (
            <Check size={16} />
          )}
          {toast.message}
        </div>
      )}

      <AudioPlayer />
    </div>
  );
}

export default App;
