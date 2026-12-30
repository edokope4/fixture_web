import { opponentMark } from "./formatters.js";

export function teamSide(match, side) {
  const team = side === "home" ? match.home_team : match.away_team;
  const isHome = side === "home";
  const fallbackName = isHome
    ? match.home_away === "visita"
      ? match.opponent
      : "U. de Chile"
    : match.home_away === "visita"
      ? "U. de Chile"
      : match.opponent;
  const mark =
    (isHome && match.home_away !== "visita") || (!isHome && match.home_away === "visita")
      ? "U"
      : opponentMark(match.opponent || "");
  return {
    name: team?.name || fallbackName || "",
    logoUrl: team?.logo_url || null,
    mark,
  };
}
