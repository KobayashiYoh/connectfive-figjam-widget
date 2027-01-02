import { describe, expect, it } from "vitest";
import {
  areAllTilesFilled,
  hasAnyStone,
  initializeTileStatuses,
  isNotEmpty,
  placeStone,
  TileStatus,
} from "../src";
import { createFullBoardWithoutFive } from "./helpers";

const { Black, Empty, Wall, White } = TileStatus;

describe("initializeTileStatuses", () => {
  it("creates 15x15 empty tiles surrounded by walls", () => {
    const board = initializeTileStatuses();

    expect(board).toHaveLength(17);
    board.forEach((row, rowIndex) => {
      expect(row).toHaveLength(17);
      row.forEach((status, colIndex) => {
        const isEdge = [rowIndex, colIndex].some((i) => i === 0 || i === 16);
        expect(status).toBe(isEdge ? Wall : Empty);
      });
    });
  });

  it("does not share rows between boards", () => {
    const board = initializeTileStatuses();
    board[1][1] = Black;

    expect(board[2][1]).toBe(Empty);
    expect(initializeTileStatuses()[1][1]).toBe(Empty);
  });
});

describe("isNotEmpty", () => {
  it.each([
    [Empty, false],
    [Black, true],
    [White, true],
    [Wall, true],
  ])("returns whether a stone cannot be placed on %j", (status, expected) => {
    expect(isNotEmpty(status)).toBe(expected);
  });
});

describe("placeStone", () => {
  it("changes only the specified tile", () => {
    const board = initializeTileStatuses();
    const expected = initializeTileStatuses();
    expected[3][7] = White;

    expect(placeStone(board, 3, 7, White)).toEqual(expected);
  });

  it("does not change the given board", () => {
    const board = initializeTileStatuses();
    placeStone(board, 3, 7, Black);

    expect(board).toEqual(initializeTileStatuses());
  });
});

describe("hasAnyStone", () => {
  it("is false for a new board, which has only walls and empty tiles", () => {
    expect(hasAnyStone(initializeTileStatuses())).toBe(false);
  });

  it.each([Black, White])("is true with a single %s stone", (stone) => {
    const board = initializeTileStatuses();
    board[15][15] = stone;

    expect(hasAnyStone(board)).toBe(true);
  });
});

describe("areAllTilesFilled", () => {
  it("is false for a new board", () => {
    expect(areAllTilesFilled(initializeTileStatuses())).toBe(false);
  });

  it("is false while one tile is empty", () => {
    const board = createFullBoardWithoutFive(Black, White);
    board[15][15] = Empty;

    expect(areAllTilesFilled(board)).toBe(false);
  });

  it("is true when every tile has a stone", () => {
    expect(areAllTilesFilled(createFullBoardWithoutFive(Black, White))).toBe(
      true
    );
  });
});
