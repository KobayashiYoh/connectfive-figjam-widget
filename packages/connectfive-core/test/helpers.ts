import { initializeTileStatuses, type TileStatus } from "../src";

export type Cell = [rowIndex: number, colIndex: number];

export const createBoard = (
  ...stones: [TileStatus, Cell[]][]
): TileStatus[][] => {
  const board = initializeTileStatuses();
  stones.forEach(([status, cells]) => {
    cells.forEach(([row, col]) => {
      board[row][col] = status;
    });
  });
  return board;
};

export const line = (
  [row, col]: Cell,
  [rowStep, colStep]: Cell,
  length: number
): Cell[] =>
  Array.from({ length }, (_, i) => [row + i * rowStep, col + i * colStep]);

/** Fills all 15x15 tiles so that no line is longer than two stones. */
export const createFullBoardWithoutFive = (
  black: TileStatus,
  white: TileStatus
): TileStatus[][] =>
  initializeTileStatuses().map((row, rowIndex, { length }) =>
    row.map((status, colIndex) => {
      const isInside =
        rowIndex > 0 &&
        rowIndex < length - 1 &&
        colIndex > 0 &&
        colIndex < length - 1;
      if (!isInside) {
        return status;
      }
      return (colIndex + 2 * rowIndex) % 4 < 2 ? black : white;
    })
  );
