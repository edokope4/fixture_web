import { opponentMark } from "./formatters.js";

export function teamSide(match, side) {
  const team = side === "home" ? match.home_team : match.away_team;
  const fallbackName = side === "home" ? match.home_team_key : match.away_team_key;
  const name = team?.name || fallbackName || "";
  return {
    name,
    logoUrl: team?.logo_url || null,
    mark: opponentMark(name),
  };
}

export function clubSide(match) {
  if (!match) return null;
  if (match.team && match.away_team?.external_key === match.team) return match.away_team;
  if (match.home_away === "visita") return match.away_team;
  return match.home_team;
}
