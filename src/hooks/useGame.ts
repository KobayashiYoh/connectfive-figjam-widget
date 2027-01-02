const { widget } = figma;
const { useSyncedState } = widget;
import {
  currentTurnStatus,
  initializeTileStatuses,
  isNotEmpty,
  judgeGameResult,
  placeStone,
} from "connectfive-core";

export const useGame = () => {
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

  const switchTurn = () => {
    setIsBlackTurn(!isBlackTurn);
  };

  const resetGame = () => {
    setTileStatuses(initializeTileStatuses);
    setIsBlackTurn(true);
    setIsGameOver(false);
    setBlackResultText("");
    setWhiteResultText("");
  };

  const handleTileClick = (rowIndex: number, colIndex: number) => {
    if (isGameOver) {
      return;
    }

    if (isNotEmpty(tileStatuses[rowIndex][colIndex])) {
      return;
    }

    const tileStatus = currentTurnStatus(isBlackTurn);
    const newTileStatuses = placeStone(
      tileStatuses,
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
      setBlackResultText(`${isBlackTurn ? "Winner!" : "loser…"}`);
      setWhiteResultText(`${isBlackTurn ? "loser…" : "Winner!"}`);
      setIsGameOver(true);
    } else if (gameResult === "draw") {
      setBlackResultText("draw");
      setWhiteResultText("draw");
      setIsGameOver(true);
    } else {
      switchTurn();
    }
  };

  return {
    tileStatuses,
    blackResultText,
    whiteResultText,
    isBlackTurn,
    isGameOver,
    handleTileClick,
    resetGame,
  };
};
