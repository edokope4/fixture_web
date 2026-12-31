import test from "node:test";
import assert from "node:assert/strict";
import { formatKickoff, formatTime, matchLine, scoreText, teamLine } from "../src/formatters.js";

test("kickoff null is unconfirmed", () => {
  assert.equal(formatKickoff(null), "Por confirmar");
  assert.equal(formatTime(null), "Por confirmar");
});

test("kickoff uses Chile timezone", () => {
  const text = formatKickoff("2027-01-19T18:30:00-03:00");
  assert.match(text, /19/);
  assert.match(text, /2027/);
  assert.match(text, /18:30/);
});

test("team line respects home away", () => {
  assert.equal(teamLine("local", "Coquimbo Unido"), "U. de Chile vs Coquimbo Unido");
  assert.equal(teamLine("visita", "Coquimbo Unido"), "Coquimbo Unido vs U. de Chile");
});

test("score text", () => {
  assert.equal(scoreText(2, 1), "2 - 1");
  assert.equal(scoreText(null, 1), null);
});

test("match line uses home and away", () => {
  assert.equal(
    matchLine({
      home_team: { name: "Coquimbo Unido" },
      away_team: { name: "Universidad de Chile" },
    }),
    "Coquimbo Unido vs Universidad de Chile"
  );
});
