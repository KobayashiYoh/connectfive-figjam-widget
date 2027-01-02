/** @jsx figma.widget.h */

import { COLOR, TEXT_FONT } from "../theme";

const { widget } = figma;
const { AutoLayout, Text } = widget;

interface ButtonProps {
  label: string;
  x: number;
  y: number;
  width: number;
  isPrimary?: boolean;
  onClick: () => Promise<void> | void;
}

export const Button = ({
  label,
  x,
  y,
  width,
  isPrimary = true,
  onClick,
}: ButtonProps) => (
  <AutoLayout
    name={`Button ${label}`}
    onClick={onClick}
    x={x}
    y={y}
    width={width}
    height={48}
    horizontalAlignItems="center"
    verticalAlignItems="center"
    cornerRadius={3}
    fill={isPrimary ? COLOR.ink : COLOR.paper}
    stroke={COLOR.ink}
    strokeWidth={1.8}
    hoverStyle={{ fill: isPrimary ? COLOR.inkHover : COLOR.paperHover }}
  >
    <Text
      fill={isPrimary ? COLOR.cream : COLOR.ink}
      fontFamily={TEXT_FONT}
      fontSize={20}
      fontWeight={700}
    >
      {label}
    </Text>
  </AutoLayout>
);
