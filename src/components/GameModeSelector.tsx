/** @jsx figma.widget.h */

import type { GameMode } from "connectfive-core";

const { widget } = figma;
const { AutoLayout, Text } = widget;

interface GameModeSelectorProps {
  gameMode: GameMode;
  height: number;
  onSelect: (gameMode: GameMode) => void;
}

const gameModeOptions: { gameMode: GameMode; label: string }[] = [
  { gameMode: "two-player", label: "2 Players" },
  { gameMode: "cpu", label: "vs CPU" },
];

export const GameModeSelector = ({
  gameMode,
  height,
  onSelect,
}: GameModeSelectorProps) => {
  return (
    <AutoLayout direction="horizontal" spacing={8}>
      {gameModeOptions.map((option) => {
        const isSelected = option.gameMode === gameMode;
        return (
          <AutoLayout
            key={option.gameMode}
            onClick={() => onSelect(option.gameMode)}
            horizontalAlignItems="center"
            verticalAlignItems="center"
            fill={isSelected ? "#A052FE" : "#FFFFFF"}
            stroke="#A052FE"
            cornerRadius={8}
            padding={16}
            height={height}
          >
            <Text fill={isSelected ? "#FFFFFF" : "#A052FE"}>
              {option.label}
            </Text>
          </AutoLayout>
        );
      })}
    </AutoLayout>
  );
};
