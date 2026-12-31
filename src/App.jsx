import { useEffect, useMemo, useState } from "react";
import { activeTeam, followTeam, followedTeams, loadHome, setActiveTeam, unfollowTeam } from "./api.js";
import { clubSide } from "./teams.js";
import { previousResults, upcomingMatches } from "./grouping.js";
import {
  CompetitionsView,
  FixtureView,
  Hint,
  MatchCard,
  NextMatch,
  SquadView,
  TablesView,
  UpcomingCard,
} from "./components.jsx";
import { Avatar } from "./components.jsx";

const SECTIONS = [
  { id: "inicio", label: "Inicio" },
  { id: "proximos", label: "Próximos partidos" },
  { id: "fixture", label: "Fixture" },
  { id: "resultados", label: "Resultados anteriores" },
  { id: "competencias", label: "Estado de competencias" },
  { id: "tablas", label: "Tablas y avance" },
  { id: "plantel", label: "Plantel" },
];

export default function App() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [section, setSection] = useState("inicio");
  const [selectedChampionship, setSelectedChampionship] = useState(null);
  const [selectedTable, setSelectedTable] = useState(null);
  const [team, setTeam] = useState(activeTeam());

  async function refresh(nextTeam = team) {
    setLoading(true);
    try {
      const nextData = await loadHome(nextTeam);
      setData(nextData);
      setTeam(nextTeam);
      setError(null);
    } catch (err) {
      setError(err.message || "No se pudo cargar el fixture.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  const championships = data?.championships || [];
  const results = useMemo(() => previousResults(championships), [championships]);
  const upcoming = useMemo(() => upcomingMatches(championships, data?.upcoming), [championships, data?.upcoming]);
  const club = (data?.teams || []).find((item) => item.external_key === team);
  const clubLogo = club?.logo_url || clubLogoUrl(data?.next, results);
  const followed = followedTeams();

  return (
    <>
      <header className="app-bar">
        <div className="app-bar__brand">
          <Avatar logoUrl={clubLogo} mark={(club?.short_name || club?.name || "EQ").slice(0, 2).toUpperCase()} className="avatar avatar--lg" />
          <div>
            <h1>{club?.name || team}</h1>
            <p>{data?.season?.name || (loading ? "Cargando temporada…" : "Temporada")}</p>
            <TeamPicker
              teams={data?.teams || []}
              followed={followed}
              active={team}
              onActivate={(key) => {
                setActiveTeam(key);
                refresh(key);
              }}
              onFollow={(key) => {
                followTeam(key);
                setActiveTeam(key);
                refresh(key);
              }}
              onUnfollow={(key) => {
                unfollowTeam(key);
                refresh(activeTeam());
              }}
            />
          </div>
        </div>
        <button className="filled-button" type="button" onClick={() => refresh()} disabled={loading}>
          Actualizar
        </button>
      </header>

      <div className="shell">
        <nav className="nav-rail" aria-label="Secciones">
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              className={`nav-item${section === item.id ? " is-selected" : ""}`}
              type="button"
              onClick={() => setSection(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <main className="content">
          {error ? <p className="status">{error}</p> : null}
          {loading && !data ? (
            <div className="loading">
              <div className="spinner"></div>
              <span>Cargando fixture…</span>
            </div>
          ) : null}
          {error && !data ? <p className="error-banner">{error}</p> : null}
          {data ? (
            <SectionBody
              section={section}
              data={data}
              upcoming={upcoming}
              results={results}
              selectedChampionship={selectedChampionship}
              selectedTable={selectedTable}
              onSelectChampionship={setSelectedChampionship}
              onSelectTable={setSelectedTable}
            />
          ) : null}
        </main>
      </div>
    </>
  );
}

function SectionBody({
  section,
  data,
  upcoming,
  results,
  selectedChampionship,
  selectedTable,
  onSelectChampionship,
  onSelectTable,
}) {
  if (section === "proximos") {
    return (
      <section className="section">
        <h2>Próximos partidos</h2>
        {upcoming.length ? upcoming.map((match) => <UpcomingCard key={match.external_key} match={match} />) : <Hint>Todavía no hay próximos partidos publicados.</Hint>}
      </section>
    );
  }
  if (section === "fixture") {
    return (
      <section className="section">
        <h2>Fixture</h2>
        <FixtureView championships={data.championships || []} selectedChampionship={selectedChampionship} onSelect={onSelectChampionship} />
      </section>
    );
  }
  if (section === "resultados") {
    return (
      <section className="section">
        <h2>Resultados anteriores</h2>
        {results.length ? results.map((match) => <MatchCard key={match.external_key} match={match} />) : <Hint>Aún no hay partidos jugados en esta temporada.</Hint>}
      </section>
    );
  }
  if (section === "competencias") {
    return (
      <section className="section">
        <h2>Estado de competencias</h2>
        <CompetitionsView championships={data.championships || []} stats={data.stats} />
      </section>
    );
  }
  if (section === "tablas") {
    return (
      <section className="section">
        <h2>Tablas de posiciones o avance</h2>
        <TablesView championships={data.championships || []} selectedTable={selectedTable} onSelect={onSelectTable} />
      </section>
    );
  }
  if (section === "plantel") {
    return (
      <section className="section">
        <h2>Plantel</h2>
        <SquadView squad={data.squad} seasonName={data.season?.name} />
      </section>
    );
  }
  return (
    <section className="section">
      <h2>Próximo partido</h2>
      <NextMatch payload={data.next} />
    </section>
  );
}

function clubLogoUrl(nextPayload, results) {
  const match = nextPayload?.match || results[0];
  return clubSide(match)?.logo_url || null;
}

function TeamPicker({ teams, followed, active, onActivate, onFollow, onUnfollow }) {
  const followedSet = new Set(followed);
  return (
    <div className="team-picker">
      {followed.map((key) => {
        const item = teams.find((team) => team.external_key === key);
        return (
          <button
            key={key}
            className={`filter-chip${active === key ? " is-selected" : ""}`}
            type="button"
            onClick={() => onActivate(key)}
          >
            {item?.short_name || item?.name || key}
          </button>
        );
      })}
      <select
        className="team-select"
        defaultValue=""
        onChange={(event) => {
          const key = event.target.value;
          if (key) onFollow(key);
          event.target.value = "";
        }}
      >
        <option value="">Seguir otro equipo</option>
        {teams
          .filter((item) => !followedSet.has(item.external_key))
          .map((item) => (
            <option key={item.external_key} value={item.external_key}>
              {item.name}
            </option>
          ))}
      </select>
      {followed.length > 1 ? (
        <button className="filter-chip" type="button" onClick={() => onUnfollow(active)}>
          Dejar de seguir
        </button>
      ) : null}
    </div>
  );
}
