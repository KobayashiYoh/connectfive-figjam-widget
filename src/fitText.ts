const MIN_SCALE = 0.78;

// Widths of the heading font. The widget API cannot measure text.
const estimateWidth = (text: string, fontSize: number): number =>
  [...text].reduce((width, character) => {
    if (character.charCodeAt(0) > 255) {
      return width + 1;
    }
    if (/[mwMW]/.test(character)) {
      return width + 1;
    }
    if (/[A-Z]/.test(character)) {
      return width + 0.8;
    }
    return width + (/[Iijl .,]/.test(character) ? 0.33 : 0.66);
  }, 0) * fontSize;

/** Shrinks a long name a little before cutting it off. */
export const fitText = (
  text: string,
  maxFontSize: number,
  maxWidth: number,
  minScale = MIN_SCALE
): { text: string; fontSize: number } => {
  const scale = Math.min(1, maxWidth / estimateWidth(text, maxFontSize));
  const fontSize = maxFontSize * Math.max(minScale, scale);
  if (scale >= minScale) {
    return { text, fontSize };
  }
  const characters = [...text];
  while (estimateWidth(`${characters.join("")}…`, fontSize) > maxWidth) {
    characters.pop();
  }
  return { text: `${characters.join("").trimEnd()}…`, fontSize };
};
