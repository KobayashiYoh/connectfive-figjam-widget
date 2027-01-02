import { areAllTilesFilled } from "./board";
import { winLength } from "./constants";
import { type GameResult, type Position, TileStatus } from "./types";

export const directions = [
  { x: 1, y: 0 }, // Horizontal
  { x: 0, y: 1 }, // Vertical
  { x: 1, y: 1 }, // Diagonal (top-left to bottom-right)
  { x: 1, y: -1 }, // Diagonal (top-right to bottom-left)
];

/**
 * Gets the status of the current turn.
 *
 * @param isBlackTurn - Boolean indicating if the current turn is black
 * @returns `TileStatus` for the current turn
 */
export const currentTurnStatus = (isBlackTurn: boolean): TileStatus =>
  isBlackTurn ? TileStatus.Black : TileStatus.White;

/**
 * Collects the consecutive tiles with the given status next to a tile, in one direction.
 */
const collectLine = (
  tileStatuses: TileStatus[][],
  position: Position,
  tileStatus: TileStatus,
  rowStep: number,
  colStep: number
): Position[] => {
  const line: Position[] = [];
  let rowIndex = position.rowIndex + rowStep;
  let colIndex = position.colIndex + colStep;
  while (tileStatuses[rowIndex]?.[colIndex] === tileStatus) {
    line.push({ rowIndex, colIndex });
    rowIndex += rowStep;
    colIndex += colStep;
  }
  return line;
};

/**
 * Finds the tiles of every winning line through the specified tile.
 *
 * @param tileStatuses - 2D array representing the board's tile statuses
 * @param rowIndex - Row index of the tile to check
 * @param colIndex - Column index of the tile to check
 * @param tileStatus - The status of the tile to check (black or white)
 * @returns Positions including the specified tile, or an empty array if there is no winning line
 */
export const findWinningTiles = (
  tileStatuses: TileStatus[][],
  rowIndex: number,
  colIndex: number,
  tileStatus: TileStatus
): Position[] => {
  const position = { rowIndex, colIndex };
  const tiles = directions.flatMap(({ x, y }) => {
    const line = [
      ...collectLine(tileStatuses, position, tileStatus, y, x),
      ...collectLine(tileStatuses, position, tileStatus, -y, -x),
    ];
    return line.length + 1 >= winLength ? line : [];
  });
  return tiles.length === 0 ? [] : [position, ...tiles];
};

/**
 * Checks if the specified tile meets the winning condition.
 *
 * @param tileStatuses - 2D array representing the board's tile statuses
 * @param rowIndex - Row index of the tile to check
 * @param colIndex - Column index of the tile to check
 * @param tileStatus - The status of the tile to check (black or white)
 * @returns `true` if the tile meets the winning condition
 */
export const checkWin = (
  tileStatuses: TileStatus[][],
  rowIndex: number,
  colIndex: number,
  tileStatus: TileStatus
): boolean =>
  findWinningTiles(tileStatuses, rowIndex, colIndex, tileStatus).length > 0;

/**
 * Judges the game result after a stone has been placed.
 *
 * @param tileStatuses - Board after the stone has been placed
 * @param rowIndex - Row index of the placed stone
 * @param colIndex - Column index of the placed stone
 * @param tileStatus - The placed stone (black or white)
 * @returns `"win"` if the player who placed the stone has won
 */
export const judgeGameResult = (
  tileStatuses: TileStatus[][],
  rowIndex: number,
  colIndex: number,
  tileStatus: TileStatus
): GameResult => {
  if (checkWin(tileStatuses, rowIndex, colIndex, tileStatus)) {
    return "win";
  }
  if (areAllTilesFilled(tileStatuses)) {
    return "draw";
  }
  return "playing";
};
