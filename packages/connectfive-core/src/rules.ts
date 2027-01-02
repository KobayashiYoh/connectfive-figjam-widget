import { areAllTilesFilled } from "./board";
import { winLength } from "./constants";
import { type GameResult, TileStatus } from "./types";

/**
 * Gets the status of the current turn.
 *
 * @param isBlackTurn - Boolean indicating if the current turn is black
 * @returns `TileStatus` for the current turn
 */
export const currentTurnStatus = (isBlackTurn: boolean): TileStatus =>
  isBlackTurn ? TileStatus.Black : TileStatus.White;

/**
 * Checks if there is a consecutive sequence of the same tile in the specified direction.
 *
 * @param tileStatuses - 2D array representing the board's tile statuses
 * @param rowIndex - Row index of the tile to check
 * @param colIndex - Column index of the tile to check
 * @param tileStatus - The status of the tile to check (black or white)
 * @param direction - The direction to check (x, y displacement)
 * @returns `true` if there is a consecutive sequence of the same tile
 */
const checkDirection = (
  tileStatuses: TileStatus[][],
  rowIndex: number,
  colIndex: number,
  tileStatus: TileStatus,
  direction: { x: number; y: number }
): boolean => {
  const { x, y } = direction;
  let count = 1;

  // Check forward direction
  for (let i = 1; i < winLength; i++) {
    const newRow = rowIndex + i * y;
    const newCol = colIndex + i * x;
    if (tileStatuses[newRow]?.[newCol] === tileStatus) {
      count++;
    } else {
      break;
    }
  }

  // Check backward direction
  for (let i = 1; i < winLength; i++) {
    const newRow = rowIndex - i * y;
    const newCol = colIndex - i * x;
    if (tileStatuses[newRow]?.[newCol] === tileStatus) {
      count++;
    } else {
      break;
    }
  }

  return count >= winLength;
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
): boolean => {
  const directions = [
    { x: 1, y: 0 }, // Horizontal
    { x: 0, y: 1 }, // Vertical
    { x: 1, y: 1 }, // Diagonal (top-left to bottom-right)
    { x: 1, y: -1 }, // Diagonal (top-right to bottom-left)
  ];

  return directions.some((direction) =>
    checkDirection(tileStatuses, rowIndex, colIndex, tileStatus, direction)
  );
};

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
