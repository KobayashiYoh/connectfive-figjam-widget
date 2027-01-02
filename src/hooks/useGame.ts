import {
  initializeTileStatuses,
  selectCpuMove,
  TileStatus,
} from "connectfive-core";
import {
  createGame,
  createRevision,
  fromPublishedGame,
  type Game,
  getOpponent,
  playMove,
  type StoneStatus,
} from "../game";
import { createUserSeat, isSeatOf, type Seat } from "../seat";

const { widget } = figma;
const { useSyncedState } = widget;

const CPU_MOVE_DELAY_MS = 800;
const CPU_SEAT: Seat = { type: "Cpu" };

type Seats = Record<StoneStatus, Seat | null>;

const useSavedGame = () => {
  const [tileStatuses] = useSyncedState<TileStatus[][]>(
    "tileStatuses",
    initializeTileStatuses
  );
  const [isBlackTurn] = useSyncedState("isBlackTurn", true);
  const [isGameOver] = useSyncedState("isGameOver", false);

  return useSyncedState<Game>("game", () =>
    fromPublishedGame({ tileStatuses, isBlackTurn, isGameOver })
  );
};

export const useGame = () => {
  const [game, setGame] = useSavedGame();
  // Each seat has its own key so that two people can sit down at the same time.
  const [blackSeat, setBlackSeat] = useSyncedState<Seat | null>(
    "blackSeat",
    null
  );
  const [whiteSeat, setWhiteSeat] = useSyncedState<Seat | null>(
    "whiteSeat",
    null
  );
  const [seatToFree, setSeatToFree] = useSyncedState<StoneStatus | null>(
    "seatToFree",
    null
  );

  const seats: Seats = {
    [TileStatus.Black]: blackSeat,
    [TileStatus.White]: whiteSeat,
  };
  const setSeat = {
    [TileStatus.Black]: setBlackSeat,
    [TileStatus.White]: setWhiteSeat,
  };
  const isPlaying =
    blackSeat !== null && whiteSeat !== null && game.turn !== null;

  // Ignore a move if the game has changed since the move was decided.
  const commitMove = (previousGame: Game, nextGame: Game) => {
    setGame((currentGame) =>
      currentGame.revision === previousGame.revision ? nextGame : currentGame
    );
  };

  const playCpuTurn = async (currentGame: Game, cpuStone: StoneStatus) => {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, CPU_MOVE_DELAY_MS);
    });
    const move = selectCpuMove(currentGame.tileStatuses, cpuStone);
    const nextGame =
      move && playMove(currentGame, move.rowIndex, move.colIndex);
    if (nextGame !== null) {
      commitMove(currentGame, nextGame);
    }
  };

  const playIfCpuTurn = async (currentGame: Game, currentSeats: Seats) => {
    const { turn } = currentGame;
    if (
      turn !== null &&
      currentSeats[turn]?.type === "Cpu" &&
      currentSeats[getOpponent(turn)] !== null
    ) {
      await playCpuTurn(currentGame, turn);
    }
  };

  const takeSeats = async (newSeats: Partial<Record<StoneStatus, Seat>>) => {
    for (const stone of [TileStatus.Black, TileStatus.White]) {
      const newSeat = newSeats[stone];
      if (newSeat !== undefined) {
        setSeat[stone]((currentSeat) => currentSeat ?? newSeat);
      }
    }
    setGame(game);
    await playIfCpuTurn(game, { ...seats, ...newSeats });
  };

  const getCurrentUser = (): User | null => {
    if (figma.currentUser === null) {
      figma.notify("Could not read your name. Please try again.");
    }
    return figma.currentUser;
  };

  const handleSit = async (stone: StoneStatus) => {
    const user = getCurrentUser();
    if (user !== null) {
      await takeSeats({ [stone]: createUserSeat(user) });
    }
  };

  const handlePlayCpu = async () => {
    if (blackSeat !== null) {
      await takeSeats({ [TileStatus.White]: CPU_SEAT });
      return;
    }
    if (whiteSeat !== null) {
      await takeSeats({ [TileStatus.Black]: CPU_SEAT });
      return;
    }
    const user = getCurrentUser();
    if (user !== null) {
      await takeSeats({
        [TileStatus.Black]: createUserSeat(user),
        [TileStatus.White]: CPU_SEAT,
      });
    }
  };

  const handleFreeSeat = () => {
    if (seatToFree !== null) {
      setSeat[seatToFree](null);
      setSeatToFree(null);
      setGame((currentGame) => ({
        ...currentGame,
        revision: createRevision(),
      }));
    }
  };

  const handleTileClick = async (rowIndex: number, colIndex: number) => {
    if (game.turn === null) {
      return;
    }
    const turnSeat = seats[game.turn];
    if (turnSeat?.type === "Cpu") {
      // Resume the CPU turn if the widget was closed before the CPU moved.
      await playCpuTurn(game, game.turn);
      return;
    }
    if (!isSeatOf(turnSeat, figma.currentUser)) {
      return;
    }
    const nextGame = playMove(game, rowIndex, colIndex);
    if (nextGame === null) {
      return;
    }
    commitMove(game, nextGame);
    await playIfCpuTurn(nextGame, seats);
  };

  const handleRematch = async () => {
    const newGame = createGame();
    setGame(newGame);
    setSeatToFree(null);
    await playIfCpuTurn(newGame, seats);
  };

  const handleChangeSeats = () => {
    setGame(createGame());
    setBlackSeat(null);
    setWhiteSeat(null);
    setSeatToFree(null);
  };

  return {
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
  };
};
