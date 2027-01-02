import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  areAllTilesFilled,
  checkWin,
  currentTurnStatus,
  findWinningTiles,
  hasAnyStone,
  initializeTileStatuses,
  isNotEmpty,
  judgeGameResult,
  placeStone,
  type Position,
  selectCpuMove,
  TileStatus,
} from "connectfive-core";
import { afterAll, expect, it } from "vitest";

const { Black, Empty, Wall, White } = TileStatus;
const symbols = { [Wall]: "#", [Empty]: ".", [Black]: "B", [White]: "W" };
const seed = Number(process.env.PARITY_SEED ?? 1);
const scale = Number(process.env.PARITY_SCALE ?? 1);

type Board = TileStatus[][];
type Player = (board: Board, stone: TileStatus) => Position;

const counts = { games: 0, positions: 0, mismatches: 0 };
const results: Record<string, number> = {};

const createRandom = (initialState: number) => {
  let state = initialState;
  return (limit: number): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * limit);
  };
};
const random = createRandom(seed);

const toSymbols = (board: Board) =>
  board.flat().map((status) => symbols[status]).join("");

const describeBoard = (board: Board, result: string): string => {
  const flags = board.flatMap((row, rowIndex) =>
    row.map(
      (status, colIndex) =>
        Number(!isNotEmpty(status)) +
        2 * Number(checkWin(board, rowIndex, colIndex, Black)) +
        4 * Number(checkWin(board, rowIndex, colIndex, White))
    )
  );
  const winningTiles = [Black, White].map((stone) =>
    board
      .flatMap((row, rowIndex) =>
        row.map((_, colIndex) => {
          const tiles = findWinningTiles(board, rowIndex, colIndex, stone);
          return (
            tiles.map((tile) => `${tile.rowIndex},${tile.colIndex};`).join("") +
            (tiles.length > 0 ? "/" : "")
          );
        })
      )
      .join("")
  );
  const moves = [Black, White].map((stone) => {
    const move = selectCpuMove(board, stone);
    return move === null ? "null" : `${move.rowIndex},${move.colIndex}`;
  });
  return [
    toSymbols(board),
    result,
    hasAnyStone(board),
    areAllTilesFilled(board),
    flags.join(""),
    ...winningTiles,
    ...moves,
  ].join(" ");
};

const randomPlayer: Player = (board) => {
  const empties = board.flatMap((row, rowIndex) =>
    row.flatMap((status, colIndex) =>
      isNotEmpty(status) ? [] : [{ rowIndex, colIndex }]
    )
  );
  return empties[random(empties.length)];
};

const cpuPlayer: Player = (board, stone) => {
  const move = selectCpuMove(board, stone);
  if (move === null) {
    throw new Error("The board is full");
  }
  return move;
};

const commands: string[] = [];
const expected: string[] = [];

const addBoard = (board: Board) => {
  commands.push(`board ${toSymbols(board)}`);
  expected.push(describeBoard(board, "-"));
};

const addGame = (black: Player, white: Player, openingLength = 0) => {
  let board = initializeTileStatuses();
  addBoard(board);
  for (let turn = 0; ; turn++) {
    const isBlack = turn % 2 === 0;
    const stone = currentTurnStatus(isBlack);
    const player = isBlack ? black : white;
    const { rowIndex, colIndex } = (
      turn < openingLength ? randomPlayer : player
    )(board, stone);
    board = placeStone(board, rowIndex, colIndex, stone);
    const result = judgeGameResult(board, rowIndex, colIndex, stone);
    commands.push(`play ${rowIndex} ${colIndex} ${symbols[stone]}`);
    expected.push(describeBoard(board, result));
    if (result !== "playing") {
      counts.games++;
      results[result] = (results[result] ?? 0) + 1;
      return;
    }
  }
};

const compare = () => {
  const actual = execFileSync(
    "cargo",
    ["run", "--quiet", "--release", "--example", "parity"],
    {
      cwd: fileURLToPath(new URL("..", import.meta.url)),
      input: commands.join("\n"),
      encoding: "utf8",
      maxBuffer: 2 ** 30,
    }
  )
    .trimEnd()
    .split("\n");
  const mismatches = expected.flatMap((line, i) =>
    line === actual[i]
      ? []
      : [{ command: commands[i], typescript: line, rust: actual[i] }]
  );
  counts.positions += expected.length;
  counts.mismatches += mismatches.length;
  expect(actual).toHaveLength(expected.length);
  commands.length = 0;
  expected.length = 0;
  expect(mismatches.slice(0, 3)).toEqual([]);
};

const repeat = (count: number, add: (index: number) => void) => {
  for (let i = 0; i < count * scale; i++) {
    add(i);
  }
  compare();
};

afterAll(() => {
  process.stdout.write(
    `${JSON.stringify({ seed, ...counts, results })}\n`
  );
});

it("matches in games between random players", () => {
  repeat(300, () => addGame(randomPlayer, randomPlayer));
});

it("matches in games between the CPU and a random player", () => {
  repeat(300, (i) =>
    i % 2 === 0
      ? addGame(randomPlayer, cpuPlayer)
      : addGame(cpuPlayer, randomPlayer)
  );
});

it("matches in games between CPUs after a random opening", () => {
  repeat(300, (i) => addGame(cpuPlayer, cpuPlayer, i % 12));
});

it("matches on random boards, including full ones and ones without walls", () => {
  repeat(3000, (i) => {
    const emptyRate = i % 11;
    addBoard(
      initializeTileStatuses().map((row) =>
        row.map((status) => {
          if (status === Wall && i % 2 === 0) {
            return Wall;
          }
          return random(10) < emptyRate ? Empty : random(2) === 0 ? Black : White;
        })
      )
    );
  });
});
