import { createColorScheme } from "./createColorScheme";

const MIDNIGHT_BLUE_TYPOGRAPHY = {
  headingFontFamily: ['"PFU Sans Narrow"', "sans-serif"].join(","),
  headingSizes: {
    h2: { fontSize: "1.2em", lineHeight: 1.5 },
    h3: { fontSize: "1.05em", lineHeight: 1.5 },
    h4: { fontSize: "1em", lineHeight: 1.5 },
    h5: { fontSize: "0.83em", lineHeight: 1.5 },
    h6: { fontSize: "0.75em", lineHeight: 1.5 },
  },
};

const { light: lightMidnightBlue, dark: darkMidnightBlue } = createColorScheme({
  light: {
    palette: {
      primary: "#31459a",
      secondary: "#4f65ba",
      ternary: "#d3d9ff",
      quaternary: "#141f63",
      accent: "#9a6d00",
      background: {
        default: "#c8d0ff",
        paper: "#e8ecff",
      },
      text: {
        primary: "#111a4a",
        secondary: "#2f3f78",
      },
    },
    typography: MIDNIGHT_BLUE_TYPOGRAPHY,
  },
  dark: {
    palette: {
      primary: "#0b2699",
      secondary: "#3b66e8",
      ternary: "#061466",
      quaternary: "#03093d",
      accent: "#f5d76e",
      background: {
        default: "#020526",
        paper: "#07186e",
      },
      divider: "rgba(190, 210, 248, 0.7)",
      text: {
        primary: "#ffffff",
        secondary: "#b8d4ff",
      },
      red: "#a71c22",
      cyan: "#008bbf",
      error: "#ff6b7a",
    },
    typography: MIDNIGHT_BLUE_TYPOGRAPHY,
  },
});

export { lightMidnightBlue, darkMidnightBlue };
