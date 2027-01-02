/** @jsx figma.widget.h */

import type { Seat } from "../seat";
import { INITIAL_FONT, JAPANESE_INITIAL_FONT } from "../theme";

const { widget } = figma;
const { AutoLayout, Ellipse, Frame, Image, Rectangle, Text } = widget;

interface AvatarProps {
  seat: Seat;
  x: number;
  y: number;
  size: number;
}

const CPU_LINES = [0.32, 0.68];

const CpuAvatar = ({ x, y, size }: Omit<AvatarProps, "seat">) => {
  const lineWidth = size * 0.035;
  const line = { type: "solid", color: "#EFE9DB", opacity: 0.55 } as const;
  return (
    <Frame
      name="CPU avatar"
      x={x}
      y={y}
      width={size}
      height={size}
      cornerRadius={size / 2}
      fill="#57534A"
    >
      {CPU_LINES.map((ratio) => (
        <Rectangle
          key={`column-${ratio}`}
          x={size * ratio - lineWidth / 2}
          width={lineWidth}
          height={size}
          fill={line}
        />
      ))}
      {CPU_LINES.map((ratio) => (
        <Rectangle
          key={`row-${ratio}`}
          y={size * ratio - lineWidth / 2}
          width={size}
          height={lineWidth}
          fill={line}
        />
      ))}
      <Ellipse
        x={size * 0.545}
        y={size * 0.185}
        width={size * 0.27}
        height={size * 0.27}
        fill="#F6F1E5"
      />
    </Frame>
  );
};

export const Avatar = ({ seat, x, y, size }: AvatarProps) => {
  if (seat.type === "Cpu") {
    return <CpuAvatar x={x} y={y} size={size} />;
  }
  const initial = [...seat.name][0] ?? "?";
  return (
    <AutoLayout
      name="Avatar"
      x={x}
      y={y}
      width={size}
      height={size}
      cornerRadius={size / 2}
      fill={seat.color}
      horizontalAlignItems="center"
      verticalAlignItems="center"
    >
      <Text
        name="Initial"
        fill="#FFFFFF"
        fontFamily={
          initial.charCodeAt(0) > 0x2fff ? JAPANESE_INITIAL_FONT : INITIAL_FONT
        }
        fontSize={size * 0.58}
        fontWeight={700}
      >
        {initial}
      </Text>
      {seat.photoUrl !== null && (
        <Image
          name="Photo"
          positioning="absolute"
          x={0}
          y={0}
          src={seat.photoUrl}
          width={size}
          height={size}
          cornerRadius={size / 2}
        />
      )}
    </AutoLayout>
  );
};
