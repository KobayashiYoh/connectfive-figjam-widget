import { describe, expect, it } from "vitest";
import {
  judgeGameResult,
  placeStone,
  selectCpuMove,
  TileStatus,
} from "../src";
import { type Cell, createBoard, createFullBoardWithoutFive, line } from "./helpers";

const { Black, Empty, White } = TileStatus;

const getMove = (board: TileStatus[][], stone: TileStatus): Cell => {
  const move = selectCpuMove(board, stone);
  if (move === null) {
    throw new Error("The CPU did not select a tile");
  }
  return [move.rowIndex, move.colIndex];
};

const isWinningMove = (
  board: TileStatus[][],
  [row, col]: Cell,
  stone: TileStatus
): boolean =>
  judgeGameResult(placeStone(board, row, col, stone), row, col, stone) ===
  "win";

const fours: [name: string, cells: Cell[]][] = [
  ["horizontal", line([8, 5], [0, 1], 4)],
  ["vertical", line([5, 8], [1, 0], 4)],
  ["diagonal down-right", line([5, 5], [1, 1], 4)],
  ["diagonal down-left", line([5, 11], [1, -1], 4)],
  ["gapped", line([8, 5], [0, 1], 5).filter((_, i) => i !== 2)],
  ["at the edge", line([1, 1], [0, 1], 4)],
];

describe("selectCpuMove", () => {
  it("always selects an empty tile until the board is full", () => {
    let board = createBoard();
    for (let i = 0; i < 225; i++) {
      const stone = i % 2 === 0 ? Black : White;
      const [row, col] = getMove(board, stone);

      expect(board[row][col]).toBe(Empty);
      board = placeStone(board, row, col, stone);
    }

    expect(selectCpuMove(board, White)).toBeNull();
  });

  it("selects the only empty tile", () => {
    const board = createFullBoardWithoutFive(Black, White);
    board[15][1] = Empty;

    expect(getMove(board, White)).toEqual([15, 1]);
  });

  it("does not change the board", () => {
    const board = createBoard([Black, [[8, 8]]]);
    selectCpuMove(board, White);

    expect(board).toEqual(createBoard([Black, [[8, 8]]]));
  });

  describe.each([
    [White, Black],
    [Black, White],
  ])("as %s", (cpu, opponent) => {
    it.each(fours)("completes its own four (%s)", (_, cells) => {
      const board = createBoard([cpu, cells]);

      expect(isWinningMove(board, getMove(board, cpu), cpu)).toBe(true);
    });

    it.each(fours)("blocks the opponent's four (%s)", (_, cells) => {
      const board = createBoard([opponent, cells]);

      expect(isWinningMove(board, getMove(board, cpu), opponent)).toBe(true);
    });

    it("wins rather than blocking when both have four", () => {
      const board = createBoard(
        [cpu, line([12, 5], [0, 1], 4)],
        [opponent, line([4, 5], [0, 1], 4)]
      );

      expect(isWinningMove(board, getMove(board, cpu), cpu)).toBe(true);
    });
  });

  it("blocks the remaining end of a four blocked on one side", () => {
    const board = createBoard(
      [Black, line([8, 5], [0, 1], 4)],
      [White, [[8, 4]]]
    );

    expect(getMove(board, White)).toEqual([8, 9]);
  });
});
