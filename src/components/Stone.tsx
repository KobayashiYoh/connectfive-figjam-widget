/** @jsx figma.widget.h */

const { widget } = figma;
const { Ellipse } = widget;

interface StoneProps {
  isBlack: boolean;
}

const SIZE = 37;
const OFFSET = 1.5;

const toGradient = (
  center: { x: number; y: number },
  stops: [position: number, hex: string][]
): WidgetJSX.GradientPaint => ({
  type: "gradient-radial",
  gradientHandlePositions: [
    center,
    { x: center.x + 0.8, y: center.y },
    { x: center.x, y: center.y + 0.8 },
  ],
  gradientStops: stops.map(([position, hex]) => ({
    position,
    color: {
      r: parseInt(hex.slice(1, 3), 16) / 255,
      g: parseInt(hex.slice(3, 5), 16) / 255,
      b: parseInt(hex.slice(5, 7), 16) / 255,
      a: 1,
    },
  })),
});

const BLACK_FACE = toGradient({ x: 0.36, y: 0.3 }, [
  [0, "#55565A"],
  [0.5, "#2A2A2C"],
  [1, "#151516"],
]);
const WHITE_FACE = toGradient({ x: 0.38, y: 0.32 }, [
  [0, "#FFFEFA"],
  [0.65, "#F1ECE0"],
  [1, "#D0C8B7"],
]);

/** The shadow is a plain ellipse, because up to 225 blurred shadows would be slow to render. */
export const StoneShadow = () => (
  <Ellipse
    x={OFFSET + 1.5}
    y={OFFSET + 2.6}
    width={SIZE}
    height={SIZE}
    fill={{ r: 0.196, g: 0.118, b: 0.02, a: 0.36 }}
  />
);

export const Stone = ({ isBlack }: StoneProps) => (
  <Ellipse
    name={isBlack ? "Black stone" : "White stone"}
    x={OFFSET}
    y={OFFSET}
    width={SIZE}
    height={SIZE}
    fill={isBlack ? BLACK_FACE : WHITE_FACE}
  />
);
