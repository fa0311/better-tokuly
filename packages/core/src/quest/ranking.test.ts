import { create, quest } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { chosenBoard, seasonStanding } from "./ranking";

const { WEEK, SEASON } = quest.LeaderboardPeriod;
const boards = [
  create(quest.LeaderboardSchema, { key: "xp", periods: [WEEK, SEASON] }),
  create(quest.LeaderboardSchema, { key: "streak", periods: [] }),
];

describe("rankings", () => {
  it("choose the board and period asked for, else the first", () => {
    expect(chosenBoard(boards, "xp", "season")).toEqual({ board: boards[0], period: SEASON });
    expect(chosenBoard(boards, undefined, undefined)).toEqual({ board: boards[0], period: WEEK });
    expect(chosenBoard(boards, "streak", undefined)).toBeUndefined();
    expect(chosenBoard(undefined, "xp", "week")).toBeUndefined();
  });

  it("say where the player stands in the season", () => {
    expect(seasonStanding(create(quest.SeasonSchema, { badgeRank: 0 }))).toBe("noContest");
    expect(seasonStanding(create(quest.SeasonSchema, { badgeRank: 3, rank: 2 }))).toBe("winning");
    expect(seasonStanding(create(quest.SeasonSchema, { badgeRank: 3, rank: 5 }))).toBe("chasing");
  });
});
