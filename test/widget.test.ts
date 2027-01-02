import { describe, expect, it } from "vitest";
import { type Cell, startGame } from "./gameDriver";

/** Synced state as the published version stores it, written out to detect format changes. */
const createSavedState = (
  getStatus: (row: number, col: number) => "●" | "○" | " ",
  rest: Record<string, unknown> = {}
) => ({
  tileStatuses: Array.from({ length: 17 }, (_, row) =>
    Array.from({ length: 17 }, (_, col) =>
      [row, col].some((i) => i === 0 || i === 16) ? "■" : getStatus(row, col)
    )
  ),
  isBlackTurn: true,
  isGameOver: false,
  blackResultText: "",
  whiteResultText: "",
  ...rest,
});

const includes = (cells: Cell[], row: number, col: number) =>
  cells.some(([r, c]) => r === row && c === col);

const blackWinsInNine: Cell[] = [
  [8, 4], [9, 4], [8, 5], [9, 5], [8, 6], [9, 6], [8, 7], [9, 7], [8, 8],
];

describe("two players", () => {
  it("starts with an empty board on black's turn", async () => {
    const game = await startGame();

    expect(game.getStones("black")).toEqual([]);
    expect(game.getStones("white")).toEqual([]);
    expect(game.isTurnOf("black")).toBe(true);
    expect(game.isTurnOf("white")).toBe(false);
  });

  it("places stones alternately and shows whose turn it is", async () => {
    const game = await startGame();

    await game.play([8, 8]);
    expect(game.getStone([8, 8])).toBe("black");
    expect(game.isTurnOf("black")).toBe(false);
    expect(game.isTurnOf("white")).toBe(true);

    await game.play([1, 15]);
    expect(game.getStone([1, 15])).toBe("white");
    expect(game.isTurnOf("black")).toBe(true);
    expect(game.isTurnOf("white")).toBe(false);
  });

  it("ignores a click on a tile that has a stone", async () => {
    const game = await startGame();
    await game.play([8, 8], [8, 8]);

    expect(game.getStones("black")).toEqual([[8, 8]]);
    expect(game.getStones("white")).toEqual([]);
    expect(game.isTurnOf("white")).toBe(true);
  });

  it("shows the winner and stops the game", async () => {
    const game = await startGame();
    await game.play(...blackWinsInNine.slice(0, -1));
    expect(game.canContinue()).toBe(false);

    await game.play(blackWinsInNine[8]);
    expect(game.getPlayerText("black")).toContain("Winner!");
    expect(game.getPlayerText("white")).toContain("loser…");
    expect(game.canContinue()).toBe(true);

    await game.play([1, 1]);
    expect(game.getStone([1, 1])).toBeNull();
  });

  it("shows when white wins", async () => {
    const game = await startGame();
    await game.play([1, 1], ...blackWinsInNine);

    expect(game.getPlayerText("white")).toContain("Winner!");
    expect(game.getPlayerText("black")).toContain("loser…");
  });

  it("shows a draw when the board fills up", async () => {
    const game = await startGame(
      createSavedState((row, col) => {
        if (row === 15 && col === 15) {
          return " ";
        }
        return (col + 2 * row) % 4 < 2 ? "●" : "○";
      })
    );
    await game.play([15, 15]);

    expect(game.getPlayerText("black")).toContain("draw");
    expect(game.getPlayerText("white")).toContain("draw");
    expect(game.canContinue()).toBe(true);
  });

  it("starts a new game after Continue", async () => {
    const game = await startGame();
    await game.play([1, 1], ...blackWinsInNine);
    await game.continueGame();

    expect(game.getStones("black")).toEqual([]);
    expect(game.getStones("white")).toEqual([]);
    expect(game.isTurnOf("black")).toBe(true);
    expect(game.getPlayerText("white")).not.toContain("Winner!");
    expect(game.canContinue()).toBe(false);

    await game.play([8, 8]);
    expect(game.getStone([8, 8])).toBe("black");
  });
});

describe("mode selection", () => {
  it("is available only before the first stone", async () => {
    const game = await startGame();
    expect(game.canSelectMode()).toBe(true);

    await game.play([8, 8]);
    expect(game.canSelectMode()).toBe(false);
  });

  it("switches the opponent", async () => {
    const game = await startGame();
    expect(game.getPlayerText("white")).toContain("Player2");

    await game.selectCpuMode();
    expect(game.getPlayerText("white")).toContain("CPU");

    await game.selectTwoPlayerMode();
    expect(game.getPlayerText("white")).toContain("Player2");
    await game.play([8, 8]);
    expect(game.getStones("white")).toEqual([]);
  });
});

describe("against the CPU", () => {
  it("replies with one white stone and returns the turn", async () => {
    const game = await startGame();
    await game.selectCpuMode();
    await game.play([8, 8]);

    expect(game.getStones("black")).toEqual([[8, 8]]);
    expect(game.getStones("white")).toHaveLength(1);
    expect(game.isTurnOf("black")).toBe(true);
  });

  it("does not reply to a click on a tile that has a stone", async () => {
    const game = await startGame();
    await game.selectCpuMode();
    await game.play([8, 8]);
    const [cpuStone] = game.getStones("white");
    await game.play([8, 8], cpuStone);

    expect(game.getStones("black")).toEqual([[8, 8]]);
    expect(game.getStones("white")).toEqual([cpuStone]);
  });

  it("shows when the CPU wins", async () => {
    const whiteFour: Cell[] = [[8, 5], [8, 6], [8, 7], [8, 8]];
    const game = await startGame(
      createSavedState((row, col) => (includes(whiteFour, row, col) ? "○" : " "), {
        gameMode: "cpu",
      })
    );
    await game.play([1, 1]);

    expect(game.getPlayerText("white")).toContain("Winner!");
    expect(game.getPlayerText("black")).toContain("loser…");
  });

  it("does not reply after the player wins, and keeps the mode after Continue", async () => {
    const blackFour: Cell[] = [[8, 5], [8, 6], [8, 7], [8, 8]];
    const game = await startGame(
      createSavedState((row, col) => (includes(blackFour, row, col) ? "●" : " "), {
        gameMode: "cpu",
      })
    );
    await game.play([8, 9]);

    expect(game.getPlayerText("black")).toContain("Winner!");
    expect(game.getStones("white")).toEqual([]);

    await game.continueGame();
    expect(game.canSelectMode()).toBe(true);
    await game.play([8, 8]);
    expect(game.getStones("white")).toHaveLength(1);
  });
});

describe("widgets placed with the published version", () => {
  it("continues a game in progress as two players", async () => {
    const game = await startGame(
      createSavedState((row, col) => (row === 8 && col === 8 ? "●" : " "), {
        isBlackTurn: false,
      })
    );

    expect(game.getStones("black")).toEqual([[8, 8]]);
    expect(game.isTurnOf("white")).toBe(true);
    expect(game.canSelectMode()).toBe(false);

    await game.play([8, 9]);
    expect(game.getStones("white")).toEqual([[8, 9]]);
    expect(game.getStones("black")).toEqual([[8, 8]]);
    expect(game.isTurnOf("black")).toBe(true);
  });

  it("shows a finished game", async () => {
    const five: Cell[] = [[8, 4], [8, 5], [8, 6], [8, 7], [8, 8]];
    const game = await startGame(
      createSavedState((row, col) => (includes(five, row, col) ? "●" : " "), {
        isGameOver: true,
        blackResultText: "Winner!",
        whiteResultText: "loser…",
      })
    );

    expect(game.getPlayerText("black")).toContain("Winner!");
    await game.continueGame();
    expect(game.getStones("black")).toEqual([]);
  });
});
