const MIN_SCALE = 0.78;

const estimateWidth = (text: string, fontSize: number): number =>
  [...text].reduce((width, character) => {
    if (character.charCodeAt(0) > 255) {
      return width + 1;
    }
    if (/[A-Zmw]/.test(character)) {
      return width + 0.7;
    }
    return width + (/[il .,]/.test(character) ? 0.3 : 0.56);
  }, 0) * fontSize;

/** Shrinks a long name a little before cutting it off. */
export const fitText = (
  text: string,
  maxFontSize: number,
  maxWidth: number
): { text: string; fontSize: number } => {
  const scale = Math.min(1, maxWidth / estimateWidth(text, maxFontSize));
  const fontSize = maxFontSize * Math.max(MIN_SCALE, scale);
  if (scale >= MIN_SCALE) {
    return { text, fontSize };
  }
  const characters = [...text];
  while (estimateWidth(`${characters.join("")}…`, fontSize) > maxWidth) {
    characters.pop();
  }
  return { text: `${characters.join("").trimEnd()}…`, fontSize };
};
