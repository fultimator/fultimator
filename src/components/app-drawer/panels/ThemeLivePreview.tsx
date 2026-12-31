import React, { useState } from "react";
import {
  Box,
  Button,
  Collapse,
  Divider,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
} from "@mui/icons-material";
import SectionCard from "../../shared/actors/common/SectionCard";

export const ThemeLivePreview = React.memo(function ThemeLivePreview() {
  const [open, setOpen] = useState(false);

  return (
    <Box
      sx={{
        bgcolor: "background.default",
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      <Box
        onClick={() => setOpen((prev) => !prev)}
        sx={{
          px: 2,
          height: 46,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          cursor: "pointer",
          userSelect: "none",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.04em",
            }}
          >
            Preview
          </Typography>
          <Box sx={{ display: "flex", gap: 0.5 }}>
            {[
              "var(--fu-primary)",
              "var(--fu-secondary)",
              "var(--fu-ternary)",
              "var(--fu-quaternary)",
              "var(--fu-accent)",
            ].map((color) => (
              <Box
                key={color}
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: "2px",
                  bgcolor: color,
                  border: "1px solid rgba(128, 128, 128, 0.4)",
                }}
              />
            ))}
          </Box>
        </Box>
        <IconButton size="small" sx={{ p: 0.25 }}>
          {open ? (
            <ExpandLessIcon fontSize="small" />
          ) : (
            <ExpandMoreIcon fontSize="small" />
          )}
        </IconButton>
      </Box>

      <Collapse in={open}>
        <Box sx={{ px: 1.5, pb: 1.25 }}>
          <SectionCard title="Preview">
            <Box sx={{ p: 1 }}>
              <Stack spacing={0.75}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: 1,
                  }}
                >
                  <Typography variant="subtitle2" sx={{ lineHeight: 1.2 }}>
                    Heading
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap>
                    Body text sample
                  </Typography>
                </Box>

                <Divider />

                <Stack direction="row" spacing={0.75}>
                  <Button
                    size="small"
                    variant="contained"
                    sx={{
                      flex: 1,
                      py: 0.2,
                      minHeight: 24,
                      fontSize: "0.72rem",
                    }}
                  >
                    Primary
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    sx={{
                      flex: 1,
                      py: 0.2,
                      minHeight: 24,
                      fontSize: "0.72rem",
                    }}
                  >
                    Action
                  </Button>
                </Stack>

                <TextField
                  size="small"
                  defaultValue="Input sample"
                  slotProps={{
                    input: {
                      readOnly: true,
                      sx: { fontSize: "0.75rem", py: 0 },
                    },
                    htmlInput: {
                      style: { padding: "3px 8px" },
                    },
                  }}
                />

                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell
                        variant="head"
                        sx={{ py: 0.2, px: 0.75, fontSize: "0.7rem" }}
                      >
                        HP
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{ py: 0.2, px: 0.75, fontSize: "0.7rem" }}
                      >
                        50 / 50
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Stack>
            </Box>
          </SectionCard>
        </Box>
      </Collapse>
    </Box>
  );
});
