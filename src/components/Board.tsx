/** @jsx figma.widget.h */

import type { Position } from "connectfive-core";
import { type Game, isStone } from "../game";
import {
  BOARD_LENGTH,
  BOARD_PADDING,
  BOARD_X,
  BOARD_Y,
  COLOR,
  TILE_SIZE,
} from "../theme";
import { Tile } from "./Tile";

const { widget } = figma;
const { Frame, SVG } = widget;

interface BoardProps {
  game: Game;
  isHumanTurn: boolean;
  winningTiles: Position[];
  onTileClick?: (rowIndex: number, colIndex: number) => Promise<void>;
}

const START = BOARD_PADDING;
const END = BOARD_LENGTH - BOARD_PADDING;
const TILE_COUNT = 15;
const DOTS = [
  [4, 4],
  [4, 12],
  [8, 8],
  [12, 4],
  [12, 12],
];

const toCenter = (index: number) => START + (index - 1) * TILE_SIZE;
const innerLines = Array.from({ length: TILE_COUNT - 2 }, (_, i) =>
  toCenter(i + 2)
)
  .map((at) => `M${at} ${START}V${END}M${START} ${at}H${END}`)
  .join("");
const dots = DOTS.map(
  ([row, col]) =>
    `<circle cx="${toCenter(col)}" cy="${toCenter(row)}" r="4" fill="${
      COLOR.line
    }"/>`
).join("");
const GRID_IMAGE = `<svg width="${BOARD_LENGTH}" height="${BOARD_LENGTH}" viewBox="0 0 ${BOARD_LENGTH} ${BOARD_LENGTH}" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="${innerLines}" stroke="${
  COLOR.line
}" stroke-width="1.1"/><path d="M${START} ${START}H${END}V${END}H${START}Z" stroke="${
  COLOR.line
}" stroke-width="2"/>${dots}</svg>`;

const isAt = (
  position: Position | null,
  rowIndex: number,
  colIndex: number
): boolean =>
  position?.rowIndex === rowIndex && position.colIndex === colIndex;

export const Board = ({
  game,
  isHumanTurn,
  winningTiles,
  onTileClick,
}: BoardProps) => {
  const tiles = [];
  for (let row = 1; row <= TILE_COUNT; row++) {
    for (let col = 1; col <= TILE_COUNT; col++) {
      const status = game.tileStatuses[row][col];
      const isWinning = winningTiles.some((tile) => isAt(tile, row, col));
      tiles.push(
        <Tile
          key={`${row}-${col}`}
          status={status}
          rowIndex={row}
          colIndex={col}
          x={toCenter(col) - TILE_SIZE / 2}
          y={toCenter(row) - TILE_SIZE / 2}
          canPlace={isHumanTurn && !isStone(status)}
          isLastMove={winningTiles.length === 0 && isAt(game.lastMove, row, col)}
          isWinning={isWinning}
          onClick={onTileClick}
        />
      );
    }
  }

  return (
    <Frame
      name="Board"
      x={BOARD_X}
      y={BOARD_Y}
      width={BOARD_LENGTH}
      height={BOARD_LENGTH}
    >
      <SVG name="Grid" src={GRID_IMAGE} />
      {tiles}
    </Frame>
  );
};
