import { boardLength } from "./constants";
import { TileStatus } from "./types";

/**
 * Creates the initial state of the board.
 * Surrounds the board with `TileStatus.Wall` and fills the rest with `TileStatus.Empty`.
 *
 * @returns Initial state of the board represented as a 2D array
 */
export const initializeTileStatuses = (): TileStatus[][] => {
  return Array(boardLength)
    .fill(null)
    .map((_, rowIndex) =>
      Array(boardLength)
        .fill(null)
        .map((_, colIndex) => {
          const isWallIndex =
            rowIndex === 0 ||
            rowIndex === boardLength - 1 ||
            colIndex === 0 ||
            colIndex === boardLength - 1;
          if (isWallIndex) {
            return TileStatus.Wall;
          }
          return TileStatus.Empty;
        })
    );
};

/**
 * Checks if a tile's status is not empty.
 *
 * @param status - The status of the tile to check
 * @returns `true` if the status is not empty
 */
export const isNotEmpty = (status: TileStatus): boolean =>
  status !== TileStatus.Empty;

/**
 * Checks if any stone has been placed.
 *
 * @param statuses - 2D array representing the board's tile statuses
 * @returns `true` if at least one stone is on the board
 */
export const hasAnyStone = (statuses: TileStatus[][]): boolean =>
  statuses.some((row) =>
    row.some(
      (status) => status === TileStatus.Black || status === TileStatus.White
    )
  );

/**
 * Determines if all tiles are filled.
 *
 * @param statuses - 2D array representing the board's tile statuses
 * @returns `true` if all tiles are filled, `false` otherwise
 */
export const areAllTilesFilled = (statuses: TileStatus[][]): boolean =>
  statuses.every((row) => row.every((status) => isNotEmpty(status)));

/**
 * Places a stone without mutating the given board.
 *
 * @param tileStatuses - 2D array representing the board's tile statuses
 * @param rowIndex - Row index of the tile to place the stone on
 * @param colIndex - Column index of the tile to place the stone on
 * @param tileStatus - The stone to place (black or white)
 * @returns New board with the stone placed
 */
export const placeStone = (
  tileStatuses: TileStatus[][],
  rowIndex: number,
  colIndex: number,
  tileStatus: TileStatus
): TileStatus[][] => {
  const newTileStatuses = tileStatuses.map((row) => [...row]);
  newTileStatuses[rowIndex][colIndex] = tileStatus;
  return newTileStatuses;
};
