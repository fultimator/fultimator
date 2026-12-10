import { useState } from "react";
import { useNavigate } from "react-router";
import CopyToClipboard from "react-copy-to-clipboard";
import {
  Box,
  IconButton,
  Paper,
  Snackbar,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
} from "@mui/material";
import {
  ArrowForward,
  Autorenew,
  Close,
  Cloud,
  ContentCopy,
  Storage,
} from "@mui/icons-material";
import { useTranslate } from "../../translation/translate";
import { IS_CAPACITOR, IS_ELECTRON } from "../../platform";

const shareOrigin =
  IS_ELECTRON || IS_CAPACITOR
    ? "https://fultimator.com"
    : window.location.origin;

const parseRoom = (input) =>
  input
    .trim()
    .replace(/[?#].*$/, "")
    .replace(/\/+$/, "")
    .replace(/^.*\//, "")
    .replace(/\s+/g, "-");

const toolButtonSx = {
  width: 40,
  height: 40,
  border: 1,
  borderColor: "divider",
  borderRadius: 1,
};

const fieldTextSx = {
  "& .MuiInputBase-root, & .MuiInputLabel-root": { fontSize: "1.05rem" },
};

export default function RoomBar({
  mode,
  onModeChange,
  scope,
  name,
  onNameChange,
  toggleOnly = false,
}) {
  const { t } = useTranslate();
  const isCloud = mode === "cloud";
  const navigate = useNavigate();
  const [room, setRoom] = useState(scope);
  const [copied, setCopied] = useState(false);
  const nextRoom = parseRoom(room ?? "");
  const canJoin = nextRoom !== "" && nextRoom !== scope;

  const joinRoom = () => {
    if (canJoin) navigate(`/roller/${encodeURIComponent(nextRoom)}`);
  };

  return (
    <Paper
      elevation={3}
      sx={{
        p: 2,
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 2,
      }}
    >
      <ToggleButtonGroup
        value={mode}
        exclusive
        onChange={(_, value) => {
          if (value !== null) onModeChange(value);
        }}
        size="small"
        sx={{
          height: 40,
          width: { xs: "100%", sm: "auto" },
          "& .MuiToggleButton-root": { flex: { xs: 1, sm: "none" } },
        }}
      >
        <ToggleButton value="local">
          <Storage sx={{ mr: 0.5 }} fontSize="small" />
          {t("Local")}
        </ToggleButton>
        <ToggleButton value="cloud">
          <Cloud sx={{ mr: 0.5 }} fontSize="small" />
          {t("Cloud")}
        </ToggleButton>
      </ToggleButtonGroup>

      {isCloud && !toggleOnly && (
        <Box sx={{ flex: "2 1 300px", display: "flex", gap: 1 }}>
          <TextField
            size="small"
            label={t("Room")}
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              e.stopPropagation();
              joinRoom();
            }}
            sx={[{ flex: 1, minWidth: 0 }, fieldTextSx]}
            slotProps={{
              htmlInput: { autoCapitalize: "none", spellCheck: false },
            }}
          />
          <Tooltip title={t("Join room")}>
            <span>
              <IconButton
                aria-label={t("Join room")}
                sx={toolButtonSx}
                disabled={!canJoin}
                onClick={joinRoom}
              >
                <ArrowForward fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <CopyToClipboard
            text={`${shareOrigin}/roller/${scope}`}
            onCopy={() => setCopied(true)}
          >
            <IconButton
              aria-label={t("Copy share link")}
              title={t("Copy share link")}
              sx={toolButtonSx}
            >
              <ContentCopy fontSize="small" />
            </IconButton>
          </CopyToClipboard>
          <Tooltip title={t("New room")}>
            <IconButton
              aria-label={t("New room")}
              sx={toolButtonSx}
              onClick={() => navigate("/roller")}
            >
              <Autorenew fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      )}

      {!toggleOnly && (
        <TextField
          id="name"
          size="small"
          label={t("Set name to display here:")}
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          sx={[
            isCloud
              ? { flex: "1 1 200px" }
              : { flex: { xs: "1 1 100%", sm: "0 1 320px" }, ml: "auto" },
            fieldTextSx,
          ]}
        />
      )}
      <Snackbar
        open={copied}
        autoHideDuration={5000}
        onClose={(_, reason) => {
          if (reason !== "clickaway") setCopied(false);
        }}
        message={t("Copied to Clipboard")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        action={
          <IconButton
            size="small"
            aria-label="close"
            color="inherit"
            onClick={() => setCopied(false)}
          >
            <Close />
          </IconButton>
        }
      />
    </Paper>
  );
}
