export function groupMatches(championship) {
  const matches = [...(championship.matches || [])];
  if (!matches.length) return [];
  const byPhase = new Map();
  for (const match of matches) {
    const key = match.phase ?? null;
    if (!byPhase.has(key)) byPhase.set(key, []);
    byPhase.get(key).push(match);
  }
  const ordered = [...(championship.phases || [])]
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
    .map((phase) => phase.name);
  const result = [];
  for (const phaseName of ordered) {
    if (byPhase.has(phaseName)) result.push([phaseName, byPhase.get(phaseName)]);
  }
  for (const [phaseName, phaseMatches] of byPhase.entries()) {
    if (!ordered.includes(phaseName)) result.push([phaseName, phaseMatches]);
  }
  return result;
}

const OPEN_STATUSES = new Set(["en_juego", "programado", "por_confirmar", "postergado", "suspendido"]);

export function upcomingMatches(championships, apiUpcoming) {
  const fromApi = Array.isArray(apiUpcoming) ? apiUpcoming.filter((match) => OPEN_STATUSES.has(match.status) || !match.status) : [];
  const source = fromApi.length
    ? fromApi
    : (championships || []).flatMap((championship) =>
        (championship.matches || [])
          .filter((match) => OPEN_STATUSES.has(match.status))
          .map((match) => ({ ...match, championship: match.championship || championship.name }))
      );
  return [...source].sort((a, b) => {
    const aTime = a.kickoff_at ? Date.parse(a.kickoff_at) : Number.POSITIVE_INFINITY;
    const bTime = b.kickoff_at ? Date.parse(b.kickoff_at) : Number.POSITIVE_INFINITY;
    if (aTime !== bTime) return aTime - bTime;
    return (a.sort_order || 0) - (b.sort_order || 0);
  });
}

export function competitionProgress(championship) {
  const matches = championship.matches || [];
  const played = matches.filter((match) => match.status === "jugado").length;
  const pending = matches.filter((match) => OPEN_STATUSES.has(match.status)).length;
  const phases = [...(championship.phases || [])].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  return {
    total: matches.length,
    played,
    pending,
    phases: phases.map((phase) => {
      const phaseMatches = matches.filter((match) => match.phase === phase.name);
      return {
        name: phase.name,
        total: phaseMatches.length,
        played: phaseMatches.filter((match) => match.status === "jugado").length,
      };
    }),
  };
}

export function previousResults(championships) {
  const played = [];
  for (const championship of championships || []) {
    for (const match of championship.matches || []) {
      if (match.status === "jugado") played.push(match);
    }
  }
  played.sort((a, b) => {
    const aTime = a.kickoff_at ? Date.parse(a.kickoff_at) : 0;
    const bTime = b.kickoff_at ? Date.parse(b.kickoff_at) : 0;
    if (aTime !== bTime) return bTime - aTime;
    return (b.sort_order || 0) - (a.sort_order || 0);
  });
  return played;
}
