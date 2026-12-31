import { createColorScheme } from "./createColorScheme";

const { light: lightNoir, dark: darkNoir } = createColorScheme({
  light: {
    palette: {
      primary: "#1f1f1f",
      secondary: "#4a4a4a",
      ternary: "#f0f0f0",
      quaternary: "#2f2f2f",
      background: {
        default: "#dcdcdc",
        paper: "#f7f7f7",
      },
      text: {
        primary: "#1a1a1a",
        secondary: "#353535",
      },
    },
  },
  dark: {
    palette: {
      primary: "#0f0f0f",
      secondary: "#2b2b2b",
      ternary: "#070707",
      quaternary: "#4d4d4d",
      background: {
        default: "#000000",
        paper: "#050505",
      },
      text: {
        primary: "#f2f2f2",
        secondary: "#cdcdcd",
      },
    },
  },
});

export { lightNoir, darkNoir };
