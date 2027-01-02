const { widget } = figma;
const { useSyncedState } = widget;
import {
  currentTurnStatus,
  type GameMode,
  hasAnyStone,
  initializeTileStatuses,
  isNotEmpty,
  judgeGameResult,
  placeStone,
  selectCpuMove,
  type TileStatus,
} from "connectfive-core";

export const useGame = () => {
  const [gameMode, setGameMode] = useSyncedState<GameMode>(
    "gameMode",
    "two-player"
  );
  const [tileStatuses, setTileStatuses] = useSyncedState(
    "tileStatuses",
    initializeTileStatuses
  );
  const [isBlackTurn, setIsBlackTurn] = useSyncedState("isBlackTurn", true);
  const [isGameOver, setIsGameOver] = useSyncedState("isGameOver", false);
  const [blackResultText, setBlackResultText] = useSyncedState(
    "blackResultText",
    ""
  );
  const [whiteResultText, setWhiteResultText] = useSyncedState(
    "whiteResultText",
    ""
  );

  const isGameStarted = hasAnyStone(tileStatuses);

  const resetGame = () => {
    setTileStatuses(initializeTileStatuses);
    setIsBlackTurn(true);
    setIsGameOver(false);
    setBlackResultText("");
    setWhiteResultText("");
  };

  const playStone = (
    currentTileStatuses: TileStatus[][],
    rowIndex: number,
    colIndex: number,
    isBlack: boolean
  ) => {
    const tileStatus = currentTurnStatus(isBlack);
    const newTileStatuses = placeStone(
      currentTileStatuses,
      rowIndex,
      colIndex,
      tileStatus
    );
    setTileStatuses(newTileStatuses);

    const gameResult = judgeGameResult(
      newTileStatuses,
      rowIndex,
      colIndex,
      tileStatus
    );
    if (gameResult === "win") {
      setBlackResultText(`${isBlack ? "Winner!" : "loser…"}`);
      setWhiteResultText(`${isBlack ? "loser…" : "Winner!"}`);
      setIsGameOver(true);
    } else if (gameResult === "draw") {
      setBlackResultText("draw");
      setWhiteResultText("draw");
      setIsGameOver(true);
    } else {
      setIsBlackTurn(!isBlack);
    }

    return { newTileStatuses, gameResult };
  };

  const handleTileClick = (rowIndex: number, colIndex: number) => {
    if (isGameOver) {
      return;
    }

    if (isNotEmpty(tileStatuses[rowIndex][colIndex])) {
      return;
    }

    const { newTileStatuses, gameResult } = playStone(
      tileStatuses,
      rowIndex,
      colIndex,
      isBlackTurn
    );
    if (gameMode !== "cpu" || gameResult !== "playing") {
      return;
    }

    const isCpuBlack = !isBlackTurn;
    const cpuMove = selectCpuMove(
      newTileStatuses,
      currentTurnStatus(isCpuBlack)
    );
    if (cpuMove === null) {
      return;
    }
    playStone(newTileStatuses, cpuMove.rowIndex, cpuMove.colIndex, isCpuBlack);
  };

  return {
    gameMode,
    isGameStarted,
    tileStatuses,
    blackResultText,
    whiteResultText,
    isBlackTurn,
    isGameOver,
    handleTileClick,
    resetGame,
    setGameMode,
  };
};
