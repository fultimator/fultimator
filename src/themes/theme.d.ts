import { PaletteColor, PaletteColorOptions } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Theme {
    fuPanelRadius?: number;
    fuControlRadius?: number;
  }

  interface ThemeOptions {
    fuPanelRadius?: number;
    fuControlRadius?: number;
  }

  interface Palette {
    ternary: PaletteColor;
    quaternary: PaletteColor;
    accent?: PaletteColor;
    red: PaletteColor;
    cyan: PaletteColor;
    black: PaletteColor;
    white: PaletteColor;
    purple: PaletteColor;
    transparent: PaletteColor;
  }

  interface PaletteOptions {
    ternary?: PaletteColorOptions;
    quaternary?: PaletteColorOptions;
    accent?: PaletteColorOptions;
    red?: PaletteColorOptions;
    cyan?: PaletteColorOptions;
    black?: PaletteColorOptions;
    white?: PaletteColorOptions;
    purple?: PaletteColorOptions;
    transparent?: PaletteColorOptions;
  }
}
