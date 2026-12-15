import { Box, Card, Paper } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useThemeStore } from "/src/store/themeStore";
import PcHeader, { PcNameBar } from "./panels/PcHeader";
import PcStatsSummary from "/src/components/shared/actors/common/PcStatsSummary";
import PcAffinities from "./panels/PcAffinities";
import PcTraitsDescription from "./panels/PcTraitsDescription";
import PcClasses from "/src/components/shared/actors/common/PcClasses";
import PlayerBonds from "./playerSheet/PlayerBonds";
import CardLoadout from "./playerSheet/CardLoadout";
import PlayerEquipment from "./playerSheet/PlayerEquipment";
import PlayerNotes from "./playerSheet/PlayerNotes";
import PcOthers from "./panels/optional/PcOthers";
import PcCompanion from "./panels/optional/PcCompanion";
import PcRituals from "./panels/optional/PcRituals";
import PcQuirk from "./panels/optional/PcQuirk";
import PcCampActivities from "./panels/optional/PcCampActivities";
import PcZeroPower from "./panels/optional/PcZeroPower";
import PcMnemoReceptacle from "./panels/optional/PcMnemoReceptacle";
import PcVehicle from "./panels/optional/PcVehicle";
import PcControlsPanel from "./panels/PcControlsPanel";

const paperSx = (secondary) => ({
  borderRadius: "8px",
  border: "2px solid",
  borderColor: secondary,
  overflow: "hidden",
  containerType: "inline-size",
});

function PortraitStatsCard({
  sharedProps,
  characterImage,
  updateMaxStats,
  secondary,
  theme,
}) {
  return (
    <>
      {/* Mobile: portrait card stacked above stats card */}
      <Paper
        elevation={3}
        sx={{
          ...paperSx(secondary),
          "@container (min-width: 521px)": { display: "none" },
        }}
      >
        <Box
          sx={{
            height: 220,
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          <PcHeader
            {...sharedProps}
            characterImage={characterImage}
            hideNameBar
            compactPortraitOnly
          />
        </Box>
      </Paper>
      <Paper
        elevation={3}
        sx={{
          ...paperSx(secondary),
          mt: 1.5,
          "@container (min-width: 521px)": { display: "none" },
        }}
      >
        <PcStatsSummary
          {...sharedProps}
          updateMaxStats={updateMaxStats}
          scale="sm"
        />
        <PcAffinities {...sharedProps} scale="sm" />
      </Paper>

      {/* Desktop: portrait + stats side by side in one card */}
      <Paper
        elevation={3}
        sx={{
          ...paperSx(secondary),
          "@container (max-width: 520px)": { display: "none" },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "stretch" }}>
          <Box
            sx={{
              flexShrink: 0,
              width: { xs: 120, sm: 150, md: 170 },
              maxWidth: "25%",
              overflow: "hidden",
              alignSelf: "stretch",
              borderRight: `1px solid ${theme.palette.divider}`,
            }}
          >
            <PcHeader
              {...sharedProps}
              characterImage={characterImage}
              hideNameBar
              compactPortraitOnly
            />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0, containerType: "inline-size" }}>
            <PcStatsSummary
              {...sharedProps}
              updateMaxStats={updateMaxStats}
              scale="lg"
            />
          </Box>
        </Box>
        <PcAffinities {...sharedProps} scale="lg" />
      </Paper>
    </>
  );
}

