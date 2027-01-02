/** @jsx figma.widget.h */

import { TileStatus } from "connectfive-core";
import { fitText } from "../fitText";
import type { StoneStatus } from "../game";
import { getSeatName, type Seat } from "../seat";
import { COLOR, createShadow, NAME_FONT, TEXT_FONT } from "../theme";
import { Avatar } from "./Avatar";
import { Label } from "./Label";

const { widget } = figma;
const { Ellipse, Frame, Rectangle } = widget;

interface PlayerSeatProps {
  stone: StoneStatus;
  seat: Seat | null;
  canSit: boolean;
  isHighlighted: boolean;
  statusText: string;
  onClick?: () => Promise<void> | void;
}

const WIDTH = 158;
const HEIGHT = 210;
const CUSHION_CENTER = 66;
const AVATAR_SIZE = 90;
const RING_SIZE = 96;
const EMPTY_SIZE = 88.8;
const PLUS_LENGTH = 37;
const PLUS_WIDTH = 5;

const EmptySeat = ({ y }: { y: number }) => (
  <Frame
    name="Empty seat"
    x={(WIDTH - EMPTY_SIZE) / 2 - 2}
    y={y - EMPTY_SIZE / 2 - 2}
    width={EMPTY_SIZE + 4}
    height={EMPTY_SIZE + 4}
  >
    <Ellipse
      x={2}
      y={2}
      width={EMPTY_SIZE}
      height={EMPTY_SIZE}
      fill={{ type: "solid", color: COLOR.cream, opacity: 0.14 }}
      stroke={COLOR.cream}
      strokeWidth={3}
      strokeAlign="center"
      strokeDashPattern={[9, 7]}
    />
    <Rectangle
      x={(EMPTY_SIZE + 4 - PLUS_LENGTH) / 2}
      y={(EMPTY_SIZE + 4 - PLUS_WIDTH) / 2}
      width={PLUS_LENGTH}
      height={PLUS_WIDTH}
      cornerRadius={PLUS_WIDTH / 2}
      fill={COLOR.cream}
    />
    <Rectangle
      x={(EMPTY_SIZE + 4 - PLUS_WIDTH) / 2}
      y={(EMPTY_SIZE + 4 - PLUS_LENGTH) / 2}
      width={PLUS_WIDTH}
      height={PLUS_LENGTH}
      cornerRadius={PLUS_WIDTH / 2}
      fill={COLOR.cream}
    />
  </Frame>
);

export const PlayerSeat = ({
  stone,
  seat,
  canSit,
  isHighlighted,
  statusText,
  onClick,
}: PlayerSeatProps) => {
  const isBlack = stone === TileStatus.Black;
  const cushionY = isBlack ? HEIGHT - CUSHION_CENTER : CUSHION_CENTER;
  const plateOffset = statusText === "" ? 100 : 110;
  const plateY = isBlack ? cushionY - plateOffset : cushionY + plateOffset;
  const plateHeight = statusText === "" ? 46 : 66;
  const textColor = isHighlighted ? COLOR.cream : COLOR.ink;
  const fallbackName = isBlack ? "Black" : "White";
  const name = fitText(
    canSit ? "Sit here" : seat === null ? fallbackName : getSeatName(seat),
    23,
    WIDTH - (isHighlighted ? 20 : 4)
  );

  return (
    <Frame
      name={`${fallbackName} player`}
      x={isBlack ? 819 : 23}
      y={isBlack ? 432 : 22}
      width={WIDTH}
      height={HEIGHT}
      overflow="visible"
      cornerRadius={6}
      fill={{ r: 1, g: 1, b: 1, a: 0.01 }}
      hoverStyle={onClick && { fill: { r: 1, g: 1, b: 1, a: 0.22 } }}
      tooltip={onClick && !canSit ? "Free this seat" : undefined}
      onClick={onClick}
    >
      {canSit && <EmptySeat y={cushionY} />}
      {seat !== null && (
        <Ellipse
          x={(WIDTH - RING_SIZE) / 2}
          y={cushionY - RING_SIZE / 2}
          width={RING_SIZE}
          height={RING_SIZE}
          fill="#F4EDDC"
        />
      )}
      {seat !== null && (
        <Avatar
          seat={seat}
          x={(WIDTH - AVATAR_SIZE) / 2}
          y={cushionY - AVATAR_SIZE / 2}
          size={AVATAR_SIZE}
        />
      )}
      {isHighlighted && (
        <Rectangle
          y={plateY - plateHeight / 2}
          width={WIDTH}
          height={plateHeight}
          cornerRadius={2}
          fill={COLOR.ink}
          effect={createShadow(2.5)}
        />
      )}
      <Label
        y={statusText === "" ? plateY : plateY - 12}
        width={WIDTH}
        fill={textColor}
        fontFamily={NAME_FONT}
        fontSize={name.fontSize}
        fontWeight={700}
      >
        {name.text}
      </Label>
      {statusText !== "" && (
        <Label
          y={plateY + 17}
          width={WIDTH}
          fill={textColor}
          fontFamily={TEXT_FONT}
          fontSize={18}
          fontWeight={700}
        >
          {statusText}
        </Label>
      )}
    </Frame>
  );
};
