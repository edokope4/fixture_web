const DEFAULT_TEAM = "universidad-de-chile";
const FOLLOWED_KEY = "fixture.followed";
const ACTIVE_KEY = "fixture.active";

export function apiBase() {
  return (import.meta.env.VITE_FIXTURE_BASE_URL || "https://fixture.kope.cl").replace(/\/$/, "");
}

export function absoluteUrl(path) {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${apiBase()}/${path.replace(/^\//, "")}`;
}

export function followedTeams() {
  try {
    const stored = JSON.parse(localStorage.getItem(FOLLOWED_KEY) || "[]");
    return Array.isArray(stored) && stored.length ? stored : [DEFAULT_TEAM];
  } catch (_error) {
    return [DEFAULT_TEAM];
  }
}

export function activeTeam() {
  return localStorage.getItem(ACTIVE_KEY) || followedTeams()[0] || DEFAULT_TEAM;
}

export function setActiveTeam(teamKey) {
  const followed = Array.from(new Set([...followedTeams(), teamKey]));
  localStorage.setItem(FOLLOWED_KEY, JSON.stringify(followed));
  localStorage.setItem(ACTIVE_KEY, teamKey);
}

export function followTeam(teamKey) {
  const followed = Array.from(new Set([...followedTeams(), teamKey]));
  localStorage.setItem(FOLLOWED_KEY, JSON.stringify(followed));
}

export function unfollowTeam(teamKey) {
  const remaining = followedTeams().filter((item) => item !== teamKey);
  const followed = remaining.length ? remaining : [DEFAULT_TEAM];
  localStorage.setItem(FOLLOWED_KEY, JSON.stringify(followed));
  if (activeTeam() === teamKey) localStorage.setItem(ACTIVE_KEY, followed[0]);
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

function withTeam(path, team) {
  const join = path.includes("?") ? "&" : "?";
  return `${path}${join}team=${encodeURIComponent(team)}`;
}

export async function loadTeams() {
  const teams = await getJson("/api/teams");
  return Array.isArray(teams) ? teams : [];
}

export async function loadHome(team = activeTeam()) {
  const season = await getJson("/api/seasons/current");
  if (!season) throw new Error("No hay temporada actual.");
  const year = encodeURIComponent(season.year);
  const snapshot = await getJson(withTeam(`/api/fixture?season=${year}`, team));
  const next = await getJson(withTeam("/api/matches/next", team));
  const last = await getJson(withTeam("/api/matches/last", team));
  const upcoming = await getJson(withTeam("/api/matches/upcoming", team));
  const stats = await getJson(withTeam(`/api/stats?season=${year}`, team));
  const teams = await loadTeams();
  return {
    season: snapshot?.season || season,
    championships: snapshot?.championships || [],
    next,
    last,
    upcoming: Array.isArray(upcoming) ? upcoming : [],
    stats,
    teams,
    team,
    squad: snapshot?.squad || { players: [] },
  };
}
