import { describe, expect, it } from "vitest";
import {
  checkWin,
  currentTurnStatus,
  findWinningTiles,
  initializeTileStatuses,
  judgeGameResult,
  TileStatus,
} from "../src";
import { type Cell, createBoard, createFullBoardWithoutFive, line } from "./helpers";

const { Black, White } = TileStatus;

const directions: [name: string, start: Cell, step: Cell][] = [
  ["horizontal", [8, 4], [0, 1]],
  ["vertical", [4, 8], [1, 0]],
  ["diagonal down-right", [4, 4], [1, 1]],
  ["diagonal down-left", [4, 12], [1, -1]],
];

describe("currentTurnStatus", () => {
  it("returns the stone of the player whose turn it is", () => {
    expect(currentTurnStatus(true)).toBe(Black);
    expect(currentTurnStatus(false)).toBe(White);
  });
});

describe("checkWin", () => {
  describe.each(directions)("%s", (_, start, step) => {
    it.each([Black, White])("wins with five %s in a row", (stone) => {
      const cells = line(start, step, 5);
      const board = createBoard([stone, cells]);

      cells.forEach(([row, col]) => {
        expect(checkWin(board, row, col, stone)).toBe(true);
      });
    });

    it("does not win with four in a row", () => {
      const cells = line(start, step, 4);
      const board = createBoard([Black, cells]);

      cells.forEach(([row, col]) => {
        expect(checkWin(board, row, col, Black)).toBe(false);
      });
    });

    it("does not count stones beyond a gap", () => {
      const cells = line(start, step, 6).filter((_, i) => i !== 3);
      const board = createBoard([Black, cells]);

      cells.forEach(([row, col]) => {
        expect(checkWin(board, row, col, Black)).toBe(false);
      });
    });

    it("does not count stones beyond an opponent's stone", () => {
      const cells = line(start, step, 6);
      const [blocker] = cells.splice(3, 1);
      const board = createBoard([Black, cells], [White, [blocker]]);

      cells.forEach(([row, col]) => {
        expect(checkWin(board, row, col, Black)).toBe(false);
      });
    });

    it("also wins with six in a row", () => {
      const cells = line(start, step, 6);
      const board = createBoard([Black, cells]);

      cells.forEach(([row, col]) => {
        expect(checkWin(board, row, col, Black)).toBe(true);
      });
    });
  });

  it.each<[string, Cell, Cell]>([
    ["top edge", [1, 1], [0, 1]],
    ["bottom edge", [15, 11], [0, 1]],
    ["left edge", [1, 1], [1, 0]],
    ["right edge", [11, 15], [1, 0]],
    ["top-left corner", [1, 1], [1, 1]],
    ["bottom-right corner", [11, 11], [1, 1]],
    ["top-right corner", [1, 15], [1, -1]],
    ["bottom-left corner", [11, 5], [1, -1]],
  ])("wins at the %s", (_, start, step) => {
    const cells = line(start, step, 5);
    const board = createBoard([Black, cells]);

    cells.forEach(([row, col]) => {
      expect(checkWin(board, row, col, Black)).toBe(true);
    });
  });

  it("does not continue a line from the end of a row to the next row", () => {
    const board = createBoard([Black, [...line([5, 12], [0, 1], 4), [6, 1]]]);

    expect(checkWin(board, 5, 15, Black)).toBe(false);
    expect(checkWin(board, 6, 1, Black)).toBe(false);
  });

  it("does not add up stones in different directions", () => {
    const board = createBoard([
      Black,
      [...line([8, 8], [0, 1], 4), ...line([9, 8], [1, 0], 3)],
    ]);

    expect(checkWin(board, 8, 8, Black)).toBe(false);
  });
});

describe("findWinningTiles", () => {
  const find = (board: TileStatus[][], [row, col]: Cell) =>
    findWinningTiles(board, row, col, Black)
      .map(({ rowIndex, colIndex }) => `${rowIndex}-${colIndex}`)
      .sort();
  const toNames = (cells: Cell[]) => cells.map((cell) => cell.join("-")).sort();

  it.each(directions)("finds the whole %s line", (_, start, step) => {
    const cells = line(start, step, 6);
    const board = createBoard([Black, [...cells, [1, 1], [15, 1]]]);

    cells.forEach((cell) => {
      expect(find(board, cell)).toEqual(toNames(cells));
    });
  });

  it("finds both lines when one stone completes two", () => {
    const horizontal = line([8, 4], [0, 1], 5);
    const vertical = line([9, 8], [1, 0], 4);
    const board = createBoard([Black, [...horizontal, ...vertical]]);

    expect(find(board, [8, 8])).toEqual(toNames([...horizontal, ...vertical]));
  });

  it("finds nothing with four in a row", () => {
    const board = createBoard([Black, line([8, 4], [0, 1], 4)]);

    expect(find(board, [8, 4])).toEqual([]);
  });
});

describe("judgeGameResult", () => {
  it("continues while there are empty tiles and no five in a row", () => {
    const board = createBoard([Black, [[8, 8]]]);

    expect(judgeGameResult(board, 8, 8, Black)).toBe("playing");
  });

  it("is a win with five in a row", () => {
    const board = createBoard([White, line([8, 4], [0, 1], 5)]);

    expect(judgeGameResult(board, 8, 8, White)).toBe("win");
  });

  it("is a draw when the board is full without five in a row", () => {
    const board = createFullBoardWithoutFive(Black, White);

    for (let row = 1; row <= 15; row++) {
      for (let col = 1; col <= 15; col++) {
        expect(judgeGameResult(board, row, col, board[row][col])).toBe("draw");
      }
    }
  });

  it("is a win when the last stone makes five in a row", () => {
    const board = createFullBoardWithoutFive(Black, White);
    line([1, 1], [0, 1], 5).forEach(([row, col]) => {
      board[row][col] = Black;
    });

    expect(judgeGameResult(board, 1, 5, Black)).toBe("win");
  });

  it("does not change the board", () => {
    const board = initializeTileStatuses();
    judgeGameResult(board, 8, 8, Black);

    expect(board).toEqual(initializeTileStatuses());
  });
});
