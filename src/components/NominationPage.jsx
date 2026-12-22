import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Edit3,
  Loader2,
  Shield,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { formatIndex } from "../data.js";
import EmberCanvas from "./EmberCanvas.jsx";
import { CornerRivets, SwordDivider } from "./Ornaments.jsx";

function NominationPage({
  nomination,
  allNominations,
  nominees,
  votedFor,
  voter,
  submittingId,
  isLive,
  onVote,
  onOpenVoterModal,
  onBack,
  onSelectNomination,
  onOpenNominee,
}) {
  const currentIdx = allNominations.findIndex((n) => n.id === nomination.id);
  const prevNom =
    allNominations[
      (currentIdx - 1 + allNominations.length) % allNominations.length
    ];
  const nextNom = allNominations[(currentIdx + 1) % allNominations.length];
  const totalCount = formatIndex(allNominations.length);
  const Icon = nomination.icon;
  const votedPerson = votedFor
    ? nominees.find((p) => p.id === votedFor)
    : null;

  return (
    <div className="nomination-page">
      {/* Dedicated Cinematic Banner */}
      <section className="nompage-hero">
        <div className="nompage-bg" aria-hidden="true">
          <img src="/images/hero-knight.jpg" alt="" />
        </div>
        <div className="nompage-vignette" aria-hidden="true" />
        <EmberCanvas count={22} className="nompage-embers" />

        <div className="nompage-hero-inner">
          <button className="nompage-back" onClick={onBack}>
            <ArrowLeft size={15} />
            Ко всем номинациям
          </button>

          <div className="nompage-crest">
            <span className="nompage-roman">{nomination.roman}</span>
            <span className="nompage-sep" />
            <Icon size={24} strokeWidth={1.35} className="nompage-icon" />
            <span className="nompage-sep" />
            <span className="nompage-count">
              {nomination.number} / {totalCount}
            </span>
          </div>

          <h1 className="nompage-title">{nomination.title}</h1>
          <p className="nompage-subtitle">{nomination.subtitle}</p>
          <p className="nompage-description">{nomination.description}</p>

          <SwordDivider className="nompage-divider" />

          <div className="nompage-meta-bar">
            <div className="nompage-stat">
              <small>УЧАСТНИКОВ</small>
              <b>{nominees.length}</b>
            </div>
            <div className="nompage-stat-line" />
            <div className="nompage-stat">
              <small>ГОЛОСУЕТ</small>
              <b>
                {voter ? (
                  <>
                    <UserCheck size={14} /> {voter.name}
                  </>
                ) : (
                  <button
                    type="button"
                    className="stat-link-btn"
                    onClick={onOpenVoterModal}
                  >
                    Указать имя
                  </button>
                )}
              </b>
            </div>
            <div className="nompage-stat-line" />
            <div className="nompage-stat">
              <small>СТАТУС ГОЛОСА</small>
              <b className={votedPerson ? "stat-voted" : ""}>
                {votedPerson ? (
                  <>
                    <Check size={14} /> {votedPerson.name}
                  </>
                ) : (
                  "Ожидается выбор"
                )}
              </b>
            </div>
          </div>
        </div>
      </section>

      {/* Large Armor Nominee Cards Grid */}
      <section className="nompage-grid-section">
        {/* Voter Plaque reminder on nomination page */}
        <div
          className={`voter-plaque nompage-voter-plaque ${
            voter ? "plaque-verified" : ""
          }`}
        >
          <CornerRivets />
          <div className="voter-plaque-left">
            <div className="voter-plaque-icon">
              <UserCheck size={19} strokeWidth={1.5} />
            </div>
            <div>
              <small>
                {voter ? "ВАШ ПРОФИЛЬ ГОЛОСУЮЩЕГО" : "НЕОБХОДИМО ПРЕДСТАВИТЬСЯ"}
              </small>
              <strong>
                {voter ? (
                  <>
                    {voter.name}
                    {voter.handle ? <span> {voter.handle}</span> : null}
                  </>
                ) : (
                  "Впиши имя, чтобы твой голос учли в этой номинации"
                )}
              </strong>
            </div>
          </div>
          <button
            type="button"
            className="voter-plaque-btn"
            onClick={onOpenVoterModal}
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

        <div className="nompage-section-head">
          <div>
            <span className="section-kicker">CHOOSE YOUR CHAMPION</span>
            <h2>Претенденты номинации</h2>
          </div>
          <p>
            Нажми на портрет, чтобы открыть досье участника,
            <br />
            или нажми «Отдать голос» прямо на карточке.
          </p>
        </div>

        <div className="vote-card-grid">
          {nominees.map((person, index) => {
            const isSelected = votedFor === person.id;
            const isLocked = Boolean(votedFor) && !isSelected;
            const isSendingThis = submittingId === person.id;
            const isBusy = Boolean(submittingId);

            return (
              <article
                className={`vote-card ${isSelected ? "is-chosen" : ""} ${
                  isLocked ? "is-locked" : ""
                }`}
                key={person.id}
                style={{ "--stagger": `${(index % 4) * 70}ms` }}
              >
                <CornerRivets />
                <div className="steel-sheen" aria-hidden="true" />

                <button
                  type="button"
                  className="vote-card-media"
                  onClick={() => onOpenNominee(person)}
                  aria-label={`Открыть профиль ${person.name}`}
                >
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
                      className={`portrait-placeholder placeholder-${index % 4}`}
                    >
                      <Shield size={42} strokeWidth={1.25} />
                      <span>ФОТО СКОРО</span>
                    </div>
                  )}
                  <span className="card-number">{formatIndex(index + 1)}</span>
                  {isSelected && (
                    <span className="chosen-seal">
                      <Sparkles size={12} /> ВАШ ВЫБОР
                    </span>
                  )}
                  <span className="card-open">
                    <ArrowUpRight size={16} />
                  </span>
                </button>

                <div className="vote-card-body">
                  <div className="vote-card-identity">
                    <h3>{person.name}</h3>
                    <small>
                      {person.image ? "НОМИНАНТ 2026" : "ОЖИДАЕТСЯ ФОТО"}
                    </small>
                  </div>

                  <div className="vote-card-actions">
                    <button
                      type="button"
                      className={`forged-vote-btn ${
                        isSelected ? "btn-chosen" : ""
                      }`}
                      onClick={() => onVote(person)}
                      disabled={Boolean(votedFor) || isBusy}
                    >
                      {isSendingThis ? (
                        <>
                          <Loader2 size={15} className="spin-icon" /> Отправка...
                        </>
                      ) : isSelected ? (
                        <>
                          <Check size={15} /> Голос отдан
                        </>
                      ) : votedFor ? (
                        "Голос учтён"
                      ) : (
                        <>
                          Отдать голос <ArrowUpRight size={14} />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="profile-link-btn"
                      onClick={() => onOpenNominee(person)}
                    >
                      Досье
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="nompage-disclaimer">
          {isLive
            ? "Онлайн-голосование активно: каждый голос записывается в таблицу организаторов с указанием имени."
            : "Сейчас включён локальный демо-режим. Подключи Google Таблицу по инструкции SETUP_VOTING.md, чтобы собирать голоса от всех участников."}
        </p>

        <SwordDivider className="nompage-bottom-divider" />

        {/* Prev / Next Nomination Navigation */}
        <nav className="nompage-pager" aria-label="Навигация по номинациям">
          <button
            type="button"
            className="pager-card pager-prev"
            onClick={() => onSelectNomination(prevNom)}
          >
            <CornerRivets />
            <span className="pager-dir">
              <ArrowLeft size={14} /> ПРЕДЫДУЩАЯ
            </span>
            <strong>{prevNom.title}</strong>
            <small>
              {prevNom.roman} · {prevNom.number} / {totalCount}
            </small>
          </button>

          <button type="button" className="pager-center" onClick={onBack}>
            Все номинации
          </button>

          <button
            type="button"
            className="pager-card pager-next"
            onClick={() => onSelectNomination(nextNom)}
          >
            <CornerRivets />
            <span className="pager-dir">
              СЛЕДУЮЩАЯ <ArrowRight size={14} />
            </span>
            <strong>{nextNom.title}</strong>
            <small>
              {nextNom.roman} · {nextNom.number} / {totalCount}
            </small>
          </button>
        </nav>
      </section>
    </div>
  );
}

export default NominationPage;
