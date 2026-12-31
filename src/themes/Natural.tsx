import { createColorScheme } from "./createColorScheme";

const { light: lightNatural, dark: darkNatural } = createColorScheme({
  light: {
    palette: {
      primary: "#8d4c24",
      secondary: "#dccdc4",
      ternary: "#f4e0c1",
      quaternary: "#756449",
      background: {
        default: "#fdf6eb",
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
      primary: "#8d4c24",
      secondary: "#dccdc4",
      ternary: "#51370E",
      quaternary: "#756449",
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

export { lightNatural, darkNatural };
