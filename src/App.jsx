import { useEffect, useMemo, useState } from "react";
import { loadHome } from "./api.js";
import { previousResults, upcomingMatches } from "./grouping.js";
import {
  CompetitionsView,
  FixtureView,
  Hint,
  MatchCard,
  NextMatch,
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
];

export default function App() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [section, setSection] = useState("inicio");
  const [selectedChampionship, setSelectedChampionship] = useState(null);
  const [selectedTable, setSelectedTable] = useState(null);

  async function refresh() {
    setLoading(true);
    try {
      const nextData = await loadHome();
      setData(nextData);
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
  const clubLogo = clubLogoUrl(data?.next, results);

  return (
    <>
      <header className="app-bar">
        <div className="app-bar__brand">
          <Avatar logoUrl={clubLogo} mark="U" className="avatar avatar--lg" />
          <div>
            <h1>Universidad de Chile</h1>
            <p>{data?.season?.name || (loading ? "Cargando temporada…" : "Temporada")}</p>
          </div>
        </div>
        <button className="filled-button" type="button" onClick={refresh} disabled={loading}>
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
  return (
    <section className="section">
      <h2>Próximo partido</h2>
      <NextMatch payload={data.next} />
    </section>
  );
}

function clubLogoUrl(nextPayload, results) {
  const match = nextPayload?.match || results[0];
  if (!match) return null;
  const side = match.home_away === "visita" ? match.away_team : match.home_team;
  return side?.logo_url || null;
}
