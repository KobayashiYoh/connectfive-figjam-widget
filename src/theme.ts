export const SCREEN_WIDTH = 1000;
export const SCREEN_HEIGHT = 664;
export const BACKGROUND_HEIGHT = 836;
export const TILE_SIZE = 40;
export const BOARD_PADDING = 32;
export const BOARD_LENGTH = TILE_SIZE * 14 + BOARD_PADDING * 2;
export const BOARD_X = (SCREEN_WIDTH - BOARD_LENGTH) / 2;
export const BOARD_Y = 12;

export const COLOR = {
  ink: "#2A2118",
  inkHover: "#45382B",
  cream: "#F8F1E0",
  paper: "#FAF5E8",
  paperHover: "#EFE6D0",
  mutedInk: "#5D5140",
  line: "#3D2811",
  lastMove: "#F6F1E5",
  win: "#B5351F",
};

export const NAME_FONT = "Shippori Mincho B1";
export const TEXT_FONT = "Zen Kaku Gothic New";
export const INITIAL_FONT = "Inter";
export const JAPANESE_INITIAL_FONT = "Noto Sans JP";

/** The light comes from the top left, so higher objects cast a longer and softer shadow. */
export const createShadow = (height: number): WidgetJSX.Effect => ({
  type: "drop-shadow",
  color: { r: 0.227, g: 0.165, b: 0.055, a: height > 12 ? 0.34 : 0.38 },
  offset: { x: height * 0.45, y: height * 0.7 },
  blur: height * 0.6,
});
