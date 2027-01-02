/** @jsx figma.widget.h */

import { TileStatus } from "connectfive-core";
import { isStone } from "../game";
import { COLOR, TILE_SIZE } from "../theme";
import { Stone, StoneShadow } from "./Stone";

const { widget } = figma;
const { Ellipse, Frame } = widget;

interface TileProps {
  status: TileStatus;
  rowIndex: number;
  colIndex: number;
  x: number;
  y: number;
  canPlace: boolean;
  isLastMove: boolean;
  isWinning: boolean;
  onClick?: (rowIndex: number, colIndex: number) => Promise<void>;
}

const LAST_MOVE_SIZE = 10;

export const Tile = ({
  status,
  rowIndex,
  colIndex,
  x,
  y,
  canPlace,
  isLastMove,
  isWinning,
  onClick,
}: TileProps) => (
  <Frame
    name={`Tile ${rowIndex}-${colIndex}`}
    x={x}
    y={y}
    width={TILE_SIZE}
    height={TILE_SIZE}
    overflow="visible"
    cornerRadius={TILE_SIZE / 2}
    fill={{ r: 1, g: 1, b: 1, a: 0.01 }}
    hoverStyle={canPlace ? { fill: { r: 1, g: 1, b: 1, a: 0.4 } } : undefined}
    onClick={onClick && (() => onClick(rowIndex, colIndex))}
  >
    {isStone(status) && <StoneShadow />}
    {isStone(status) && <Stone isBlack={status === TileStatus.Black} />}
    {isLastMove && (
      <Ellipse
        name="Last move"
        x={(TILE_SIZE - LAST_MOVE_SIZE) / 2}
        y={(TILE_SIZE - LAST_MOVE_SIZE) / 2}
        width={LAST_MOVE_SIZE}
        height={LAST_MOVE_SIZE}
        fill={status === TileStatus.Black ? COLOR.lastMove : COLOR.ink}
      />
    )}
    {isWinning && (
      <Ellipse
        name="Winning stone"
        width={TILE_SIZE}
        height={TILE_SIZE}
        stroke={COLOR.win}
        strokeWidth={3.5}
        strokeAlign="center"
      />
    )}
  </Frame>
);
