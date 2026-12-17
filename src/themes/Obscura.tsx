import { createColorScheme } from "./createColorScheme";

const { light: lightObscura, dark: darkObscura } = createColorScheme({
  light: {
    palette: {
      primary: "#1B1F47",
      secondary: "#9176AC",
      ternary: "#E1E7FF",
      quaternary: "#4C5D8B",
      background: {
        default: "#D9E3FF",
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
      primary: "#1B1F47",
      secondary: "#9176AC",
      ternary: "#202325",
      quaternary: "#4C5D8B",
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

export { lightObscura, darkObscura };
