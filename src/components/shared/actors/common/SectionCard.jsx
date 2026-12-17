import React from "react";
import { Box, Typography } from "@mui/material";

export default function SectionCard({
  title,
  actions = undefined,
  children,
  noShadow = false,
  onHeaderClick = undefined,
  sx = undefined,
}) {
  return (
    <Box
      sx={{
        borderRadius: "var(--fu-panel-radius, 8px)",
        display: "flex",
        flexDirection: "column",
        borderTop: "var(--fu-section-border-top)",
        borderRight: "var(--fu-section-border-right)",
        borderBottom: "var(--fu-section-border-bottom)",
        borderLeft: "var(--fu-section-border-left)",
        background: "var(--fu-section-bg)",
        boxShadow: noShadow ? "none" : "var(--fu-section-shadow)",
        overflow: "hidden",
        ...sx,
      }}
    >
      <Box
        onClick={onHeaderClick}
        sx={{
          background: "var(--fu-section-header-bg)",
          borderBottom: "var(--fu-section-header-border-bottom)",
          px: 1,
          py: "6px",
          display: "flex",
          alignItems: "center",
          gap: 1,
          ...(onHeaderClick ? { cursor: "pointer", userSelect: "none" } : {}),
        }}
      >
        <Typography
          sx={{
            color: "#fff",
            fontFamily: "Antonio",
            fontSize: { xs: "1.1rem", sm: "1.2rem" },
            fontWeight: 800,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            lineHeight: 1.25,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            flex: 1,
            minWidth: 0,
          }}
        >
          {title}
        </Typography>
        {actions && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexShrink: 0,
              "& .MuiIconButton-root": { p: "6px" },
              "& .MuiSvgIcon-root": { fontSize: "1.4rem" },
            }}
          >
            {actions}
          </Box>
        )}
      </Box>
      {children}
    </Box>
  );
}
