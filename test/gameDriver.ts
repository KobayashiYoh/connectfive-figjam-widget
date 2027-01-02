import { getText, mountWidget } from "./widgetMock";

export type Cell = [rowIndex: number, colIndex: number];
export type Stone = "black" | "white";

const boardSize = 15;
const stones: Stone[] = ["black", "white"];

/** Keeps the names and wording of the UI in one place, so that a redesign only needs changes here. */
export const startGame = async (savedState?: Record<string, unknown>) => {
  const widget = await mountWidget(savedState);

  const getTile = ([row, col]: Cell) => widget.getByName(`tile-${row}-${col}`);

  const getStone = (cell: Cell): Stone | null => {
    const tile = getTile(cell);
    return (
      stones.find(
        (stone) => widget.findAllByName(`stone-${stone}`, tile).length > 0
      ) ?? null
    );
  };

  const getStones = (stone: Stone): Cell[] => {
    const cells: Cell[] = [];
    for (let row = 1; row <= boardSize; row++) {
      for (let col = 1; col <= boardSize; col++) {
        if (getStone([row, col]) === stone) {
          cells.push([row, col]);
        }
      }
    }
    return cells;
  };

  const getPlayerText = (stone: Stone) =>
    getText(widget.getByName(`player-${stone}`));

  const play = async (...cells: Cell[]) => {
    for (const cell of cells) {
      await widget.click(getTile(cell));
    }
  };

  return {
    play,
    getStone,
    getStones,
    getPlayerText,
    isTurnOf: (stone: Stone) => getPlayerText(stone).includes("Your turn"),
    canSelectMode: () => widget.findText("vs CPU") !== undefined,
    selectCpuMode: () => widget.clickText("vs CPU"),
    selectTwoPlayerMode: () => widget.clickText("2 Players"),
    canContinue: () => widget.findText("Continue") !== undefined,
    continueGame: () => widget.clickText("Continue"),
  };
};
