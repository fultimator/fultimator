import { createColorScheme } from "./createColorScheme";

const { light: lightHigh, dark: darkHigh } = createColorScheme({
  light: {
    palette: {
      primary: "#861628",
      secondary: "#cd9c9f",
      ternary: "#fdeae1",
      quaternary: "#a24b4d",
      background: {
        default: "#fef3ee",
        paper: "#ffffff",
      },
      text: {
        primary: "#333333",
        secondary: "#555555",
      },
    },
  },
  dark: {
    palette: {
      primary: "#6B1220",
      secondary: "#725759",
      ternary: "#421804",
      quaternary: "#a24b4d",
      background: {
        default: "#1a1a1a",
        paper: "#1e1e1e",
      },
      text: {
        primary: "#e0e0e0",
        secondary: "#b0b0b0",
      },
    },
  },
});

export { lightHigh, darkHigh };
