import test from "node:test";
import assert from "node:assert/strict";
import { competitionProgress, groupMatches, previousResults, upcomingMatches } from "../src/grouping.js";

test("group matches follows phase order", () => {
  const grouped = groupMatches({
    phases: [
      { name: "Semifinal", sort_order: 1 },
      { name: "Final", sort_order: 2 },
    ],
    matches: [
      { external_key: "final", phase: "Final" },
      { external_key: "semi", phase: "Semifinal" },
    ],
  });
  assert.deepEqual(
    grouped.map(([name]) => name),
    ["Semifinal", "Final"]
  );
  assert.equal(grouped[0][1][0].external_key, "semi");
});

test("upcoming matches prefers API list and sorts by kickoff", () => {
  const upcoming = upcomingMatches(
    [],
    [
      { external_key: "later", status: "programado", kickoff_at: "2027-02-01T18:00:00-03:00" },
      { external_key: "soon", status: "programado", kickoff_at: "2027-01-19T18:30:00-03:00" },
      { external_key: "done", status: "jugado", kickoff_at: "2027-01-10T18:00:00-03:00" },
    ]
  );
  assert.deepEqual(
    upcoming.map((item) => item.external_key),
    ["soon", "later"]
  );
});

test("competition progress counts played matches by phase", () => {
  const progress = competitionProgress({
    phases: [{ name: "Semifinal", sort_order: 1 }],
    matches: [
      { phase: "Semifinal", status: "programado" },
      { phase: "Semifinal", status: "jugado" },
    ],
  });
  assert.equal(progress.total, 2);
  assert.equal(progress.played, 1);
  assert.equal(progress.pending, 1);
  assert.equal(progress.phases[0].played, 1);
});

test("previous results keeps played newest first", () => {
  const results = previousResults([
    {
      matches: [
        { external_key: "old", status: "jugado", kickoff_at: "2027-01-10T18:00:00-03:00" },
        { external_key: "next", status: "programado", kickoff_at: "2027-01-19T18:30:00-03:00" },
        { external_key: "new", status: "jugado", kickoff_at: "2027-01-15T20:00:00-03:00" },
      ],
    },
  ]);
  assert.deepEqual(
    results.map((item) => item.external_key),
    ["new", "old"]
  );
});
