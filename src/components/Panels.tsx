/** @jsx figma.widget.h */

import { fitText } from "../fitText";
import { getSeatName, type Seat } from "../seat";
import {
  COLOR,
  createShadow,
  NAME_FONT,
  SCREEN_WIDTH,
  TEXT_FONT,
} from "../theme";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import { Label } from "./Label";

const { widget } = figma;
const { Frame } = widget;

interface PanelButton {
  label: string;
  onClick: () => Promise<void> | void;
}

const PROMPT_WIDTH = 450;
const PROMPT_HEIGHT = 184;
const RESULT_WIDTH = 520;
const RESULT_HEIGHT = 156;
const RESULT_AVATAR_SIZE = 108;
const RESULT_TEXT_X = 160;

interface PromptPanelProps {
  centerY: number;
  title: string;
  description: string;
  buttons: PanelButton[];
}

export const PromptPanel = ({
  centerY,
  title,
  description,
  buttons,
}: PromptPanelProps) => {
  const buttonWidth = buttons.length > 1 ? 168 : 210;
  return (
    <Frame
      name="Prompt"
      x={(SCREEN_WIDTH - PROMPT_WIDTH) / 2}
      y={centerY - PROMPT_HEIGHT / 2}
      width={PROMPT_WIDTH}
      height={PROMPT_HEIGHT}
      cornerRadius={3}
      fill={COLOR.paper}
      effect={createShadow(20)}
    >
      <Label
        y={40}
        width={PROMPT_WIDTH}
        fill={COLOR.ink}
        fontFamily={NAME_FONT}
        fontSize={29}
        fontWeight={800}
      >
        {title}
      </Label>
      <Label
        y={77}
        width={PROMPT_WIDTH}
        fill={COLOR.mutedInk}
        fontFamily={TEXT_FONT}
        fontSize={18}
        fontWeight={500}
      >
        {description}
      </Label>
      {buttons.map(({ label, onClick }, index) => (
        <Button
          key={label}
          label={label}
          x={
            (PROMPT_WIDTH - buttonWidth) / 2 +
            (index - (buttons.length - 1) / 2) * 184
          }
          y={114}
          width={buttonWidth}
          isPrimary={index === 0}
          onClick={onClick}
        />
      ))}
    </Frame>
  );
};

interface ResultPanelProps {
  centerY: number;
  winnerSeat: Seat | null;
  winnerLabel: string | null;
  description: string;
  buttons: PanelButton[];
}

export const ResultPanel = ({
  centerY,
  winnerSeat,
  winnerLabel,
  description,
  buttons,
}: ResultPanelProps) => {
  const winnerName =
    winnerSeat === null ? winnerLabel : getSeatName(winnerSeat);
  const title = fitText(winnerName ?? "Draw", 31, 250);
  const buttonWidths = buttons.length > 1 ? [124, 172] : [172];
  const contentWidth = buttonWidths.reduce((sum, width) => sum + width + 12, -12);
  const contentX =
    winnerSeat === null ? (RESULT_WIDTH - contentWidth) / 2 : RESULT_TEXT_X;
  const textPosition =
    winnerSeat === null
      ? ({ x: 0, width: RESULT_WIDTH, align: "center" } as const)
      : ({
          x: RESULT_TEXT_X,
          width: RESULT_WIDTH - RESULT_TEXT_X,
          align: "left",
        } as const);

  return (
    <Frame
      name="Result"
      x={(SCREEN_WIDTH - RESULT_WIDTH) / 2}
      y={centerY - RESULT_HEIGHT / 2}
      width={RESULT_WIDTH}
      height={RESULT_HEIGHT}
      cornerRadius={3}
      fill={COLOR.paper}
      effect={createShadow(20)}
    >
      {winnerSeat !== null && (
        <Avatar
          seat={winnerSeat}
          x={28}
          y={(RESULT_HEIGHT - RESULT_AVATAR_SIZE) / 2}
          size={RESULT_AVATAR_SIZE}
        />
      )}
      <Label
        {...textPosition}
        y={34}
        fill={COLOR.ink}
        fontFamily={NAME_FONT}
        fontSize={title.fontSize}
        fontWeight={800}
      >
        {winnerName === null ? title.text : `${title.text} wins`}
      </Label>
      <Label
        {...textPosition}
        y={69}
        fill={COLOR.mutedInk}
        fontFamily={TEXT_FONT}
        fontSize={18}
        fontWeight={500}
      >
        {description}
      </Label>
      {buttons.map(({ label, onClick }, index) => (
        <Button
          key={label}
          label={label}
          x={contentX + (index === 0 ? 0 : buttonWidths[0] + 12)}
          y={94}
          width={buttonWidths[index]}
          isPrimary={index === 0}
          onClick={onClick}
        />
      ))}
    </Frame>
  );
};
