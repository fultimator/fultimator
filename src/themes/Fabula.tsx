import { createColorScheme } from "./createColorScheme";

const { light: lightFabula, dark: darkFabula } = createColorScheme({
  light: {
    palette: {
      primary: "#2b4b42",
      secondary: "#85C3B1",
      ternary: "#e9f3ea",
      quaternary: "#47645b",
      background: {
        default: "#e2f3ee",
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
      primary: "#2b4b42",
      secondary: "#85C3B1",
      ternary: "#192E20",
      quaternary: "#47645b",
      background: {
        default: "#1a1a1a",
        paper: "#1e1e1e",
      },
      text: {
        primary: "#e0e0e0",
        secondary: "#b0b0b0",
      },
      red: "#A71C22",
      cyan: "#008BBF",
      black: "#0E0F0F",
    },
    typography: {
      body2LineHeight: 1.43,
    },
  },
});

export { lightFabula, darkFabula };
