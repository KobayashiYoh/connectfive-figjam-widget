/** @jsx figma.widget.h */

const { widget } = figma;
const { Text } = widget;

interface LabelProps {
  children?: string;
  y: number;
  width: number;
  x?: number;
  align?: "left" | "center";
  fill: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: WidgetJSX.FontWeightNumerical;
}

/** A line of text whose vertical center is at `y`. */
export const Label = ({
  children,
  y,
  width,
  x = 0,
  align = "center",
  fontSize,
  ...textProps
}: LabelProps) => {
  const lineHeight = Math.ceil(fontSize * 1.5);
  return (
    <Text
      x={x}
      y={y - lineHeight / 2}
      width={width}
      height={lineHeight}
      lineHeight={lineHeight}
      horizontalAlignText={align}
      verticalAlignText="center"
      truncate={1}
      fontSize={fontSize}
      {...textProps}
    >
      {children}
    </Text>
  );
};
