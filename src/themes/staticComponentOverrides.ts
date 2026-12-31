import type { Components, Theme } from "@mui/material/styles";

export const STATIC_THEME_COMPONENTS: Components<Theme> = {
  MuiAlert: {
    styleOverrides: {
      root: {
        backgroundImage: "none",
      },
    },
  },
  MuiTooltip: {
    styleOverrides: {
      tooltip: {
        fontSize: "0.85rem",
        lineHeight: 1.4,
        padding: "6px 10px",
        borderRadius: "var(--fu-tooltip-radius)",
      },
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: {
        backgroundColor: "var(--fu-panel-bg)",
        backgroundImage: "var(--fu-panel-bg-image)",
        backgroundBlendMode: "var(--fu-panel-blend-mode)",
        borderTop: "var(--fu-panel-border-top)",
        borderRight: "var(--fu-panel-border-right)",
        borderBottom: "var(--fu-panel-border-bottom)",
        borderLeft: "var(--fu-panel-border-left)",
        boxShadow: "var(--fu-panel-shadow)",
        borderRadius: "var(--fu-panel-radius)",
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        backgroundColor: "var(--fu-panel-bg)",
        backgroundImage: "var(--fu-panel-bg-image)",
        backgroundBlendMode: "var(--fu-panel-blend-mode)",
        borderTop: "var(--fu-panel-border-top)",
        borderRight: "var(--fu-panel-border-right)",
        borderBottom: "var(--fu-panel-border-bottom)",
        borderLeft: "var(--fu-panel-border-left)",
        boxShadow: "var(--fu-panel-shadow)",
        borderRadius: "var(--fu-panel-radius)",
      },
    },
  },
  MuiInputLabel: {
    styleOverrides: {
      root: {
        color: "var(--fu-input-label-color)",
        "&.Mui-focused": {
          color: "var(--fu-input-label-focused)",
        },
        "&.Mui-disabled": {
          color: "var(--fu-input-label-disabled)",
        },
        ".MuiFormControl-root:has(input[readonly]) &, .MuiFormControl-root:has(textarea[readonly]:not([aria-hidden])) &":
          {
            color: "var(--fu-input-label-disabled)",
          },
      },
    },
  },
  MuiButton: {
    styleOverrides: {
      root: {
        fontWeight: 700,
      },
      outlined: {
        borderColor: "var(--fu-btn-outlined-border)",
        color: "var(--fu-btn-outlined-color)",
        background: "var(--fu-btn-outlined-bg)",
        borderRadius: "var(--fu-btn-radius)",
        textTransform: "var(--fu-btn-transform)" as "uppercase" | "none",
        letterSpacing: "var(--fu-btn-spacing)",
        textShadow: "var(--fu-text-shadow)",
        "&.Mui-disabled": {
          color: "var(--fu-btn-outlined-disabled-color)",
          borderColor: "var(--fu-btn-outlined-disabled-border)",
        },
        "&:hover": {
          borderColor: "var(--fu-btn-outlined-hover-border)",
          backgroundColor: "var(--fu-btn-outlined-hover-bg)",
          color: "var(--fu-btn-outlined-hover-color)",
        },
      },
      text: {
        color: "var(--fu-btn-text-color)",
        "&:hover": {
          backgroundColor: "var(--fu-btn-text-hover-bg)",
          color: "var(--fu-btn-text-color)",
        },
      },
      contained: {
        color: "var(--fu-btn-contained-color)",
        borderTop: "var(--fu-btn-contained-border-top)",
        borderRight: "var(--fu-btn-contained-border-right)",
        borderBottom: "var(--fu-btn-contained-border-bottom)",
        borderLeft: "var(--fu-btn-contained-border-left)",
        background: "var(--fu-btn-contained-bg)",
        boxShadow: "var(--fu-btn-contained-shadow)",
        borderRadius: "var(--fu-btn-radius)",
        textTransform: "var(--fu-btn-transform)" as "uppercase" | "none",
        letterSpacing: "var(--fu-btn-spacing)",
        textShadow: "var(--fu-text-shadow)",
        "&.Mui-disabled": {
          color: "var(--fu-btn-contained-disabled-color)",
          opacity: "var(--fu-btn-contained-disabled-opacity)",
        },
        "&:hover": {
          background: "var(--fu-btn-contained-hover-bg)",
        },
      },
    },
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: {
        backgroundColor: "var(--fu-input-bg)",
        borderRadius: "var(--fu-control-radius)",
        color: "var(--fu-input-color)",
        "&:hover": { color: "var(--fu-input-color)" },
        "&.Mui-focused": { color: "var(--fu-input-color)" },
        "&.Mui-disabled": {
          backgroundColor: "var(--fu-input-disabled-bg)",
          color: "var(--fu-input-color)",
          WebkitTextFillColor: "var(--fu-input-color)",
          opacity: 1,
          cursor: "default",
          "& fieldset": {
            borderColor: "var(--fu-input-disabled-border)",
          },
        },
        "&.MuiInputBase-multiline": {
          borderRadius: "var(--fu-panel-radius)",
        },
        "& fieldset": {
          borderColor: "var(--fu-input-border)",
        },
        "&:hover fieldset": {
          borderColor: "var(--fu-input-hover-border)",
        },
        "&.Mui-focused fieldset": {
          borderColor: "var(--fu-input-focus-border)",
        },
      },
      input: {
        color: "var(--fu-input-color)",
        "&:hover": { color: "var(--fu-input-color)" },
        "&.Mui-focused": { color: "var(--fu-input-color)" },
        "&.Mui-disabled": {
          WebkitTextFillColor: "var(--fu-input-color)",
          opacity: 1,
          cursor: "default",
        },
      },
    },
  },
  MuiTextField: {
    styleOverrides: {
      root: {},
    },
  },
  MuiInput: {
    styleOverrides: {
      root: {
        color: "var(--fu-input-color)",
        "&:hover": { color: "var(--fu-input-color)" },
        "&.Mui-focused": { color: "var(--fu-input-color)" },
      },
      input: {
        color: "var(--fu-input-color)",
        "&:hover": { color: "var(--fu-input-color)" },
        "&.Mui-focused": { color: "var(--fu-input-color)" },
      },
      underline: {
        "&:before": {
          borderBottomColor: "var(--fu-input-border)",
        },
        "&:hover:not(.Mui-disabled):before": {
          borderBottomColor: "var(--fu-input-hover-border)",
        },
        "&.Mui-focused:after": {
          borderBottomColor: "var(--fu-input-focus-border)",
        },
      },
    },
  },
  MuiSelect: {
    styleOverrides: {
      select: {
        color: "var(--fu-input-color)",
        "&.Mui-disabled": {
          WebkitTextFillColor: "var(--fu-input-color)",
          opacity: 1,
          cursor: "default",
        },
      },
      icon: {
        "&.Mui-disabled": { opacity: 1 },
      },
    },
  },
  MuiMenu: {
    styleOverrides: {
      paper: {
        background: "var(--fu-menu-bg)",
        borderTop: "var(--fu-panel-border-top)",
        borderRight: "var(--fu-panel-border-right)",
        borderBottom: "var(--fu-panel-border-bottom)",
        borderLeft: "var(--fu-panel-border-left)",
        boxShadow: "var(--fu-menu-shadow)",
        borderRadius: "var(--fu-panel-radius)",
      },
    },
    defaultProps: {
      slotProps: {
        backdrop: {
          sx: {
            backgroundColor: "transparent",
          },
        },
      },
    },
  },
  MuiMenuItem: {
    styleOverrides: {
      root: {
        borderRadius: "var(--fu-control-radius)",
        textShadow: "var(--fu-text-shadow)",
        "&.Mui-selected": {
          backgroundColor: "var(--fu-selection-bg)",
          "&:hover": {
            backgroundColor: "var(--fu-selection-hover-bg)",
          },
        },
      },
    },
  },
  MuiListItemButton: {
    styleOverrides: {
      root: {
        textShadow: "var(--fu-text-shadow)",
        "&.Mui-selected": {
          backgroundColor: "var(--fu-selection-bg)",
          "&:hover": {
            backgroundColor: "var(--fu-selection-hover-bg)",
          },
        },
      },
    },
  },
  MuiChip: {
    styleOverrides: {
      label: {
        textShadow: "var(--fu-text-shadow)",
      },
    },
  },
  MuiTableRow: {
    styleOverrides: {
      root: {
        "&.Mui-selected": {
          backgroundColor: "var(--fu-table-row-selected-bg)",
        },
      },
    },
  },
  MuiAppBar: {
    styleOverrides: {
      root: {
        backgroundColor: "var(--fu-primary)",
        backgroundImage: "var(--fu-appbar-bg)",
        borderBottom: "var(--fu-appbar-border)",
        boxShadow: "var(--fu-panel-shadow)",
        color: "var(--fu-appbar-color)",
      },
    },
  },
  MuiListSubheader: {
    styleOverrides: {
      root: {
        backgroundColor: "var(--fu-subheader-bg)",
        color: "var(--fu-subheader-color)",
        textTransform: "uppercase",
        letterSpacing: "0.03em",
      },
    },
  },
  MuiTabs: {
    styleOverrides: {
      indicator: {
        height: "100%",
        borderRadius: 0,
        zIndex: 0,
        background: "var(--fu-tab-indicator-bg)",
        boxShadow: "var(--fu-tab-indicator-shadow)",
        boxSizing: "border-box",
      },
      root: {
        minHeight: 34,
        overflow: "hidden",
        borderTop: "var(--fu-panel-border-top)",
        borderRight: "var(--fu-panel-border-right)",
        borderBottom: "var(--fu-panel-border-bottom)",
        borderLeft: "var(--fu-panel-border-left)",
        background: "var(--fu-tabs-bg)",
        borderRadius: "var(--fu-panel-radius)",
        boxShadow: "var(--fu-panel-shadow)",
        textShadow: "var(--fu-text-shadow)",
      },
    },
  },
  MuiTab: {
    styleOverrides: {
      root: {
        minHeight: 34,
        paddingTop: 4,
        paddingBottom: 4,
        textTransform: "uppercase",
        letterSpacing: "0.04em",
        fontWeight: 700,
        color: "var(--fu-tab-color)",
        textShadow: "var(--fu-text-shadow)",
        zIndex: 1,
        "&.Mui-selected": {
          color: "var(--fu-tab-selected-text)",
        },
      },
    },
  },
  MuiLink: {
    styleOverrides: {
      root: {
        color: "var(--fu-link-color)",
        textDecorationColor: "var(--fu-link-underline)",
        "&:hover": {
          textDecorationColor: "var(--fu-link-color)",
        },
      },
    },
  },
  MuiBottomNavigationAction: {
    styleOverrides: {
      root: {
        color: "var(--fu-nav-color)",
        "&.Mui-selected": {
          color: "var(--fu-tab-selected-color)",
        },
      },
    },
  },
  MuiTypography: {
    styleOverrides: {
      root: {
        textShadow: "var(--fu-text-shadow)",
      },
      caption: {
        textShadow: "none",
      },
    },
  },
  MuiCssBaseline: {
    styleOverrides: {
      "::selection": {
        backgroundColor: "var(--fu-selection-highlight-bg)",
        color: "var(--fu-selection-highlight-color)",
      },
      "::-moz-selection": {
        backgroundColor: "var(--fu-selection-highlight-bg)",
        color: "var(--fu-selection-highlight-color)",
      },
      '[data-actor-effects="plain"]': {
        "--fu-panel-bg": "var(--fu-plain-bg)",
        "--fu-panel-bg-image": "none",
        "--fu-panel-border-top": "var(--fu-plain-border)",
        "--fu-panel-border-right": "var(--fu-plain-border)",
        "--fu-panel-border-bottom": "var(--fu-plain-border)",
        "--fu-panel-border-left": "var(--fu-plain-border)",
        "--fu-panel-shadow": "none",
        "--fu-panel-radius": "4px",
        "--fu-section-bg": "var(--fu-plain-bg)",
        "--fu-section-header-bg": "var(--fu-primary)",
        "--fu-section-header-border-bottom": "none",
        "--fu-section-border-top": "var(--fu-plain-border)",
        "--fu-section-border-right": "var(--fu-plain-border)",
        "--fu-section-border-bottom": "var(--fu-plain-border)",
        "--fu-section-border-left": "var(--fu-plain-border)",
        "--fu-section-shadow": "none",
        "--fu-text-shadow": "none",
        color: "var(--fu-plain-color)",
        "& .MuiTypography-root": {
          textShadow: "none",
        },
      },
      '[data-metallic-scrollbars="true"] *': {
        scrollbarWidth: "thin",
        scrollbarColor:
          "var(--fu-scrollbar-thumb-color) var(--fu-scrollbar-track-color)",
      },
      '[data-metallic-scrollbars="true"] ::-webkit-scrollbar': {
        width: "10px",
        height: "10px",
      },
      '[data-metallic-scrollbars="true"] ::-webkit-scrollbar-track': {
        background: "var(--fu-scrollbar-track-color)",
        borderLeft: "1px solid rgba(0, 0, 0, 0.75)",
      },
      '[data-metallic-scrollbars="true"] ::-webkit-scrollbar-thumb': {
        background: "var(--fu-scrollbar-thumb-bg)",
        border: "1px solid rgba(0, 0, 0, 0.85)",
        borderRadius: "2px",
      },
      '[data-metallic-scrollbars="true"] ::-webkit-scrollbar-thumb:hover': {
        background: "var(--fu-scrollbar-thumb-hover-bg)",
      },
    },
  },
  MuiDialog: {
    styleOverrides: {
      paper: {
        borderTop: "var(--fu-panel-border-top)",
        borderRight: "var(--fu-panel-border-right)",
        borderBottom: "var(--fu-panel-border-bottom)",
        borderLeft: "var(--fu-panel-border-left)",
        borderRadius: "var(--fu-panel-radius)",
        background: "var(--fu-dialog-bg)",
        boxShadow: "var(--fu-panel-shadow)",
      },
    },
  },
  MuiDialogTitle: {
    styleOverrides: {
      root: {
        textTransform: "uppercase",
        letterSpacing: "0.04em",
        fontWeight: 700,
        borderTopLeftRadius: "var(--fu-panel-radius)",
        borderTopRightRadius: "var(--fu-panel-radius)",
        background: "var(--fu-dialog-title-bg)",
        "&&": {
          color: "var(--fu-dialog-title-color)",
        },
        borderBottom: "var(--fu-appbar-border)",
      },
    },
  },
  MuiDivider: {
    styleOverrides: {
      root: {
        borderColor: "var(--fu-divider)",
      },
    },
  },
  MuiTable: {
    styleOverrides: {
      root: {
        border: "var(--fu-table-border)",
        borderCollapse: "var(--fu-table-collapse)" as "collapse" | "separate",
      },
    },
  },
  MuiTableCell: {
    styleOverrides: {
      root: {
        color: "var(--fu-table-cell-color)",
        borderBottom: "var(--fu-table-cell-border-bottom)",
        "&:not(:last-of-type)": {
          borderRight: "var(--fu-table-cell-border-right)",
        },
      },
      head: {
        color: "var(--fu-table-head-color)",
        borderBottom: "var(--fu-table-head-border-bottom)",
      },
      body: {
        color: "var(--fu-table-cell-color)",
      },
    },
  },
  MuiCheckbox: {
    styleOverrides: {
      root: {
        color: "var(--fu-control-color)",
        "&.Mui-checked": {
          color: "var(--fu-control-checked)",
        },
        "&.Mui-disabled": {
          color: "var(--fu-control-disabled)",
        },
        "&:hover": {
          backgroundColor: "var(--fu-control-hover-bg)",
        },
        "&.MuiCheckbox-colorSuccess": {
          color: "var(--fu-checkbox-success-color)",
          "&.Mui-checked": {
            color: "var(--fu-checkbox-success-checked)",
          },
        },
      },
    },
  },
  MuiSwitch: {
    styleOverrides: {
      switchBase: {
        "&.Mui-checked": {
          color: "var(--fu-control-checked)",
          "& .MuiSwitch-thumb": {
            backgroundColor: "var(--fu-switch-thumb-checked)",
          },
          "& + .MuiSwitch-track": {
            backgroundColor: "var(--fu-switch-track-checked)",
            borderColor: "var(--fu-switch-track-checked-border)",
          },
        },
      },
      thumb: {
        backgroundColor: "var(--fu-switch-thumb)",
      },
      track: {
        backgroundColor: "var(--fu-switch-track)",
        transition: "background-color 0.3s",
        border: "var(--fu-switch-track-border)",
      },
    },
  },
  MuiSlider: {
    styleOverrides: {
      root: {
        color: "var(--fu-slider-color)",
        "&.Mui-disabled": { color: "var(--fu-control-disabled)" },
      },
      thumb: {
        backgroundColor: "var(--fu-slider-color)",
        "&:hover, &.Mui-focusVisible": {
          backgroundColor: "var(--fu-slider-thumb-hover)",
        },
        "&.Mui-disabled": { backgroundColor: "var(--fu-control-disabled)" },
      },
      track: {
        backgroundColor: "var(--fu-slider-color)",
        "&.Mui-disabled": { backgroundColor: "var(--fu-control-disabled)" },
      },
      rail: { backgroundColor: "var(--fu-quaternary)" },
      mark: { backgroundColor: "var(--fu-quaternary)" },
      markActive: { backgroundColor: "var(--fu-slider-color)" },
    },
  },
  MuiRadio: {
    styleOverrides: {
      root: {
        color: "var(--fu-control-color)",
        "&.Mui-checked": {
          color: "var(--fu-control-checked)",
        },
        "&.Mui-disabled": {
          color: "var(--fu-control-disabled)",
        },
        "&:hover": {
          backgroundColor: "var(--fu-control-hover-bg)",
        },
      },
    },
  },
  MuiFormLabel: {
    styleOverrides: {
      root: {
        color: "var(--fu-form-label-color)",
        "&.Mui-focused": {
          color: "var(--fu-form-label-focused)",
        },
      },
    },
  },
  MuiBackdrop: {
    styleOverrides: {
      root: {
        backgroundColor: "rgba(0, 0, 0, var(--fu-backdrop-opacity))",
      },
    },
  },
};
