export function apiBase() {
  return (import.meta.env.VITE_FIXTURE_BASE_URL || "https://fixture.kope.cl").replace(/\/$/, "");
}

export function absoluteUrl(path) {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${apiBase()}/${path.replace(/^\//, "")}`;
}

async function getJson(path) {
  let response;
  try {
    response = await fetch(`${apiBase()}${path}`, { headers: { Accept: "application/json" } });
  } catch (_error) {
    throw new Error("No se pudo conectar con la API del fixture.");
  }
  let payload;
  try {
    payload = await response.json();
  } catch (_error) {
    throw new Error("La API devolvió una respuesta inválida.");
  }
  if (!payload || payload.ok !== true) {
    throw new Error(payload?.error || `La API respondió con error ${response.status}.`);
  }
  return payload.data;
}

export async function loadHome() {
  const season = await getJson("/api/seasons/current");
  if (!season) throw new Error("No hay temporada actual.");
  const year = encodeURIComponent(season.year);
  const snapshot = await getJson(`/api/fixture?season=${year}`);
  const next = await getJson("/api/matches/next");
  const last = await getJson("/api/matches/last");
  const upcoming = await getJson("/api/matches/upcoming");
  const stats = await getJson(`/api/stats?season=${year}`);
  return {
    season: snapshot?.season || season,
    championships: snapshot?.championships || [],
    next,
    last,
    upcoming: Array.isArray(upcoming) ? upcoming : [],
    stats,
  };
}
