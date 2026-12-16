import React from "react";
import { Box, Paper, Typography } from "@mui/material";
import { alpha } from "../../themes/colorUtils";

interface InfoCardProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  aside?: React.ReactNode;
}

export default function InfoCard({
  icon,
  title,
  children,
  actions,
  aside,
}: InfoCardProps) {
  return (
    <Paper
      elevation={0}
      sx={(theme) => ({
        p: { xs: 2, sm: 2.5 },
        height: "100%",
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        alignItems: { md: "center" },
        gap: 2,
        border: `1px solid ${alpha(theme.palette.text.primary, 0.12)}`,
      })}
    >
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          alignSelf: "stretch",
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        <Typography
          variant="h6"
          component="h2"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            fontWeight: "bold",
            color: "text.primary",
          }}
        >
          {icon}
          {title}
        </Typography>
        <Box
          sx={{
            flex: 1,
            display: "grid",
            gap: 1,
            alignContent: "start",
            color: "text.secondary",
          }}
        >
          {children}
        </Box>
        {actions && (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 1.25,
              "& .MuiButton-root": {
                minHeight: 40,
                px: 2.5,
                fontSize: "0.9375rem",
                fontWeight: "bold",
              },
            }}
          >
            {actions}
          </Box>
        )}
      </Box>
      {aside}
    </Paper>
  );
}
