import { useState } from "react";
import { absoluteUrl } from "./api.js";
import {
  championshipStatusLabel,
  formatDay,
  formatKickoff,
  formatMonth,
  formatTime,
  homeAwayLabel,
  kindLabel,
  matchStatusLabel,
  outcomeLabel,
  scoreText,
  statusChipClass,
  teamLine,
} from "./formatters.js";
import { competitionProgress, groupMatches } from "./grouping.js";
import { teamSide } from "./teams.js";

export function Avatar({ logoUrl, mark, className = "avatar" }) {
  const [failed, setFailed] = useState(false);
  const url = absoluteUrl(logoUrl);
  if (!url || failed) return <div className={className}>{mark}</div>;
  return (
    <div className={className}>
      <img src={url} alt={mark} onError={() => setFailed(true)} />
    </div>
  );
}

export function Hint({ children }) {
  return <p className="hint">{children}</p>;
}

export function FilterChip({ label, selected, onClick }) {
  return (
    <button className={`filter-chip${selected ? " is-selected" : ""}`} type="button" onClick={onClick}>
      {label || "Campeonato"}
    </button>
  );
}

export function UpcomingCard({ match }) {
  const home = teamSide(match, "home");
  const away = teamSide(match, "away");
  const description = [match.championship, match.phase, match.notes].filter(Boolean).join(" · ");
  const score = scoreText(match.score_for, match.score_against);
  const kickoff = [formatKickoff(match.kickoff_at), score].filter(Boolean).join(" · ");
  return (
    <article className="upcoming-card">
      <div className="upcoming-card__sides">
        <span>Local</span>
        <span>Visita</span>
      </div>
      <div className="upcoming-card__match">
        <div className="upcoming-card__logo">
          <Avatar logoUrl={home.logoUrl} mark={home.mark} className="avatar avatar--lg" />
        </div>
        <strong>{`${home.name} vs ${away.name}`}</strong>
        <div className="upcoming-card__logo">
          <Avatar logoUrl={away.logoUrl} mark={away.mark} className="avatar avatar--lg" />
        </div>
      </div>
      <div className="upcoming-card__meta">
        {description ? <p>{description}</p> : null}
        <p>{kickoff}</p>
        {match.venue_name ? <p>{match.venue_name}</p> : null}
      </div>
    </article>
  );
}

export function MatchCard({ match }) {
  const home = teamSide(match, "home");
  const away = teamSide(match, "away");
  const score = scoreText(match.score_for, match.score_against);
  const outcome = outcomeLabel(match.outcome);
  return (
    <article className="match-card">
      <div className="date-badge">
        <span>{formatDay(match.kickoff_at)}</span>
        <span>{formatMonth(match.kickoff_at)}</span>
      </div>
      <div className="logos">
        <Avatar logoUrl={home.logoUrl} mark={home.mark} />
        <Avatar logoUrl={away.logoUrl} mark={away.mark} />
      </div>
      <div>
        <div className="match-card__title">
          <strong>{teamLine(match.home_away, match.opponent || "")}</strong>
          {score ? <span className="score">{score}</span> : null}
        </div>
        <div className="match-card__meta">
          {[match.championship, match.phase, homeAwayLabel(match.home_away), formatTime(match.kickoff_at), match.venue_name]
            .filter(Boolean)
            .join(" · ")}
        </div>
        <div className="chips">
          <span className={statusChipClass(match.status)}>{matchStatusLabel(match.status)}</span>
          {outcome ? <span className="chip">{outcome}</span> : null}
        </div>
      </div>
    </article>
  );
}

export function NextMatch({ payload }) {
  const match = payload?.match;
  if (!match) return <Hint>Todavía no hay un próximo partido publicado.</Hint>;
  const venue = payload.venue || {};
  const home = teamSide(match, "home");
  const away = teamSide(match, "away");
  return (
    <article className="hero-card">
      <div className="hero-card__top">
        <span className="hero-card__meta">{[match.championship, match.phase].filter(Boolean).join(" · ")}</span>
        <span className={statusChipClass(match.status)}>{matchStatusLabel(match.status)}</span>
      </div>
      <div className="hero-teams">
        <div className="hero-team">
          <Avatar logoUrl={home.logoUrl} mark={home.mark} className="avatar avatar--xl" />
          <span>{home.name}</span>
        </div>
        <strong>VS</strong>
        <div className="hero-team">
          <Avatar logoUrl={away.logoUrl} mark={away.mark} className="avatar avatar--xl" />
          <span>{away.name}</span>
        </div>
      </div>
      <p className="hero-kickoff">{formatKickoff(match.kickoff_at)}</p>
      <p className="hero-venue">{[homeAwayLabel(match.home_away), venue.name || match.venue_name, venue.city].filter(Boolean).join(" · ")}</p>
    </article>
  );
}

export function FixtureView({ championships, selectedChampionship, onSelect }) {
  if (!championships.length) return <Hint>Todavía no hay campeonatos publicados.</Hint>;
  const visible = selectedChampionship
    ? championships.filter((item) => item.external_key === selectedChampionship)
    : championships;
  const empty = visible.every((item) => !(item.matches || []).length);
  return (
    <>
      <div className="filters">
        <FilterChip label="Todos" selected={!selectedChampionship} onClick={() => onSelect(null)} />
        {championships.map((item) => (
          <FilterChip
            key={item.external_key}
            label={item.short_name || item.name}
            selected={selectedChampionship === item.external_key}
            onClick={() => onSelect(item.external_key)}
          />
        ))}
      </div>
      {visible.map((championship) => (
        <ChampionshipBlock key={championship.external_key} championship={championship} />
      ))}
      {empty ? <Hint>Todavía no hay partidos publicados para este filtro.</Hint> : null}
    </>
  );
}

