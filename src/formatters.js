const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

function parseIso(value) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function chileParts(date) {
  const parts = new Intl.DateTimeFormat("es-CL", {
    timeZone: "America/Santiago",
    weekday: "short",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const read = (type) => parts.find((part) => part.type === type)?.value;
  return {
    weekday: read("weekday"),
    day: Number(read("day")),
    month: Number(read("month")),
    year: Number(read("year")),
    hour: read("hour"),
    minute: read("minute"),
  };
}

export function formatKickoff(value) {
  const parsed = parseIso(value);
  if (!parsed) return "Por confirmar";
  const parts = chileParts(parsed);
  const weekday = (parts.weekday || "").replace(".", "");
  const month = MONTHS[parts.month - 1];
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${parts.day} ${month} ${parts.year}, ${parts.hour}:${parts.minute}`;
}

export function formatDay(value) {
  const parsed = parseIso(value);
  return parsed ? String(chileParts(parsed).day) : "—";
}

export function formatMonth(value) {
  const parsed = parseIso(value);
  return parsed ? MONTHS[chileParts(parsed).month - 1].toUpperCase() : "S/F";
}

export function formatTime(value) {
  const parsed = parseIso(value);
  if (!parsed) return "Por confirmar";
  const parts = chileParts(parsed);
  return `${parts.hour}:${parts.minute}`;
}

export function homeAwayLabel(value) {
  return { local: "Local", visita: "Visita", neutral: "Neutral" }[value] || value || "";
}

export function matchStatusLabel(status) {
  return (
    {
      por_confirmar: "Por confirmar",
      programado: "Programado",
      en_juego: "En juego",
      jugado: "Jugado",
      postergado: "Postergado",
      suspendido: "Suspendido",
      cancelado: "Cancelado",
    }[status] || (status || "").replaceAll("_", " ")
  );
}

export function championshipStatusLabel(status) {
  return (
    {
      proximo: "Próximo",
      en_curso: "En curso",
      finalizado: "Finalizado",
      cancelado: "Cancelado",
    }[status] || status || ""
  );
}

export function kindLabel(kind) {
  return { liga: "Liga", copa: "Copa", amistoso: "Amistoso", otro: "Otro" }[kind] || kind || "";
}

export function outcomeLabel(outcome) {
  return { victoria: "Victoria", empate: "Empate", derrota: "Derrota" }[outcome] || null;
}

export function scoreText(scoreFor, scoreAgainst) {
  if (scoreFor == null || scoreAgainst == null) return null;
  return `${scoreFor} - ${scoreAgainst}`;
}

export function matchScoreText(match) {
  return scoreText(match?.home_score, match?.away_score) || scoreText(match?.score_for, match?.score_against);
}

export function teamLine(homeAway, opponent, club = "U. de Chile") {
  if (homeAway === "visita") return `${opponent} vs ${club}`;
  return `${club} vs ${opponent}`;
}

export function matchLine(match) {
  const home = match?.home_team?.name || match?.home_team_key || "";
  const away = match?.away_team?.name || match?.away_team_key || "";
  if (home && away) return `${home} vs ${away}`;
  return teamLine(match?.home_away, match?.opponent || "");
}

export function opponentMark(opponent) {
  const parts = String(opponent || "")
    .split(" ")
    .filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function squadPositionLabel(position) {
  return (
    {
      arquero: "Arquero",
      defensa: "Defensa",
      lateral: "Lateral",
      mediocampista: "Mediocampista",
      volante: "Volante",
      delantero: "Delantero",
      otro: "Otro",
    }[position] || position || ""
  );
}

export function squadStatusLabel(status) {
  return (
    {
      activo: "Activo",
      lesionado: "Lesionado",
      suspendido: "Suspendido",
      prestado: "Prestado",
      baja: "Baja",
    }[status] || status || ""
  );
}

export function statusChipClass(status) {
  if (status === "en_juego") return "chip chip--live";
  if (status === "jugado") return "chip chip--played";
  if (["postergado", "suspendido", "por_confirmar", "cancelado"].includes(status)) return "chip chip--warn";
  return "chip";
}
