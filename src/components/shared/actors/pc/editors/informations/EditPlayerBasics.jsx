import React, { useCallback } from "react";
import { Add, Remove } from "@mui/icons-material";
import {
  Box,
  FormControl,
  Grid,
  IconButton,
  TextField,
  Button,
  InputAdornment,
  Snackbar,
  Typography,
  alpha,
} from "@mui/material";
import { TagEditor } from "/src/components/TagList";
import { useTranslate } from "/src/translation/translate";
import CustomTextarea from "/src/components/common/CustomTextarea";
import SectionCard from "/src/components/shared/actors/common/SectionCard";
import EditResourcesModal from "/src/components/shared/actors/common/EditResourcesModal";
import {
  MIN_LEVEL,
  MAX_LEVEL,
  clampLevel,
} from "/src/libs/player/levelUpLogic";
import ExpIcon from "/src/components/svgs/exp.svg?react";
import ExpDisabledIcon from "/src/components/svgs/exp_disabled.svg?react";

const zenitIcon = "/assets/icons/resources/zenit.png";
const fpBorderlessIcon = "/assets/icons/resources/fp_borderless.png";

const ADORNMENT_BTN = { width: 40, height: 40, p: 0 };
const ADORNMENT_IMG = { width: 28, height: 28, objectFit: "contain" };

