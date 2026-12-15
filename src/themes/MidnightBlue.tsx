import { createTheme } from "@mui/material/styles";
import { PaletteOptions } from "@mui/material/styles";
import { createThemeComponents } from "./themeComponentFactory";

// Light Mode Theme
const lightMidnightBlue = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#31459a",
    },
    secondary: {
      main: "#4f65ba",
    },
    ternary: {
      main: "#d3d9ff",
    },
    quaternary: {
      main: "#141f63",
    },
    accent: {
      main: "#9a6d00",
    },
    background: {
      default: "#c8d0ff",
      paper: "#e8ecff",
    },
    text: {
      primary: "#111a4a",
      secondary: "#2f3f78",
    },
    red: {
      main: "#d1232a",
    },
    cyan: {
      main: "#00aeef",
    },
    black: {
      main: "#000000",
    },
    white: {
      main: "#ffffff",
    },
    purple: {
      main: "#794a75",
    },
    error: {
      main: "#d1232a",
    },
  } as PaletteOptions,
  typography: {
    fontFamily: ["PFU Sans Narrow", "sans-serif"].join(","),
    body1: {
      lineHeight: 1.45,
      color: "#111a4a",
    },
    body2: {
      lineHeight: 1.45,
      color: "#2f3f78",
    },
    h1: {
      fontFamily: ['"PFU Sans Narrow"', "sans-serif"].join(","),
      fontSize: "2em",
      lineHeight: 1.618,
    },
    h2: {
      fontFamily: ['"PFU Sans Narrow"', "sans-serif"].join(","),
      fontSize: "1.2em",
      lineHeight: 1.5,
    },
    h3: {
      fontFamily: ['"PFU Sans Narrow"', "sans-serif"].join(","),
      fontSize: "1.05em",
      lineHeight: 1.5,
    },
    h4: {
      fontFamily: ['"PFU Sans Narrow"', "sans-serif"].join(","),
      fontSize: "1em",
      lineHeight: 1.5,
    },
    h5: {
      fontFamily: ['"PFU Sans Narrow"', "sans-serif"].join(","),
      fontSize: "0.83em",
      lineHeight: 1.5,
    },
    h6: {
      fontFamily: ['"PFU Sans Narrow"', "sans-serif"].join(","),
      fontSize: "0.75em",
      lineHeight: 1.5,
    },
  },
  components: {
    ...createThemeComponents({
      mode: "light",
      primary: "#31459a",
      secondary: "#4f65ba",
      ternary: "#d3d9ff",
      quaternary: "#141f63",
      paper: "#e8ecff",
      profile: "dystopian",
      appBarGradient: true,
    }),
    MuiTypography: {
      styleOverrides: {
        root: {
          color: "inherit",
          textShadow: "none",
        },
      },
    },
  },
});

// Dark Mode Theme
const darkMidnightBlue = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#0b2699",
    },
    secondary: {
      main: "#3b66e8",
    },
    ternary: {
      main: "#061466",
    },
    quaternary: {
      main: "#03093d",
    },
    accent: {
      main: "#f5d76e",
    },
    background: {
      default: "#020526",
      paper: "#07186e",
    },
    divider: "rgba(190, 210, 248, 0.7)",
    text: {
      primary: "#ffffff",
      secondary: "#b8d4ff",
    },
    red: {
      main: "#a71c22",
    },
    cyan: {
      main: "#008bbf",
    },
    black: {
      main: "#000000",
    },
    white: {
      main: "#ffffff",
    },
    purple: {
      main: "#794a75",
    },
    error: {
      main: "#ff6b7a",
    },
  } as PaletteOptions,
  typography: {
    fontFamily: ["PFU Sans Narrow", "sans-serif"].join(","),
    body1: {
      lineHeight: 1.45,
      color: "#ffffff",
    },
    body2: {
      lineHeight: 1.45,
      color: "#c8dcff",
    },
    h1: {
      fontFamily: ['"PFU Sans Narrow"', "sans-serif"].join(","),
      fontSize: "2em",
      lineHeight: 1.618,
    },
    h2: {
      fontFamily: ['"PFU Sans Narrow"', "sans-serif"].join(","),
      fontSize: "1.2em",
      lineHeight: 1.5,
    },
    h3: {
      fontFamily: ['"PFU Sans Narrow"', "sans-serif"].join(","),
      fontSize: "1.05em",
      lineHeight: 1.5,
    },
    h4: {
      fontFamily: ['"PFU Sans Narrow"', "sans-serif"].join(","),
      fontSize: "1em",
      lineHeight: 1.5,
    },
    h5: {
      fontFamily: ['"PFU Sans Narrow"', "sans-serif"].join(","),
      fontSize: "0.83em",
      lineHeight: 1.5,
    },
    h6: {
      fontFamily: ['"PFU Sans Narrow"', "sans-serif"].join(","),
      fontSize: "0.75em",
      lineHeight: 1.5,
    },
  },
  components: createThemeComponents({
    mode: "dark",
    primary: "#0b2699",
    secondary: "#3b66e8",
    ternary: "#061466",
    quaternary: "#03093d",
    paper: "#07186e",
    profile: "dystopian",
    appBarGradient: true,
  }),
});

export { lightMidnightBlue, darkMidnightBlue };
