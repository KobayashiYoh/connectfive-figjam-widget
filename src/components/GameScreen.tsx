/** @jsx figma.widget.h */

import { hasAnyStone, TileStatus } from "connectfive-core";
import { fitText } from "../fitText";
import { countStones, findWinner, type StoneStatus } from "../game";
import { useGame } from "../hooks/useGame";
import gameRoomImage from "../images/game-room.jpg";
import { getSeatName } from "../seat";
import { BACKGROUND_HEIGHT, SCREEN_HEIGHT, SCREEN_WIDTH } from "../theme";
import { Board } from "./Board";
import { PromptPanel, ResultPanel } from "./Panels";
import { PlayerSeat } from "./PlayerSeat";

const { widget } = figma;
const { Frame, Image } = widget;

const PRIVACY_NOTE = "Your name and photo show on the board";
const PROMPT_CENTER_Y = SCREEN_HEIGHT / 2;
const PROMPT_BOTTOM_Y = SCREEN_HEIGHT - 130;
const RESULT_CENTER_Y = SCREEN_HEIGHT + 78;

export const GameScreen = () => {
  const {
    game,
    seats,
    isPlaying,
    seatToFree,
    setSeatToFree,
    handleSit,
    handlePlayCpu,
    handleFreeSeat,
    handleTileClick,
    handleRematch,
    handleChangeSeats,
  } = useGame();

  const blackSeat = seats[TileStatus.Black];
  const whiteSeat = seats[TileStatus.White];
  const isGameOver = game.turn === null;
  const isStarted = hasAnyStone(game.tileStatuses);
  const { winner, winningTiles } = isGameOver
    ? findWinner(game.tileStatuses)
    : { winner: null, winningTiles: [] };
  const hasCpu = blackSeat?.type === "Cpu" || whiteSeat?.type === "Cpu";
  const hasSeatedPlayer = blackSeat !== null || whiteSeat !== null;
  const seatBeingFreed = seatToFree && seats[seatToFree];

  const isHighlighted = (stone: StoneStatus) => {
    if (isGameOver) {
      return winner === null || winner === stone;
    }
    return isPlaying ? game.turn === stone : seats[stone] === null;
  };

  const getStatusText = (stone: StoneStatus) => {
    const seat = seats[stone];
    if (isGameOver) {
      if (winner === null) {
        return "Draw";
      }
      return winner === stone ? "Winner" : "";
    }
    if (seat === null) {
      if (isStarted) {
        return stone === TileStatus.Black ? "Plays Black" : "Plays White";
      }
      return stone === TileStatus.Black ? "Moves first" : "Moves second";
    }
    if (!isPlaying) {
      return "Ready";
    }
    if (game.turn !== stone) {
      return "";
    }
    return seat.type === "Cpu" ? "Thinking…" : "To move";
  };

  const getSeatClickHandler = (stone: StoneStatus) => {
    if (isGameOver) {
      return undefined;
    }
    return seats[stone] === null
      ? () => handleSit(stone)
      : () => setSeatToFree(stone);
  };

  const renderPanel = () => {
    if (isGameOver) {
      const winnerLabel = winner === TileStatus.Black ? "Black" : "White";
      const moves = `${countStones(game.tileStatuses)} moves`;
      return (
        <ResultPanel
          centerY={RESULT_CENTER_Y}
          winnerSeat={winner && seats[winner]}
          winnerLabel={winner && winnerLabel}
          description={winner === null ? moves : `Five in a row, ${moves}`}
          buttons={
            hasSeatedPlayer
              ? [
                  { label: "Rematch", onClick: handleRematch },
                  { label: "Change seats", onClick: handleChangeSeats },
                ]
              : [{ label: "New game", onClick: handleChangeSeats }]
          }
        />
      );
    }
    if (seatBeingFreed) {
      const { text } = fitText(getSeatName(seatBeingFreed), 18, 205, 1);
      return (
        <PromptPanel
          centerY={PROMPT_BOTTOM_Y}
          title="Free this seat?"
          description={`${text} leaves. The game is kept.`}
          buttons={[
            { label: "Free seat", onClick: handleFreeSeat },
            { label: "Cancel", onClick: () => setSeatToFree(null) },
          ]}
        />
      );
    }
    if (isPlaying) {
      return null;
    }
    return (
      <PromptPanel
        centerY={isStarted ? PROMPT_BOTTOM_Y : PROMPT_CENTER_Y}
        title={
          hasSeatedPlayer ? "Waiting for an opponent" : "Take a seat to play"
        }
        description={PRIVACY_NOTE}
        buttons={
          hasCpu ? [] : [{ label: "Play vs CPU", onClick: handlePlayCpu }]
        }
      />
    );
  };

  return (
    <Frame
      name="Connect Five"
      width={SCREEN_WIDTH}
      height={isGameOver ? BACKGROUND_HEIGHT : SCREEN_HEIGHT}
      cornerRadius={3}
    >
      <Image
        name="Game room"
        src={gameRoomImage}
        width={SCREEN_WIDTH}
        height={BACKGROUND_HEIGHT}
      />
      {[TileStatus.White, TileStatus.Black].map((stone) => (
        <PlayerSeat
          key={stone}
          stone={stone}
          seat={seats[stone]}
          canSit={!isGameOver && seats[stone] === null}
          isHighlighted={isHighlighted(stone)}
          statusText={getStatusText(stone)}
          onClick={getSeatClickHandler(stone)}
        />
      ))}
      <Board
        game={game}
        isHumanTurn={
          isPlaying && game.turn !== null && seats[game.turn]?.type === "User"
        }
        winningTiles={winningTiles}
        onTileClick={isPlaying ? handleTileClick : undefined}
      />
      {renderPanel()}
    </Frame>
  );
};
