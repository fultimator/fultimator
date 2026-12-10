import { useState } from "react";
import { IconButton, InputAdornment, Snackbar, TextField } from "@mui/material";
import CopyToClipboard from "react-copy-to-clipboard";
import { Close, ContentCopy } from "@mui/icons-material";
import { useTranslate } from "../../translation/translate";

export default function ShareLink({ scope }) {
  const { t } = useTranslate();
  const url = window.location.origin + "/roller/" + scope;

  const [snackBarOpen, setSnackbarOpen] = useState(false);

  const snackBarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }

    setSnackbarOpen(false);
  };

  return (
    <>
      <TextField
        fullWidth
        size="small"
        label={t("Share this url to other players to see rolls:")}
        value={url}
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <CopyToClipboard
                  text={url}
                  onCopy={() => {
                    setSnackbarOpen(true);
                  }}
                  title={t("Copy")}
                >
                  <IconButton size="small">
                    <ContentCopy fontSize="small" />
                  </IconButton>
                </CopyToClipboard>
              </InputAdornment>
            ),
          },
        }}
      />
      <Snackbar
        open={snackBarOpen}
        autoHideDuration={5000}
        onClose={snackBarClose}
        message={t("Copied to Clipboard")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        action={
          <IconButton
            size="small"
            aria-label="close"
            color="inherit"
            onClick={snackBarClose}
          >
            <Close />
          </IconButton>
        }
      />
    </>
  );
}
