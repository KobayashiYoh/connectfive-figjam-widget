/** @jsx figma.widget.h */

import { useGame } from "../hooks/useGame";
import { Board } from "./Board";
import { GameModeSelector } from "./GameModeSelector";
import { PlayerBoard } from "./PlayerBoard";

const { widget } = figma;
const { AutoLayout, Text } = widget;

export const GameScreen = () => {
  const {
    gameMode,
    isGameStarted,
    blackResultText,
    whiteResultText,
    isBlackTurn,
    isGameOver,
    resetGame,
    setGameMode,
  } = useGame();

  const continueButtonHeight = 48;

  return (
    <AutoLayout
      direction="horizontal"
      horizontalAlignItems="center"
      verticalAlignItems="center"
      spacing={32}
    >
      <PlayerBoard
        resultText={blackResultText}
        playerName="Player1"
        isBlack={true}
        isCurrentTurn={isBlackTurn}
      />
      <AutoLayout
        direction="vertical"
        horizontalAlignItems="center"
        verticalAlignItems="center"
        spacing={16}
      >
        {!isGameStarted ? (
          <GameModeSelector
            gameMode={gameMode}
            height={continueButtonHeight}
            onSelect={setGameMode}
          />
        ) : isGameOver ? (
          <AutoLayout
            onClick={resetGame}
            horizontalAlignItems="center"
            verticalAlignItems="center"
            fill={"#A052FE"}
            cornerRadius={8}
            padding={16}
            height={continueButtonHeight}
          >
            <Text fill={"#FFFFFF"}>Continue</Text>
          </AutoLayout>
        ) : (
          <AutoLayout height={continueButtonHeight} />
        )}
        <Board />
      </AutoLayout>
      <PlayerBoard
        resultText={whiteResultText}
        playerName={gameMode === "cpu" ? "CPU" : "Player2"}
        isBlack={false}
        isCurrentTurn={!isBlackTurn}
      />
    </AutoLayout>
  );
};