export default function PcActorCard({
  pc,
  isInteractive = false,
  isOwner = false,
  onUpdate,
  onQuickCheck,
  characterImage,
  canLevelUpFromExp = false,
  onLevelUpRequest,
  updateMaxStats,
  optionalRules = {},
  clockSections,
  setClockSections,
  clockState,
  setClockState,
  nameError = false,
}) {
  const theme = useTheme();
  const secondary = theme.palette.secondary.main;
  const actorSheetEffectsEnabled = useThemeStore(
    (s) => s.customization.actorSheetEffectsEnabled,
  );

  // Owner always has edit access to core data tabs regardless of preview toggle.
  const ownerInteractive = isOwner || isInteractive;

  const sharedProps = { pc, isInteractive, onUpdate, onQuickCheck };
  const ownerSharedProps = {
    pc,
    isInteractive: ownerInteractive,
    onUpdate,
    onQuickCheck,
  };
  const _psProps = {
    player: pc,
    setPlayer: onUpdate,
    isEditMode: isInteractive,
    isCharacterSheet: false,
  };
  const ownerPsProps = {
    player: pc,
    setPlayer: onUpdate,
    isEditMode: ownerInteractive,
    isCharacterSheet: false,
  };
  const portraitCardProps = {
    sharedProps,
    characterImage,
    updateMaxStats,
    secondary,
    theme,
  };

  const noEffects = actorSheetEffectsEnabled === false;
  const isDark = theme.palette.mode === "dark";

  return (
    <Box sx={{ containerType: "inline-size" }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: "8px",
          border: "2px solid",
          borderColor: secondary,
          overflow: "hidden",
          mb: 1.5,
          ...(noEffects
            ? {
                backgroundColor: isDark ? "#1e1e1e" : "#ffffff",
                backgroundImage: "none",
                boxShadow: "none",
                border: isDark ? "1px solid #333333" : "1px solid #d0d0d0",
                borderRadius: "4px",
                "& .MuiPaper-root, & .MuiCard-root": {
                  backgroundImage: "none",
                  boxShadow: "none",
                },
                "& .MuiTypography-root": { textShadow: "none" },
              }
            : {}),
        }}
      >
        <PcNameBar
          {...sharedProps}
          canLevelUpFromExp={canLevelUpFromExp}
          onLevelUpRequest={onLevelUpRequest}
          updateMaxStats={updateMaxStats}
          nameError={nameError}
        />
      </Card>

      <Box
        sx={{
          display: "grid",
          gap: 1.5,
          gridTemplateColumns: "1fr",
          gridTemplateAreas: `"portrait" "left" "right"`,
          "@container (min-width: 900px)": {
            gridTemplateColumns: "1fr 1fr",
            gridTemplateAreas: `"left right"`,
          },
        }}
      >
        <Box
          sx={{
            gridArea: "portrait",
            "@container (min-width: 900px)": { display: "none" },
          }}
        >
          <PortraitStatsCard {...portraitCardProps} />
          <Box
            sx={{
              mt: 1.5,
              "@container (min-width: 900px)": { display: "none" },
            }}
          >
            <PcControlsPanel {...sharedProps} canAdjust={ownerInteractive} />
            <PcTraitsDescription {...sharedProps} />
          </Box>
        </Box>

        {/* Left column */}
        <Box
          sx={{
            gridArea: "left",
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              display: "none",
              "@container (min-width: 900px)": { display: "block" },
            }}
          >
            <PortraitStatsCard {...portraitCardProps} />
          </Box>
          <Box
            sx={{
              display: "none",
              "@container (min-width: 900px)": { display: "block" },
            }}
          >
            <PcControlsPanel {...sharedProps} canAdjust={ownerInteractive} />
            <PcTraitsDescription {...sharedProps} />
          </Box>

          <PlayerBonds {...ownerPsProps} isEditMode={isInteractive} />
          <CardLoadout
            {...ownerPsProps}
            isOwner={ownerInteractive}
            showHeader
            showSideDivider
            showSupportColumn={false}
          />
          <PcVehicle {...sharedProps} />
          <PlayerEquipment {...ownerPsProps} isLocked={!isInteractive} />
          <PlayerNotes
            {...ownerPsProps}
            isEditMode={isInteractive}
            defaultExpanded={!ownerInteractive}
            speaker={pc?.name ?? ""}
          />
          <PcRituals
            {...sharedProps}
            clockSections={clockSections}
            setClockSections={setClockSections}
            clockState={clockState}
            setClockState={setClockState}
          />
          {optionalRules.zeroPower && <PcZeroPower {...sharedProps} />}
          {optionalRules.campActivities && (
            <PcCampActivities {...sharedProps} />
          )}
          {optionalRules.quirks && <PcQuirk {...sharedProps} />}
          <PcOthers {...sharedProps} />
        </Box>

        <Box
          sx={{
            gridArea: "right",
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          <PcClasses
            {...ownerSharedProps}
            variant="full"
            isLocked={!isInteractive}
            updateMaxStats={updateMaxStats}
            defaultExpanded={!ownerInteractive}
          />
          {/* <PcSpells pc={pc} isInteractive={ownerInteractive} onUpdate={onUpdate} isCharacterSheet={true} /> */}
          {optionalRules.technospheres &&
            ["integrated", "mnemospheres"].includes(
              optionalRules.technospheresVariant ?? "standard",
            ) && <PcMnemoReceptacle {...ownerSharedProps} />}
          <PcCompanion {...sharedProps} />
        </Box>
      </Box>
    </Box>
  );
}
