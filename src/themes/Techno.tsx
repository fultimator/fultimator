import { createColorScheme } from "./createColorScheme";

const { light: lightTechno, dark: darkTechno } = createColorScheme({
  light: {
    palette: {
      primary: "#406376",
      secondary: "#879da9",
      ternary: "#eaf0f4",
      quaternary: "#2f4f4f",
      background: {
        default: "#e0e6e9",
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
      primary: "#406376",
      secondary: "#879da9",
      ternary: "#212425",
      quaternary: "#1A1D1E",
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

export { lightTechno, darkTechno };
