import React, { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  TextField,
  Typography,
} from "@mui/material";
import { t } from "../../translation/translate";

const entryLabel = (entry) =>
  entry && entry.id !== undefined ? String(entry.id) : t("NPC reference");

const savedHp = (entry) => {
  const hp = entry?.combatStats?.currentHp;
  return Number.isFinite(hp) ? `HP ${hp}` : "";
};

export default function UnresolvedNpcRefs({
  entries,
  npcLibrary,
  onRelink,
  onRemove,
  disabled = false,
}) {
  const [reviewOpen, setReviewOpen] = useState(false);
  const [relinkEntry, setRelinkEntry] = useState(null);
  const [search, setSearch] = useState("");

  const matches = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (npcLibrary ?? [])
      .filter((npc) => npc?.name)
      .filter((npc) => (query ? npc.name.toLowerCase().includes(query) : true))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, 100);
  }, [npcLibrary, search]);

  if (!entries?.length) return null;

  const closeAll = () => {
    setRelinkEntry(null);
    setSearch("");
    if (entries.length <= 1) setReviewOpen(false);
  };

  return (
    <>
      <Alert
        severity="warning"
        sx={{ flexShrink: 0, mb: 1 }}
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => setReviewOpen(true)}
          >
            {t("Review")}
          </Button>
        }
      >
        {t("Some NPCs in this encounter could not be found.")} ({entries.length}
        )
      </Alert>

      <Dialog
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {t("Some NPCs in this encounter could not be found.")}
        </DialogTitle>
        <DialogContent>
          <List dense>
            {entries.map((entry, index) => (
              <ListItem
                key={`${entryLabel(entry)}-${entry?.combatId ?? index}`}
                secondaryAction={
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Button
                      size="small"
                      disabled={disabled}
                      onClick={() => setRelinkEntry(entry)}
                    >
                      {t("Relink")}
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      disabled={disabled}
                      onClick={() => onRemove(entry)}
                    >
                      {t("Remove")}
                    </Button>
                  </Box>
                }
              >
                <ListItemText
                  primary={entryLabel(entry)}
                  secondary={savedHp(entry)}
                  sx={{ pr: 16 }}
                />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewOpen(false)}>{t("Cancel")}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!relinkEntry} onClose={closeAll} fullWidth maxWidth="xs">
        <DialogTitle>{t("Relink")}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 1 }}>
            {relinkEntry ? entryLabel(relinkEntry) : ""}
          </Typography>
          <TextField
            autoFocus
            fullWidth
            size="small"
            label={t("Search")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <List dense sx={{ maxHeight: 320, overflowY: "auto" }}>
            {matches.map((npc) => (
              <ListItemButton
                key={npc.id}
                onClick={() => {
                  onRelink(relinkEntry, npc);
                  closeAll();
                }}
              >
                <ListItemText
                  primary={npc.name}
                  secondary={npc.lvl ? `Lv ${npc.lvl}` : undefined}
                />
              </ListItemButton>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeAll}>{t("Cancel")}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
