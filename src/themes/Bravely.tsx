import { createColorScheme } from "./createColorScheme";

const { light: lightBravely, dark: darkBravely } = createColorScheme({
  light: {
    palette: {
      primary: "#765f43",
      secondary: "#dccdc4",
      ternary: "#fff3ec",
      quaternary: "#756449",
      background: {
        default: "#fdf3eb",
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
      primary: "#765f43",
      secondary: "#dccdc4",
      ternary: "#3E1700",
      quaternary: "#756449",
      background: {
        default: "#121212",
        paper: "#1e1e1e",
      },
      text: {
        primary: "#e0e0e0",
        secondary: "#b0b0b0",
      },
    },
  },
});

export { lightBravely, darkBravely };
