import { Box, Button, Paper, Stack, Typography, useTheme } from "@mui/material";
import { WarningAmber } from "@mui/icons-material";
import { useTranslate } from "../../translation/translate";

function isLocalDbLockError(error) {
  if (!error) return false;
  const raw = error.raw;
  const rawName = raw && typeof raw === "object" ? raw.name : "";
  const errName = typeof error.name === "string" ? error.name : "";
  const message = String(error.message ?? "");
  return (
    rawName === "UnknownError" ||
    errName === "UnknownError" ||
    /internal error/i.test(message) ||
    /backing store/i.test(message)
  );
}

export default function LocalStorageErrorCard({
  error,
  isLocal = true,
  fallbackTitle = "Could not load this player.",
  onBack,
  backLabel = "local_storage_back_to_gallery",
}) {
  const { t } = useTranslate();
  const theme = useTheme();
  const primary = theme.palette.primary.main;
  const secondary = theme.palette.secondary.main;
  const isMultipleInstances = isLocal && isLocalDbLockError(error);

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 560, mx: "auto", mt: 2 }}>
      <Paper
        elevation={3}
        sx={{
          borderRadius: "8px",
          border: "2px solid",
          borderColor: secondary,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            px: 2,
            py: 1,
            color: "#ffffff",
            background: `linear-gradient(to right, ${primary}, ${primary}, ${secondary})`,
            borderBottom: `2px solid ${secondary}`,
          }}
        >
          <WarningAmber fontSize="small" sx={{ color: "#ffffff" }} />
          <Typography
            sx={{
              color: "#ffffff",
              fontFamily: "Antonio",
              fontWeight: 700,
              fontSize: "1.15rem",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              lineHeight: 1.2,
            }}
          >
            {isMultipleInstances
              ? t("local_storage_locked_title")
              : t(fallbackTitle)}
          </Typography>
        </Box>

        <Box sx={{ p: 2.5 }}>
          <Typography variant="body1" sx={{ mb: 1.5 }}>
            {isMultipleInstances
              ? t("local_storage_locked_body")
              : error?.message || t(fallbackTitle)}
          </Typography>

          {isMultipleInstances && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              {t("local_storage_locked_hint")}
            </Typography>
          )}

          <Stack direction="row" spacing={1.5}>
            <Button
              variant="contained"
              onClick={() => window.location.reload()}
            >
              {t("local_storage_retry")}
            </Button>
            {onBack && (
              <Button variant="outlined" onClick={onBack}>
                {t(backLabel)}
              </Button>
            )}
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
