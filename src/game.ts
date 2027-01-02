import {
  currentTurnStatus,
  findWinningTiles,
  initializeTileStatuses,
  isNotEmpty,
  judgeGameResult,
  placeStone,
  type Position,
  TileStatus,
} from "connectfive-core";

export type StoneStatus = typeof TileStatus.Black | typeof TileStatus.White;

export interface Game {
  tileStatuses: TileStatus[][];
  turn: StoneStatus | null;
  lastMove: Position | null;
  revision: number;
}

export interface PublishedGame {
  tileStatuses: TileStatus[][];
  isBlackTurn: boolean;
  isGameOver: boolean;
}

export const createRevision = () => Math.random();

export const isStone = (status: TileStatus): status is StoneStatus =>
  status === TileStatus.Black || status === TileStatus.White;

export const getOpponent = (stone: StoneStatus): StoneStatus =>
  stone === TileStatus.Black ? TileStatus.White : TileStatus.Black;

export const createGame = (): Game => ({
  tileStatuses: initializeTileStatuses(),
  turn: TileStatus.Black,
  lastMove: null,
  revision: createRevision(),
});

export const fromPublishedGame = ({
  tileStatuses,
  isBlackTurn,
  isGameOver,
}: PublishedGame): Game => ({
  tileStatuses,
  turn: isGameOver ? null : (currentTurnStatus(isBlackTurn) as StoneStatus),
  lastMove: null,
  revision: 0,
});

export const playMove = (
  game: Game,
  rowIndex: number,
  colIndex: number
): Game | null => {
  const { tileStatuses, turn } = game;
  if (turn === null || isNotEmpty(tileStatuses[rowIndex][colIndex])) {
    return null;
  }
  const newTileStatuses = placeStone(tileStatuses, rowIndex, colIndex, turn);
  const result = judgeGameResult(newTileStatuses, rowIndex, colIndex, turn);
  return {
    tileStatuses: newTileStatuses,
    turn: result === "playing" ? getOpponent(turn) : null,
    lastMove: { rowIndex, colIndex },
    revision: createRevision(),
  };
};

export const countStones = (tileStatuses: TileStatus[][]): number =>
  tileStatuses.flat().filter(isStone).length;

/** Searches the whole board, because the published version did not save the last move. */
export const findWinner = (
  tileStatuses: TileStatus[][]
): { winner: StoneStatus | null; winningTiles: Position[] } => {
  for (const [rowIndex, row] of tileStatuses.entries()) {
    for (const [colIndex, status] of row.entries()) {
      if (!isStone(status)) {
        continue;
      }
      const winningTiles = findWinningTiles(
        tileStatuses,
        rowIndex,
        colIndex,
        status
      );
      if (winningTiles.length > 0) {
        return { winner: status, winningTiles };
      }
    }
  }
  return { winner: null, winningTiles: [] };
};
