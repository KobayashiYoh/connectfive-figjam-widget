import { getText, mountWidget, switchUser, type TestUser } from "./widgetMock";

export type Cell = [rowIndex: number, colIndex: number];
export type Stone = "black" | "white";

const boardSize = 15;
const playerNames = { black: "Black player", white: "White player" };
const stoneNames = { black: "Black stone", white: "White stone" };
const stones: Stone[] = ["black", "white"];

/** Keeps the names and wording of the UI in one place, so that a redesign only needs changes here. */
export const startWidget = async (savedState?: Record<string, unknown>) => {
  const widget = await mountWidget(savedState);

  const getTile = ([row, col]: Cell) => widget.getByName(`Tile ${row}-${col}`);

  const getStone = (cell: Cell): Stone | null => {
    const tile = getTile(cell);
    return (
      stones.find(
        (stone) => widget.findAllByName(stoneNames[stone], tile).length > 0
      ) ?? null
    );
  };

  const getCells = (isIncluded: (cell: Cell) => boolean): Cell[] => {
    const cells: Cell[] = [];
    for (let row = 1; row <= boardSize; row++) {
      for (let col = 1; col <= boardSize; col++) {
        if (isIncluded([row, col])) {
          cells.push([row, col]);
        }
      }
    }
    return cells;
  };

  const getMarked = (name: string) =>
    getCells((cell) => widget.findAllByName(name, getTile(cell)).length > 0);

  const getPlayer = (stone: Stone) => widget.getByName(playerNames[stone]);
  const getPlayerText = (stone: Stone) => getText(getPlayer(stone));
  const getPanelText = (name: string) =>
    widget.findAllByName(name).map(getText).join("");

  return {
    state: widget.state,
    getStone,
    getStones: (stone: Stone) => getCells((cell) => getStone(cell) === stone),
    getLastMove: () => getMarked("Last move"),
    getWinningStones: () => getMarked("Winning stone"),
    getPlayer,
    getPlayerText,
    getPhotos: (stone: Stone) =>
      widget.findAllByName("Photo", getPlayer(stone)).map((n) => n.props.src),
    getInitials: (stone: Stone) =>
      widget.findAllByName("Initial", getPlayer(stone)).map(getText),
    isTurnOf: (stone: Stone) =>
      /To move|Thinking…/.test(getPlayerText(stone)),
    getPrompt: () => getPanelText("Prompt"),
    getResult: () => getPanelText("Result"),
    getTile,
    clickTile: (cell: Cell) => widget.click(getTile(cell)),
    clickPlayer: (stone: Stone) => widget.click(getPlayer(stone)),
    clickButton: widget.clickText,
    sitAs: (user: TestUser | null, stone: Stone) => {
      switchUser(user);
      return widget.click(getPlayer(stone));
    },
    moveAs: (user: TestUser | null, cell: Cell) => {
      switchUser(user);
      return widget.click(getTile(cell));
    },
  };
};

export type Game = Awaited<ReturnType<typeof startWidget>>;
