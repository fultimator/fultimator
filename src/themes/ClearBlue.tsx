import { createColorScheme } from "./createColorScheme";

const { light: lightClearBlue, dark: darkClearBlue } = createColorScheme({
  light: {
    palette: {
      primary: "#2d5f94",
      secondary: "#9fc8ea",
      ternary: "#edf5ff",
      quaternary: "#5f88b4",
      background: {
        default: "#dcecff",
        paper: "#f7fbff",
      },
      text: {
        primary: "#1f3044",
        secondary: "#3f5874",
      },
    },
  },
  dark: {
    palette: {
      primary: "#1b4f8a",
      secondary: "#4cc9ff",
      ternary: "#123a6e",
      quaternary: "#0c2a55",
      background: {
        default: "#0b2045",
        paper: "#103064",
      },
      text: {
        primary: "#f2f8ff",
        secondary: "#dbeaff",
      },
      success: "#98ee99",
      red: "#a71c22",
      cyan: "#0077b6",
      black: "#0e0f0f",
      error: "#ff8a95",
    },
    typography: {
      body2LineHeight: 1.43,
    },
  },
});

export { lightClearBlue, darkClearBlue };