function ChampionshipBlock({ championship }) {
  const matches = championship.matches || [];
  const meta = [
    kindLabel(championship.kind),
    championshipStatusLabel(championship.status),
    `${matches.length} ${matches.length === 1 ? "partido" : "partidos"}`,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <article className="champ-card">
      <h3>{championship.name || "Campeonato"}</h3>
      <p className="champ-card__meta">{meta}</p>
      {!matches.length ? (
        <Hint>Sin partidos publicados</Hint>
      ) : (
        groupMatches(championship).map(([phaseName, phaseMatches]) => (
          <div key={phaseName || "sin-fase"}>
            {phaseName ? <h4 className="phase-title">{phaseName}</h4> : null}
            {phaseMatches.map((match) => (
              <UpcomingCard
                key={match.external_key || `${match.opponent}-${match.kickoff_at}`}
                match={{ ...match, championship: match.championship || championship.name }}
              />
            ))}
          </div>
        ))
      )}
    </article>
  );
}

export function CompetitionsView({ championships, stats }) {
  if (!championships.length) return <Hint>Todavía no hay competencias publicadas.</Hint>;
  const byKey = new Map((stats?.by_championship || []).map((item) => [item.external_key, item]));
  return championships.map((championship) => {
    const progress = competitionProgress(championship);
    const champStats = byKey.get(championship.external_key);
    const nextMatch = (championship.matches || []).find((match) =>
      ["en_juego", "programado", "por_confirmar", "postergado", "suspendido"].includes(match.status)
    );
    return (
      <article className="champ-card" key={championship.external_key}>
        <div className="champ-card__top">
          <h3>{championship.name || "Campeonato"}</h3>
          <span className="chip">{championshipStatusLabel(championship.status)}</span>
        </div>
        <p className="champ-card__meta">
          {[
            kindLabel(championship.kind),
            `${progress.total} ${progress.total === 1 ? "partido publicado" : "partidos publicados"}`,
            `${progress.played} jugados`,
            `${progress.pending} pendientes`,
          ].join(" · ")}
        </p>
        {champStats ? (
          <p className="champ-card__meta">
            PJ {champStats.played} · PG {champStats.won} · PE {champStats.drawn} · PP {champStats.lost}
          </p>
        ) : (
          <p className="champ-card__meta">Todavía no hay partidos jugados con marcador.</p>
        )}
        {nextMatch ? (
          <p className="champ-card__meta">
            Próximo: {teamLine(nextMatch.home_away, nextMatch.opponent || "")} · {formatKickoff(nextMatch.kickoff_at)}
          </p>
        ) : (
          <p className="champ-card__meta">Sin próximo partido publicado.</p>
        )}
        {progress.phases.length ? (
          <ul className="phase-list">
            {progress.phases.map((phase) => (
              <li key={phase.name}>
                <span>{phase.name}</span>
                <span>
                  {phase.played}/{phase.total || 0} jugados
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <Hint>Todavía no hay fases publicadas.</Hint>
        )}
      </article>
    );
  });
}

export function TablesView({ championships, selectedTable, onSelect }) {
  if (!championships.length) return <Hint>Todavía no hay campeonatos publicados.</Hint>;
  const selected = championships.find((item) => item.external_key === selectedTable) || championships[0];
  const isLeague = selected.kind === "liga";
  const title = isLeague ? "Tabla de posiciones" : "Avance del torneo";
  const notice = isLeague
    ? "La tabla de posiciones todavía no está disponible en la API."
    : "El avance oficial del torneo todavía no está disponible en la API.";
  const progress = competitionProgress(selected);
  return (
    <>
      <div className="filters">
        {championships.map((item) => (
          <FilterChip
            key={item.external_key}
            label={item.short_name || item.name}
            selected={selected.external_key === item.external_key}
            onClick={() => onSelect(item.external_key)}
          />
        ))}
      </div>
      <article className="champ-card">
        <h3>{selected.name || "Campeonato"}</h3>
        <p className="champ-card__meta">{[kindLabel(selected.kind), championshipStatusLabel(selected.status), title].join(" · ")}</p>
        <p className="notice">{notice}</p>
        {isLeague ? <EmptyStandings /> : <CupProgress progress={progress} />}
      </article>
    </>
  );
}

function EmptyStandings() {
  return (
    <table className="standings">
      <thead>
        <tr>
          <th>Pos</th>
          <th>Equipo</th>
          <th>PJ</th>
          <th>PG</th>
          <th>PE</th>
          <th>PP</th>
          <th>GF</th>
          <th>GC</th>
          <th>DG</th>
          <th>Pts</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td colSpan="10">Sin datos de tabla todavía.</td>
        </tr>
      </tbody>
    </table>
  );
}

function CupProgress({ progress }) {
  if (!progress.phases.length && !progress.total) {
    return <Hint>Todavía no hay fases ni partidos publicados para mostrar el avance.</Hint>;
  }
  return (
    <>
      <p className="champ-card__meta">{`Avance con los partidos publicados: ${progress.played} de ${progress.total}.`}</p>
      {progress.phases.length ? (
        progress.phases.map((phase) => {
          const ratio = phase.total ? Math.round((phase.played / phase.total) * 100) : 0;
          return (
            <div className="progress-row" key={phase.name}>
              <div className="progress-row__top">
                <strong>{phase.name}</strong>
                <span>
                  {phase.played}/{phase.total} jugados
                </span>
              </div>
              <div className="progress-bar">
                <span style={{ width: `${ratio}%` }} />
              </div>
            </div>
          );
        })
      ) : (
        <Hint>Este torneo todavía no tiene fases publicadas.</Hint>
      )}
    </>
  );
}