export default function EditPlayerBasics({
  player,
  setPlayer,
  updateMaxStats,
  isEditMode,
  advancement,
  onLevelUpRequest,
  db,
  nameError = false,
}) {
  const { t } = useTranslate();
  const [imgUrlTemp, setImgUrlTemp] = React.useState(player.info.imgurl);

  const [isImageError, setIsImageError] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [fpDialogOpen, setFpDialogOpen] = React.useState(false);
  const [zenitDialogOpen, setZenitDialogOpen] = React.useState(false);

  const handleClose = () => {
    setOpen(false);
  };

  const onChange = useCallback(
    (key) => (e) => {
      setPlayer((prevState) => ({
        ...prevState,
        [key]: e.target.value,
      }));
    },
    [setPlayer],
  );

  const onChangeInfo = useCallback(
    (key) => (value) => {
      setPlayer((prevState) => ({
        ...prevState,
        info: {
          ...prevState.info,
          [key]: value,
        },
      }));
    },
    [setPlayer],
  );

  const setFabulaPointsCurrent = useCallback(
    (nextCurrent) => {
      onChangeInfo("fabulapoints")(
        Math.max(0, Math.min(9999, nextCurrent ?? 0)),
      );
    },
    [onChangeInfo],
  );

  const applyZenitChange = useCallback(
    (payload) => {
      const amount = Math.max(0, parseInt(payload?.amount, 10) || 0);
      if (amount <= 0) return;
      const delta = payload.mode === "heal" ? amount : -amount;
      onChangeInfo("zenit")(
        Math.max(
          0,
          Math.min(99999999, (parseInt(player.info.zenit, 10) || 0) + delta),
        ),
      );
    },
    [onChangeInfo, player.info.zenit],
  );

  const checkImageSize = useCallback(async (imageUrl) => {
    try {
      const response = await fetch(imageUrl);
      if (!response.ok) {
        setIsImageError(true);
        setErrorMessage(
          `Failed to fetch image: ${response.status} ${response.statusText}`,
        );
        throw new Error(
          `Failed to fetch image: ${response.status} ${response.statusText}`,
        );
      }
      const blob = await response.blob();
      if (blob.size > 5 * 1024 * 1024) {
        // 5MB
        setIsImageError(true);
        setErrorMessage("Error: Image size is too large, max 5MB");
        return false;
      } else {
        setIsImageError(false);
        setErrorMessage("");
        return true;
      }
    } catch (error) {
      console.error("Error: ", error);
      setIsImageError(true);
      setErrorMessage(`Error: ${error.message}`);
    }
  }, []);

  return (
    <SectionCard title={t("Basic Information")}>
      <Box sx={{ p: "15px" }}>
        <Grid container spacing={2}>
          <Grid
            size={{
              xs: 12,
              sm: 4,
            }}
          >
            <FormControl variant="standard" fullWidth>
              <TextField
                id="name"
                label={t("Name") + ":"}
                value={player.name}
                onChange={onChange("name")}
                error={nameError}
                helperText={nameError ? t("Name is required") : undefined}
                slotProps={{
                  input: {
                    readOnly: !isEditMode,
                  },

                  htmlInput: { maxLength: 50 },
                }}
              />
            </FormControl>
          </Grid>
          <Grid
            size={{
              xs: 12,
              sm: 4,
            }}
          >
            <FormControl variant="standard" fullWidth>
              <TextField
                id="pronouns"
                label={t("Pronouns") + ":"}
                value={player.info.pronouns}
                onChange={(e) => onChangeInfo("pronouns")(e.target.value)}
                slotProps={{
                  input: {
                    readOnly: !isEditMode,
                  },

                  htmlInput: { maxLength: 15 },
                }}
              />
            </FormControl>
          </Grid>
          <Grid
            size={{
              xs: 12,
              sm: 4,
            }}
          >
            <EditPlayerLevel
              player={player}
              setPlayer={setPlayer}
              isEditMode={isEditMode}
              updateMaxStats={updateMaxStats}
              advancement={advancement}
            />
          </Grid>
          <Grid size={12}>
            <FormControl variant="standard" fullWidth>
              <CustomTextarea
                id="description"
                label={t("Description") + ":"}
                value={player.info.description}
                onChange={(e) => onChangeInfo("description")(e.target.value)}
                readOnly={!isEditMode}
                maxRows={10}
                maxLength={5000}
              />
            </FormControl>
          </Grid>
          {(isEditMode || player.tags?.length > 0) && (
            <Grid size={12}>
              {!isEditMode && (
                <Typography
                  variant="caption"
                  component="div"
                  sx={(theme) => ({
                    mb: 0.5,
                    color:
                      theme.palette.mode === "dark"
                        ? alpha("#ffffff", 0.4)
                        : alpha(theme.palette.quaternary.main, 0.45),
                  })}
                >
                  {t("Personal Tags")}
                </Typography>
              )}
              <TagEditor
                item={player}
                setItem={setPlayer}
                readOnly={!isEditMode}
                label={t("Personal Tags")}
                db={db}
                collection="player-personal"
              />
            </Grid>
          )}
          <Grid
            size={{
              xs: 12,
              sm: 4,
            }}
          >
            <FormControl variant="standard" fullWidth>
              <TextField
                id="fabulapoints"
                label={t("Fabula Points") + ":"}
                value={player.info.fabulapoints.toString()}
                onChange={(e) => {
                  const value = e.target.value;
                  if (
                    value === "" ||
                    (/^\d+$/.test(value) && +value >= 0 && +value <= 9999)
                  ) {
                    onChangeInfo("fabulapoints")(
                      value === "" ? 0 : parseInt(value, 10),
                    );
                  }
                }}
                onBlur={(e) => {
                  let value = parseInt(e.target.value, 10);
                  if (isNaN(value) || value < 0) {
                    value = 0;
                  } else if (value > 9999) {
                    value = 9999;
                  }
                  onChangeInfo("fabulapoints")(value);
                }}
                type="number"
                slotProps={{
                  input: {
                    readOnly: !isEditMode,
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={
                            isEditMode ? () => setFpDialogOpen(true) : undefined
                          }
                          disabled={!isEditMode}
                          edge="end"
                          sx={ADORNMENT_BTN}
                        >
                          <img
                            src={fpBorderlessIcon}
                            alt="FP"
                            style={ADORNMENT_IMG}
                          />
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </FormControl>
          </Grid>
          <Grid
            size={{
              xs: 12,
              sm: 4,
            }}
          >
            <FormControl variant="standard" fullWidth>
              <TextField
                id="exp"
                label={t("Exp") + ":"}
                value={player.info.exp.toString()}
                onChange={(e) => {
                  const value = e.target.value;
                  if (
                    value === "" ||
                    (/^\d+$/.test(value) && +value >= 0 && +value <= 9999)
                  ) {
                    onChangeInfo("exp")(value === "" ? 0 : parseInt(value, 10));
                  }
                }}
                onBlur={(e) => {
                  let value = parseInt(e.target.value, 10);
                  if (isNaN(value) || value < 0) {
                    value = 0;
                  }
                  onChangeInfo("exp")(value);
                }}
                type="number"
                slotProps={{
                  input: {
                    readOnly: !isEditMode,
                    endAdornment: (
                      <ExpAdornment
                        exp={player.info.exp}
                        onLevelUpRequest={onLevelUpRequest}
                      />
                    ),
                  },
                }}
              />
            </FormControl>
          </Grid>
          <Grid
            size={{
              xs: 12,
              sm: 4,
            }}
          >
            <FormControl variant="standard" fullWidth>
              <TextField
                id="zenit"
                label={t("Zenit") + ":"}
                value={player.info.zenit.toString()}
                onChange={(e) => {
                  const value = e.target.value;
                  if (
                    value === "" ||
                    (/^\d+$/.test(value) && +value >= 0 && +value <= 99999999)
                  ) {
                    onChangeInfo("zenit")(
                      value === "" ? 0 : parseInt(value, 10),
                    );
                  }
                }}
                type="number"
                slotProps={{
                  input: {
                    readOnly: !isEditMode,
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={
                            isEditMode
                              ? () => setZenitDialogOpen(true)
                              : undefined
                          }
                          disabled={!isEditMode}
                          edge="end"
                          sx={ADORNMENT_BTN}
                        >
                          <img
                            src={zenitIcon}
                            alt="Zenit"
                            style={ADORNMENT_IMG}
                          />
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </FormControl>
          </Grid>
          {isEditMode ? (
            <>
              <Grid
                size={{
                  xs: 12,
                  sm: 8,
                }}
              >
                <TextField
                  id="imgurl"
                  label={t("Image URL") + ":"}
                  value={imgUrlTemp}
                  onChange={(e) => {
                    setImgUrlTemp(e.target.value);
                    setIsImageError(false);
                    setErrorMessage("");
                  }}
                  fullWidth
                  error={imgUrlTemp.length > 0 && isImageError}
                  helperText={
                    isImageError && imgUrlTemp.length > 0 ? errorMessage : null
                  }
                />
              </Grid>
              <Grid
                size={{
                  xs: 6,
                  sm: 2,
                }}
              >
                <Button
                  variant="contained"
                  onClick={() => {
                    checkImageSize(imgUrlTemp).then((result) => {
                      if (result) {
                        setPlayer((prevState) => {
                          const newState = { ...prevState };
                          newState.info.imgurl = imgUrlTemp;
                          return newState;
                        });
                        setOpen(true);
                      } else {
                        console.log("Error on uploading image");
                      }
                    });
                  }}
                  sx={{ height: "56px", width: "100%" }}
                >
                  {t("Update Image")}
                </Button>
                <Snackbar
                  open={open}
                  autoHideDuration={3000}
                  onClose={handleClose}
                  message={t("Image uploaded successfully!")}
                />
              </Grid>
              <Grid
                size={{
                  xs: 6,
                  sm: 2,
                }}
              >
                <Button
                  variant="outlined"
                  onClick={() => {
                    setImgUrlTemp("");
                    setIsImageError(false);
                    setErrorMessage("");
                    setPlayer((prevState) => {
                      const newState = { ...prevState };
                      newState.info.imgurl = "";
                      return newState;
                    });
                  }}
                  sx={{ height: "56px", width: "100%" }}
                >
                  {t("Remove Image")}
                </Button>
              </Grid>
            </>
          ) : null}
        </Grid>
      </Box>
      {fpDialogOpen && (
        <EditResourcesModal
          open
          onClose={() => setFpDialogOpen(false)}
          title="FP"
          resourceKey="fp"
          current={parseInt(player.info.fabulapoints, 10) || 0}
          max={9999}
          resolvePreviewDelta={({ amount, mode }) =>
            mode === "heal" ? amount : -amount
          }
          onSetCurrent={setFabulaPointsCurrent}
        />
      )}
      {zenitDialogOpen && (
        <EditResourcesModal
          open
          onClose={() => setZenitDialogOpen(false)}
          title={t("Zenit")}
          resourceKey="zenit"
          current={parseInt(player.info.zenit, 10) || 0}
          resolvePreviewDelta={({ amount, mode }) =>
            mode === "heal" ? amount : -amount
          }
          showQuickHpTargets={false}
          onApply={applyZenitChange}
        />
      )}
    </SectionCard>
  );
}

function EditPlayerLevel({
  player,
  setPlayer,
  isEditMode,
  updateMaxStats,
  advancement,
}) {
  const { t } = useTranslate();
  const [levelInput, setLevelInput] = React.useState(String(player.lvl ?? ""));

  React.useEffect(() => {
    setLevelInput(String(player.lvl ?? ""));
  }, [player.lvl]);

  const normalizeLevel = React.useCallback(
    (value) => {
      const parsed = Number(value);
      if (!Number.isFinite(parsed)) return player.lvl;
      return clampLevel(parsed);
    },
    [player.lvl],
  );

  const commitLevel = React.useCallback(() => {
    if (!isEditMode || advancement) {
      setLevelInput(String(player.lvl ?? ""));
      return;
    }
    const next = normalizeLevel(levelInput);
    setLevelInput(String(next));
    setPlayer((prevState) => ({ ...prevState, lvl: next }));
    updateMaxStats();
  }, [
    advancement,
    isEditMode,
    levelInput,
    normalizeLevel,
    player.lvl,
    setPlayer,
    updateMaxStats,
  ]);

  const onRaiseLevel = () => {
    setPlayer((prevState) => {
      if (prevState.lvl >= MAX_LEVEL) return prevState;
      return { ...prevState, lvl: prevState.lvl + 1 };
    });
    updateMaxStats();
  };

  const onLowerLevel = () => {
    setPlayer((prevState) => {
      if (prevState.lvl <= MIN_LEVEL) return prevState;
      return { ...prevState, lvl: prevState.lvl - 1 };
    });
    updateMaxStats();
  };

  return (
    <FormControl variant="standard" fullWidth>
      <TextField
        id="level"
        label={t("Level") + ":"}
        sx={{ width: "100%" }}
        value={levelInput}
        type="number"
        onChange={(e) => {
          const raw = e.target.value;
          setLevelInput(raw);
          if (!isEditMode || advancement) return;
          const parsed = parseInt(raw, 10);
          if (
            !Number.isNaN(parsed) &&
            parsed >= MIN_LEVEL &&
            parsed <= MAX_LEVEL
          ) {
            setPlayer((prevState) => ({ ...prevState, lvl: parsed }));
            updateMaxStats();
          }
        }}
        onBlur={commitLevel}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commitLevel();
          }
        }}
        slotProps={{
          htmlInput: {
            min: MIN_LEVEL,
            max: MAX_LEVEL,
            step: 1,
          },
          input: {
            readOnly: !isEditMode || advancement,
            startAdornment: (
              <IconButton
                aria-label="decrease level"
                edge="start"
                onClick={onLowerLevel}
                disabled={!isEditMode}
                sx={ADORNMENT_BTN}
              >
                <Remove />
              </IconButton>
            ),
            endAdornment: (
              <IconButton
                aria-label="increase level"
                edge="end"
                onClick={onRaiseLevel}
                disabled={!isEditMode || advancement}
                sx={ADORNMENT_BTN}
              >
                <Add />
              </IconButton>
            ),
          },
        }}
      />
    </FormControl>
  );
}

function ExpAdornment({ exp, onLevelUpRequest }) {
  const canLevelUp = exp >= 10;

  return (
    <InputAdornment position="end">
      <IconButton
        onClick={onLevelUpRequest}
        disabled={!canLevelUp}
        edge="end"
        sx={{
          ...ADORNMENT_BTN,
          animation: canLevelUp ? "flash 1s infinite" : "none",
        }}
      >
        {canLevelUp ? (
          <ExpIcon style={ADORNMENT_IMG} />
        ) : (
          <ExpDisabledIcon style={ADORNMENT_IMG} />
        )}
      </IconButton>
    </InputAdornment>
  );
}
