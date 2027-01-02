import { boardLength, winLength } from "../constants/gameConstants";
import type { Position } from "../types/position";
import { TileStatus } from "../types/tileStatus";
import { directions, isNotEmpty } from "./gameLogics";

/**
 * Counts the consecutive stones next to a tile and checks whether the line can still be extended.
 */
const scanLine = (
  tileStatuses: TileStatus[][],
  position: Position,
  tileStatus: TileStatus,
  rowStep: number,
  colStep: number
): { stoneCount: number; isOpen: boolean } => {
  let stoneCount = 0;
  let row = position.rowIndex + rowStep;
  let col = position.colIndex + colStep;
  while (tileStatuses[row]?.[col] === tileStatus) {
    stoneCount++;
    row += rowStep;
    col += colStep;
  }
  return { stoneCount, isOpen: tileStatuses[row]?.[col] === TileStatus.Empty };
};

/**
 * Scores a line by its length and the number of open ends.
 * Each step is large enough that a stronger line outweighs weaker lines in the other directions.
 */
const scoreLine = (lineLength: number, openEndCount: number): number => {
  if (lineLength >= winLength) {
    return 1_000_000;
  }
  if (openEndCount === 0) {
    return 0;
  }
  const isBothEndsOpen = openEndCount === 2;
  switch (lineLength) {
    case winLength - 1:
      return isBothEndsOpen ? 50_000 : 1_000;
    case winLength - 2:
      return isBothEndsOpen ? 1_000 : 50;
    case winLength - 3:
      return isBothEndsOpen ? 50 : 5;
    default:
      return isBothEndsOpen ? 2 : 1;
  }
};

/**
 * Scores the lines that would be formed by placing a stone on the specified tile.
 */
const scorePlacement = (
  tileStatuses: TileStatus[][],
  position: Position,
  tileStatus: TileStatus
): number =>
  directions.reduce((total, { x, y }) => {
    const forward = scanLine(tileStatuses, position, tileStatus, y, x);
    const backward = scanLine(tileStatuses, position, tileStatus, -y, -x);
    const lineLength = forward.stoneCount + backward.stoneCount + 1;
    const openEndCount = Number(forward.isOpen) + Number(backward.isOpen);
    return total + scoreLine(lineLength, openEndCount);
  }, 0);

/**
 * Selects the tile for the CPU by weighing its own lines against the opponent's lines it would block.
 * When scores are equal, the tile closest to the center is selected.
 *
 * @param tileStatuses - 2D array representing the board's tile statuses
 * @param cpuStatus - The stone of the CPU (black or white)
 * @returns Position to place the stone on, or `null` if the board is full
 */
export const selectCpuMove = (
  tileStatuses: TileStatus[][],
  cpuStatus: TileStatus
): Position | null => {
  const opponentStatus =
    cpuStatus === TileStatus.Black ? TileStatus.White : TileStatus.Black;
  const attackWeight = 3;
  const center = (boardLength - 1) / 2;

  let bestPosition: Position | null = null;
  let bestScore = -Infinity;
  let bestDistance = Infinity;

  tileStatuses.forEach((row, rowIndex) => {
    row.forEach((status, colIndex) => {
      if (isNotEmpty(status)) {
        return;
      }
      const position = { rowIndex, colIndex };
      const score =
        scorePlacement(tileStatuses, position, cpuStatus) * attackWeight +
        scorePlacement(tileStatuses, position, opponentStatus);
      const distance =
        Math.abs(rowIndex - center) + Math.abs(colIndex - center);
      const isBetter =
        score > bestScore || (score === bestScore && distance < bestDistance);
      if (isBetter) {
        bestPosition = position;
        bestScore = score;
        bestDistance = distance;
      }
    });
  });

  return bestPosition;
};
