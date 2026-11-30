import React, {
  useCallback,
  useEffect,
  useState,
  useMemo,
  useRef,
} from "react";
import { flushSync } from "react-dom";
import { useLocation, useParams } from "react-router";
import PlayerActionsMenu from "../../components/shared/actors/pc/PlayerActionsMenu";
import { useDatabase } from "../../hooks/useDatabase";
import { useAppDrawerStore } from "../../store/appDrawerStore";
import { useChatMessagesStore } from "../../store/chatMessagesStore";
import { useThemeStore } from "../../store/themeStore";
import {
  TAB_RAIL_WIDTH,
  APP_DRAWER_WIDTH,
} from "../../components/app-drawer/constants";
import {
  useDrawerScrollTop,
  useDrawerSave,
  useDrawerBottomInset,
} from "../../hooks/useDrawerActions";
import { useDatabaseContext } from "../../context/useDatabaseContext";
import { useTheme, useMediaQuery } from "@mui/material";
import {
  Divider,
  Button,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Box,
  Grid,
  Tooltip,
  Typography,
  Fab,
  Paper,
  BottomNavigation,
  BottomNavigationAction,
  Checkbox,
  Chip,
  Select,
  MenuItem,
  FormControl,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Radio,
  RadioGroup,
  FormControlLabel,
  Snackbar,
  Alert,
} from "@mui/material";
import Layout from "../../components/Layout";
import {
  PlayerSheetFull,
  PlayerSheetCompact,
} from "../../components/shared/actors";
import InformationTab from "../../components/shared/actors/pc/tabs/InformationTab";
import StatsTab from "../../components/shared/actors/pc/tabs/StatsTab";
import ClassesTab from "../../components/shared/actors/pc/tabs/ClassesTab";
import SpellsTab from "../../components/shared/actors/pc/tabs/SpellsTab";
import BackpackTab from "../../components/shared/actors/pc/tabs/BackpackTab";
import NotesTab from "../../components/shared/actors/pc/tabs/NotesTab";
import EffectsTab from "../../components/shared/actors/pc/tabs/EffectsTab";
import { useTranslate } from "../../translation/translate";
import { styled } from "@mui/system";
import {
  BugReport,
  Save,
  Info,
  KeyboardArrowUp,
  FullscreenTwoTone,
  FullscreenExitTwoTone,
  Download,
  Settings,
  Lock,
  LockOpen,
  ExpandMore,
  ExpandLess,
  AutoAwesome,
} from "@mui/icons-material";
import { usePrompt } from "../../hooks/usePrompt";
import deepEqual from "deep-equal";
import html2canvas from "html2canvas";
import Confetti from "react-confetti";
import useDownload from "../../hooks/useDownload";
import HelpFeedbackDialog from "../../components/appbar/HelpFeedbackDialog";
import {
  CharacterSheetIcon,
  StatsIcon,
  ClassesIcon,
  SpellsIcon,
  EquipmentIcon,
  NotesIcon2 as NotesIcon,
} from "../../components/icons";

import {
  fixVerticalLabels,
  expandCompactHeaderForExport,
  expandAccordionsForExport,
  applyPrintModeToClone,
  hideEditControlsInClone,
} from "../../utility/screenshotFix";
import usePrintPDF, { buildAppPDF } from "../../hooks/usePrintPDF";
import ExportDialog from "../../components/shared/actors/pc/export/ExportDialog";
import {
  applyPreSaveTransforms,
  applyPostLoadTransforms,
} from "../../libs/actor";
import { stampSave } from "../../libs/actor/timestamps";
import classList from "../../libs/classes";
import { syncAutomaticClassLevels } from "../../libs/player/classLevelUtils";
import { buildMnemosphere } from "../../libs/mnemospheres";
import CustomHeader from "../../components/common/CustomHeader";
import SettingRow from "../../components/common/SettingRow";
import MigrateFromCompendiumDialog from "/src/libs/player/MigrateFromCompendiumDialog";
import useLevelUpFlow from "../../libs/player/hooks/useLevelUpFlow";
import {
  canLevelUpFromExp as canLevelUpFromExpCheck,
  applyExpLevelUp,
  MAX_LEVEL,
} from "../../libs/player/levelUpLogic";
import { executeCommand } from "../../components/app-drawer/panels/chat/domain/commands";

const ICON_BTN_SX = {
  width: 36,
  height: 36,
  flexShrink: 0,
  border: 1,
  borderColor: "divider",
  borderRadius: 1,
};

export default function PlayerEdit() {
  const { t } = useTranslate();
  const theme = useTheme();
  const secondary = theme.palette.secondary.main;
  const ternary = theme.palette.ternary.main;
  const isSmallScreen = useMediaQuery("(max-width: 899px)");
  const isDesktop = useMediaQuery("(min-width: 769px)");
  const location = useLocation();

  const [isSpecialSkillsModalOpen, setIsSpecialSkillsModalOpen] =
    useState(false);
  // Override toggles disabled for now (nothing reads specialSkillOverrides):
  // const [specialSkillsDraft, setSpecialSkillsDraft] = useState(null);
  const [isOptionalRulesModalOpen, setIsOptionalRulesModalOpen] =
    useState(false);
  const [optionalRulesDraft, setOptionalRulesDraft] = useState(null);
  const [isMigrateDialogOpen, setIsMigrateDialogOpen] = useState(false);

  let params = useParams(); // URL parameters hook

  // UUIDs (crypto.randomUUID) come from IDB on both web and desktop.
  // Firestore auto-IDs are 20-char alphanumeric: never match the UUID pattern.
  const isLocalPlayer =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      params.playerId,
    );

  const localDb = useDatabase("local");
  const cloudDb = useDatabase("cloud");
  const { cloudUser: user, dbMode } = useDatabaseContext();

  const localRef = localDb.doc("player-personal", params.playerId);
  const cloudRef = cloudDb.doc("player-personal", params.playerId);

  // Both hooks are always called, then we choose the source.
  const [localPlayer, localLoading, localError] =
    localDb.useDocumentData(localRef);
  const [cloudPlayer, cloudLoading, cloudError] =
    cloudDb.useDocumentData(cloudRef);

  const requestedMode =
    location?.state?.dbMode === "local" || location?.state?.dbMode === "cloud"
      ? location.state.dbMode
      : null;

  const hasLocalPlayer = Boolean(localPlayer);
  const hasCloudPlayer = Boolean(cloudPlayer);

  let resolvedMode;
  if (requestedMode) {
    resolvedMode = requestedMode;
  } else if (hasLocalPlayer && !hasCloudPlayer) {
    resolvedMode = "local";
  } else if (hasCloudPlayer && !hasLocalPlayer) {
    resolvedMode = "cloud";
  } else if (isLocalPlayer) {
    resolvedMode = "local";
  } else {
    resolvedMode = dbMode === "local" ? "local" : "cloud";
  }

  const isUsingLocalDb = resolvedMode === "local";
  const db = isUsingLocalDb ? localDb : cloudDb;
  const ref = isUsingLocalDb ? localRef : cloudRef;
  const activeSetDoc = useCallback((r, data) => db.setDoc(r, data), [db]);
  const player = isUsingLocalDb ? localPlayer : cloudPlayer;
  const playerLoading = isUsingLocalDb ? localLoading : cloudLoading;
  const playerError = isUsingLocalDb ? localError : cloudError;

  const [isUpdated, setIsUpdated] = useState(false); // State for unsaved changes
  const isUpdatedRef = useRef(false);
  useEffect(() => {
    isUpdatedRef.current = isUpdated;
  }, [isUpdated]);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [playerTemp, setPlayerTemp] = useState(() =>
    player
      ? applyPostLoadTransforms(JSON.parse(JSON.stringify(player)))
      : player,
  );
  const [openTab, setOpenTab] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const setDrawerIsOpen = useAppDrawerStore((s) => s.setIsOpen);
  const setDrawerActiveTab = useAppDrawerStore((s) => s.setActiveTab);
  const setChatComposerPrefill = useAppDrawerStore(
    (s) => s.setChatComposerPrefill,
  );
  const addChatMessage = useChatMessagesStore((s) => s.addMessage);
  const setChatActorDocOverride = useAppDrawerStore(
    (s) => s.setChatActorDocOverride,
  );
  const appDrawerOpen = useThemeStore((s) => s.drawerOpen);
  const bottomNavRef = useDrawerBottomInset();
  const [savedSnackbarOpen, setSavedSnackbarOpen] = useState(false);
  const [saveErrorSnackbarOpen, setSaveErrorSnackbarOpen] = useState(false);
  const [nameError, setNameError] = useState(false);
  const [nameErrorSnackbarOpen, setNameErrorSnackbarOpen] = useState(false);
  const [compactView, setCompactView] = useState(false);
  const [compactViewExpanded, setCompactViewExpanded] = useState(false);

  const [ritualClockSections, setRitualClockSections] = useState(4);
  const [ritualClockState, setRitualClockState] = useState(
    new Array(4).fill(false),
  );

  const [isSheetEditMode, setIsSheetEditMode] = useState(true);
  const [isBugDialogOpen, setIsBugDialogOpen] = useState(false);
  const {
    levelUpDialogOpen,
    levelUpCelebrationOpen,
    openLevelUpDialog,
    closeLevelUpDialog,
    closeCelebration,
    confirmLevelUp,
  } = useLevelUpFlow();
  const [confettiSize, setConfettiSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  });
  const [mnemoLevelUpId, setMnemoLevelUpId] = useState(null);

  // Local players are always owned by whoever is running the app.
  // Cloud players require a matching Firebase UID.
  const isOwner =
    isUsingLocalDb || Boolean(user && player && user.uid === player.uid);
  const isEditMode = isOwner && isSheetEditMode;

  useEffect(() => {
    if (nameError && playerTemp?.name?.trim()) {
      setNameError(false);
    }
  }, [nameError, playerTemp?.name]);

  const handleSave = useCallback(async () => {
    if (!playerTemp?.name?.trim()) {
      setNameError(true);
      setNameErrorSnackbarOpen(true);
      return;
    }
    const playerToSave = {
      ...playerTemp,
      settings: {
        ...playerTemp?.settings,
        defaultView: compactView ? "compact" : "normal",
      },
    };
    try {
      await activeSetDoc(ref, stampSave(applyPreSaveTransforms(playerToSave)));
      setIsUpdated(false);
      setSavedSnackbarOpen(true);
    } catch (error) {
      console.error("Failed to save player:", error);
      setSaveErrorSnackbarOpen(true);
    }
  }, [ref, playerTemp, compactView, activeSetDoc]);

  const handleCtrlS = useCallback(
    (e) => {
      if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        if (!isOwner) return;
        handleSave();
      }
    },
    [isOwner, handleSave],
  );

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 200);
    window.addEventListener("scroll", handleScroll);
    document.addEventListener("keydown", handleCtrlS);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("keydown", handleCtrlS);
    };
  }, [handleCtrlS]);

  useEffect(() => {
    const onResize = () =>
      setConfettiSize({ width: window.innerWidth, height: window.innerHeight });
    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Sync incoming changes only when there are no unsaved local edits
  useEffect(() => {
    if (!player || isUpdatedRef.current) return;
    const updatedPlayerTemp = applyPostLoadTransforms(
      JSON.parse(JSON.stringify(player)),
    );
    setPlayerTemp(updatedPlayerTemp);
    setIsUpdated(false);
    setCompactView(updatedPlayerTemp?.settings?.defaultView === "compact");
  }, [player]);

  useEffect(() => {
    setChatActorDocOverride(
      playerTemp ? JSON.parse(JSON.stringify(playerTemp)) : null,
    );
    return () => {
      setChatActorDocOverride(null);
    };
  }, [playerTemp, setChatActorDocOverride]);

  const playerBaseline = useMemo(() => {
    if (!player) return null;
    return applyPreSaveTransforms(JSON.parse(JSON.stringify(player)));
  }, [player]);

  useEffect(() => {
    const current = playerTemp
      ? applyPreSaveTransforms(playerTemp)
      : playerTemp;
    setIsUpdated(!deepEqual(current, playerBaseline));
  }, [playerTemp, playerBaseline]);

  useDrawerSave({ canSave: isOwner && isUpdated, onSave: handleSave });
  useDrawerScrollTop(showScrollTop);

  usePrompt(t("unsaved_changes"), isUpdated);

  const [download] = useDownload();
  const [printPDF] = usePrintPDF();
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState(false);

  useEffect(() => {
    const images = document.querySelectorAll("img");
    const promises = [];
    images.forEach((image) => {
      if (!image.complete) {
        promises.push(
          new Promise((resolve) => {
            image.onload = resolve;
          }),
        );
      }
    });
    Promise.all(promises).then(() => setImagesLoaded(true));
    return () => {
      images.forEach((image) => {
        image.onload = null;
      });
    };
  }, [playerTemp]);

  const captureCanvas = async (settings = {}) => {
    if (!imagesLoaded) return null;
    const {
      theme: themeOption = "current",
      scale = 2,
      printMode = false,
    } = settings;
    const elementId = compactView ? "character-sheet-short" : "character-sheet";
    const element = document.getElementById(elementId);
    if (!element) return null;
    const originalWidth = element.style.width;
    const originalMaxHeight = element.style.maxHeight;
    const originalOverflow = element.style.overflow;
    const captureWidth = compactView ? "600px" : "1400px";
    let bgColor;
    if (themeOption === "light" || printMode) {
      bgColor = "#ffffff";
    } else if (themeOption === "dark") {
      bgColor = "#121212";
    } else {
      bgColor =
        theme.palette.mode === "dark"
          ? theme.palette.background.default
          : "#ffffff";
    }
    try {
      element.style.width = captureWidth;
      element.style.maxHeight = "none";
      element.style.overflow = "visible";
      const canvas = await html2canvas(element, {
        useCORS: true,
        allowTaint: true,
        logging: false,
        scale,
        backgroundColor: bgColor,
        windowWidth: compactView ? 600 : 1400,
        onclone: (clonedDoc) => {
          fixVerticalLabels(element, clonedDoc);
          expandCompactHeaderForExport(element, clonedDoc);
          hideEditControlsInClone(clonedDoc, elementId);
          if (settings.format === "app-pdf") {
            expandAccordionsForExport(element, clonedDoc);
          }
          if (printMode) {
            applyPrintModeToClone(clonedDoc, elementId);
          }
        },
      });
      element.style.width = originalWidth;
      element.style.maxHeight = originalMaxHeight;
      element.style.overflow = originalOverflow;
      return { canvas, element, scale };
    } catch (error) {
      console.error("Error capturing canvas:", error);
      element.style.width = originalWidth;
      element.style.maxHeight = originalMaxHeight;
      element.style.overflow = originalOverflow;
      return null;
    }
  };

  const handleExport = async (settings) => {
    setIsExporting(true);
    const wasEditMode = isSheetEditMode;
    if (wasEditMode) {
      flushSync(() => setIsSheetEditMode(false));
      await new Promise((r) => requestAnimationFrame(r));
      await new Promise((r) => requestAnimationFrame(r));
      await new Promise((r) => setTimeout(r, 50));
    }
    try {
      if (settings.format === "pdf") {
        await printPDF(playerTemp);
      } else if (settings.format === "app-pdf") {
        const expandClassBtn = document.querySelector(
          "[data-expand-all-classes='collapsed']",
        );
        const expandMnemoBtn = document.querySelector(
          "[data-expand-all-mnemo='collapsed']",
        );
        if (expandClassBtn) expandClassBtn.click();
        if (expandMnemoBtn) expandMnemoBtn.click();
        if (expandClassBtn || expandMnemoBtn) {
          await new Promise((r) => setTimeout(r, 350)); // wait for MUI transitions
        }
        const result = await captureCanvas({ ...settings, scale: 1 });
        if (result) {
          await buildAppPDF(
            result.canvas,
            result.element,
            result.scale,
            `${playerTemp.name ?? "character"}_sheet.pdf`,
          );
        }
      } else {
        const result = await captureCanvas(settings);
        if (result) {
          await download(
            result.canvas.toDataURL("image/png"),
            `${playerTemp.name ?? "character"}_sheet.png`,
          );
        }
      }
      setExportDialogOpen(false);
    } catch (err) {
      console.error("Export error:", err);
    } finally {
      if (wasEditMode) setIsSheetEditMode(true);
      setIsExporting(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setOpenTab(newValue);
    setDrawerOpen(false);
    setDrawerIsOpen(false);
  };

  const toggleDrawer = (open) => (event) => {
    if (
      event.type === "keydown" &&
      (event.key === "Tab" || event.key === "Shift")
    ) {
      return;
    }
    setDrawerOpen(open);
    setDrawerIsOpen(open);
  };

  const handleQuickCheck = useCallback(
    (payload) => {
      if (typeof payload === "string") {
        const kind = payload;
        if (kind === "group") return;
        if (!["attribute", "open", "opposed"].includes(kind)) return;
        setDrawerActiveTab("chat");
        setChatComposerPrefill(`/check ${kind} `);
        setDrawerIsOpen(true);
        return;
      }
      const normalizedKind =
        payload?.kind === "attribute" ? "attribute" : "open";
      const primary = payload?.primary || "dex";
      const secondary = payload?.secondary || "ins";
      const modifier = Number(payload?.modifier) || 0;
      const hasDifficulty =
        Number.isFinite(payload?.difficulty) && Number(payload?.difficulty) > 0;
      const difficulty = hasDifficulty ? Number(payload.difficulty) : null;
      const command = [
        "/check",
        normalizedKind,
        primary,
        secondary,
        String(modifier),
        ...(difficulty != null ? [String(difficulty)] : []),
      ].join(" ");
      const result = executeCommand(command, {
        speaker: playerTemp?.name || "Player",
        playerDoc: playerTemp || null,
      });
      if (result && result.ok) {
        result.messages.forEach(addChatMessage);
      } else {
        setChatComposerPrefill(command);
      }
      setDrawerActiveTab("chat");
      setDrawerIsOpen(true);
    },
    [
      addChatMessage,
      playerTemp,
      setDrawerActiveTab,
      setChatComposerPrefill,
      setDrawerIsOpen,
    ],
  );

  const recalculatePlayerMaxStats = useCallback((prevPlayer) => {
    const mig = Number(prevPlayer.attributes?.might?.base) || 0;
    const wil = Number(prevPlayer.attributes?.willpower?.base) || 0;
    const lvl = Number(prevPlayer.lvl) || 0;

    const baseMaxHP = mig * 5 + lvl;
    const baseMaxMP = wil * 5 + lvl;

    let hpBonus = 0;
    let mpBonus = 0;
    let ipBonus = 0;

    const innateClassesPE =
      prevPlayer.settings?.optionalRules?.innateClasses ?? [];
    const isTechnospheresPE =
      prevPlayer.settings?.optionalRules?.technospheres ?? false;
    const technospheresVariantPE =
      prevPlayer.settings?.optionalRules?.technospheresVariant ?? "standard";
    const usesInnateClassRulesPE =
      isTechnospheresPE && technospheresVariantPE !== "hoplospheres";
    (prevPlayer.classes || []).forEach((cls) => {
      if (!cls.benefits) return;
      if (usesInnateClassRulesPE && !innateClassesPE.includes(cls.name)) return;
      hpBonus += Number(cls.benefits.hpplus) || 0;
      mpBonus += Number(cls.benefits.mpplus) || 0;
      ipBonus += Number(cls.benefits.ipplus) || 0;
    });

    if (
      isTechnospheresPE &&
      (technospheresVariantPE === "standard" ||
        technospheresVariantPE === "mnemospheres")
    ) {
      hpBonus += 5;
      mpBonus += 5;
    }

    if (prevPlayer.modifiers) {
      hpBonus +=
        Number(prevPlayer.resources?.hp.bonus ?? prevPlayer.modifiers.hp) || 0;
      mpBonus +=
        Number(prevPlayer.resources?.mp.bonus ?? prevPlayer.modifiers.mp) || 0;
      ipBonus += Number(prevPlayer.modifiers.ip) || 0;
    }

    // Guardian: Fortress Skill Bonus
    const fortressBonus = (prevPlayer.classes || [])
      .map((cls) => cls.skills || [])
      .flat()
      .filter((skill) => skill.specialSkill === "Fortress")
      .map((skill) => (Number(skill.currentLvl) || 0) * 3)
      .reduce((a, b) => a + b, 0);
    hpBonus += fortressBonus;

    // Loremaster: Focused Skill Bonus
    const focusedBonus = (prevPlayer.classes || [])
      .map((cls) => cls.skills || [])
      .flat()
      .filter((skill) => skill.specialSkill === "Focused")
      .map((skill) => (Number(skill.currentLvl) || 0) * 3)
      .reduce((a, b) => a + b, 0);
    mpBonus += focusedBonus;

    const maxHP = baseMaxHP + hpBonus;
    const maxMP = baseMaxMP + mpBonus;
    const maxIP = 6 + ipBonus;

    return {
      ...prevPlayer,
      stats: {
        hp: {
          ...prevPlayer.stats.hp,
          max: maxHP,
          current: Math.min(Number(prevPlayer.stats.hp.current) || 0, maxHP),
        },
        mp: {
          ...prevPlayer.stats.mp,
          max: maxMP,
          current: Math.min(Number(prevPlayer.stats.mp.current) || 0, maxMP),
        },
        ip: {
          ...prevPlayer.stats.ip,
          max: maxIP,
          current: Math.min(Number(prevPlayer.stats.ip.current) || 0, maxIP),
        },
      },
    };
  }, []);

  const updateMaxStats = useCallback(() => {
    setPlayerTemp((prevPlayer) =>
      prevPlayer ? recalculatePlayerMaxStats(prevPlayer) : prevPlayer,
    );
  }, [recalculatePlayerMaxStats]);

  const handleBugDialogClose = () => {
    setIsBugDialogOpen(false);
  };

  const settings = playerTemp?.settings ?? {};
  const defaultView = settings.defaultView === "compact" ? "compact" : "normal";
  const expandAllSections = settings.expandAllSections ?? true;
  const advancement = settings.advancement ?? false;
  const automaticClassLevel =
    (settings.optionalRules?.technospheres ?? false) ||
    settings.automaticClassLevel !== false;
  const autoEquipUnarmed = settings.autoEquipUnarmed ?? false;

  const inv = playerTemp?.equipment?.[0];
  const unarmedStrikeOptions = [
    ...(inv?.weapons ?? []).map((w, i) => ({
      source: "weapons",
      name: w.name,
      index: i,
    })),
    ...(inv?.customWeapons ?? []).map((w, i) => ({
      source: "customWeapons",
      name: w.name,
      index: i,
    })),
  ];
  const defaultUnarmedStrikeRef =
    settings.defaultUnarmedStrikeRef ??
    unarmedStrikeOptions.find((o) => o.name === "Unarmed Strike") ??
    null;
  const canLevelUpFromExp =
    (parseInt(playerTemp?.info?.exp, 10) || 0) >= 10 &&
    (playerTemp?.lvl || 0) < MAX_LEVEL;

  const clearAllSlottedState = (player) => {
    const eq0 = player?.equipment?.[0];
    if (!eq0) return player;
    const banks = [
      "customWeapons",
      "armor",
      "weapons",
      "shields",
      "accessories",
    ];
    const eq0New = { ...eq0, mnemoReceptacle: [] };
    for (const bank of banks) {
      if (eq0New[bank]) {
        eq0New[bank] = eq0New[bank].map((item) =>
          item.slotted?.length ? { ...item, slotted: [] } : item,
        );
      }
    }
    const equipment = player.equipment
      ? [eq0New, ...player.equipment.slice(1)]
      : [eq0New];
    return { ...player, equipment };
  };

  const applyMnemoLevelUp = (player, mnemoId) => {
    if (!mnemoId) return player;
    const eq0 = player.equipment?.[0];
    if (!eq0) return player;
    const mnemospheres = (eq0.mnemospheres ?? []).map((m) => {
      if (m.id !== mnemoId) return m;
      const newLvl = Math.min(5, (m.lvl ?? 1) + 1);
      const rebuilt = buildMnemosphere(m.class, newLvl);
      // Merge any skills that exist in the class definition but not yet on this sphere
      const existingNames = new Set((m.skills ?? []).map((s) => s.name));
      const newSkills = rebuilt.skills.filter(
        (s) => !existingNames.has(s.name),
      );
      // Merge heroic the same way as skills, preserve existing, add any new ones
      const existingHeroicNames = new Set((m.heroic ?? []).map((h) => h.name));
      const newHeroic = rebuilt.heroic.filter(
        (h) => !existingHeroicNames.has(h.name),
      );
      return {
        ...m,
        lvl: newLvl,
        heroic: [...(m.heroic ?? []), ...newHeroic],
        skills: [...(m.skills ?? []), ...newSkills],
      };
    });
    const equipment = [
      { ...eq0, mnemospheres },
      ...(player.equipment?.slice(1) ?? []),
    ];
    return { ...player, equipment };
  };

  const optionalRules = {
    quirks: settings.optionalRules?.quirks ?? false,
    campActivities: settings.optionalRules?.campActivities ?? false,
    zeroPower: settings.optionalRules?.zeroPower ?? false,
    technospheres: settings.optionalRules?.technospheres ?? false,
    technospheresVariant:
      settings.optionalRules?.technospheresVariant ?? "standard",
    innateClasses: settings.optionalRules?.innateClasses ?? [],
  };
  const canInvestMnemosphereLevel = optionalRules.technospheres && advancement;

  const updatePlayerSettings = useCallback((updater) => {
    setPlayerTemp((prev) => {
      if (!prev) return prev;
      const currentSettings = prev.settings ?? {};
      const nextSettings =
        typeof updater === "function" ? updater(currentSettings) : updater;
      return { ...prev, settings: nextSettings };
    });
  }, []);

  const allSpecialSkills = useMemo(() => {
    const specialSkills = classList
      .flatMap((cls) => cls.skills ?? [])
      .map((skill) => skill.specialSkill)
      .filter(Boolean);
    return Array.from(new Set(specialSkills)).sort((a, b) =>
      a.localeCompare(b),
    );
  }, []);

  const activeSpecialSkillMap = useMemo(() => {
    const grouped = new Map();
    (playerTemp?.classes ?? []).forEach((cls) => {
      (cls.skills ?? []).forEach((skill) => {
        if (!skill?.specialSkill || !skill.currentLvl) return;
        const key = skill.specialSkill;
        const existing = grouped.get(key);
        if (existing) {
          existing.levels.push(skill.currentLvl);
          existing.classes.push(cls.name || t("Class"));
        } else {
          grouped.set(key, {
            name: key,
            levels: [skill.currentLvl],
            classes: [cls.name || t("Class")],
          });
        }
      });
    });

    const normalized = new Map();
    Array.from(grouped.values()).forEach((entry) => {
      normalized.set(entry.name, {
        ...entry,
        level: Math.max(...entry.levels),
        classList: Array.from(new Set(entry.classes)),
      });
    });

    return normalized;
  }, [playerTemp?.classes, t]);

  const handleDefaultViewChange = (value) => {
    updatePlayerSettings((prevSettings) => ({
      ...prevSettings,
      defaultView: value,
    }));
    setCompactView(value === "compact");
  };

  const handleExpandAllSectionsChange = (checked) => {
    updatePlayerSettings((prevSettings) => ({
      ...prevSettings,
      expandAllSections: checked,
    }));
  };

  const handleAdvancementChange = (checked) => {
    updatePlayerSettings((prevSettings) => ({
      ...prevSettings,
      advancement: checked,
    }));
  };

  const handleAutomaticClassLevelChange = (checked) => {
    setPlayerTemp((prev) => {
      if (!prev) return prev;
      const nextPlayer = {
        ...prev,
        settings: {
          ...(prev.settings ?? {}),
          automaticClassLevel: checked,
        },
      };
      return checked ? syncAutomaticClassLevels(nextPlayer) : nextPlayer;
    });
  };

  const handleAutoEquipUnarmedChange = (checked) => {
    updatePlayerSettings((prevSettings) => ({
      ...prevSettings,
      autoEquipUnarmed: checked,
    }));
  };

  const handleDefaultUnarmedStrikeChange = (ref) => {
    updatePlayerSettings((prev) => ({
      ...prev,
      defaultUnarmedStrikeRef: ref,
    }));
  };

  if (playerLoading) {
    return (
      <Layout>
        <Box sx={{ p: 3 }}>
          <Typography variant="h6">{t("Loading player...")}</Typography>
        </Box>
      </Layout>
    );
  }

  if (playerError) {
    return (
      <Layout>
        <Box sx={{ p: 3 }}>
          <Typography variant="h6">
            {t("Could not load this player.")}
          </Typography>
        </Box>
      </Layout>
    );
  }

  if (!playerTemp) {
    return (
      <Layout>
        <Box sx={{ p: 3 }}>
          <Typography variant="h6">{t("Player not found.")}</Typography>
        </Box>
      </Layout>
    );
  }

  return (
    <Layout unsavedChanges={isUpdated}>
      <Box>
        {isSmallScreen ? (
          <>
            <Drawer
              anchor="bottom"
              open={drawerOpen}
              onClose={toggleDrawer(false)}
              sx={{ zIndex: 1300 }}
            >
              <List>
                <ListItem onClick={(e) => handleTabChange(e, 0)}>
                  <CharacterSheetIcon color="black" size="1.5em" />
                  <ListItemText primary={t("Player Sheet")} sx={{ ml: 1 }} />
                </ListItem>
                <Divider />
                <ListItem onClick={(e) => handleTabChange(e, 1)}>
                  <Info />
                  <ListItemText primary={t("Informations")} sx={{ ml: 1 }} />
                </ListItem>
                <ListItem onClick={(e) => handleTabChange(e, 2)}>
                  <StatsIcon color="black" size="1.5em" />
                  <ListItemText primary={t("Stats")} sx={{ ml: 1 }} />
                </ListItem>
                <ListItem onClick={(e) => handleTabChange(e, 3)}>
                  <ClassesIcon color="black" size="1.5em" />
                  <ListItemText primary={t("Classes")} sx={{ ml: 1 }} />
                </ListItem>
                <ListItem onClick={(e) => handleTabChange(e, 4)}>
                  <SpellsIcon color="black" size="1.5em" />
                  <ListItemText primary={t("Spells")} sx={{ ml: 1 }} />
                </ListItem>
                <ListItem onClick={(e) => handleTabChange(e, 5)}>
                  <EquipmentIcon color="black" size="1.5em" />
                  <ListItemText primary={t("Backpack")} sx={{ ml: 1 }} />
                </ListItem>
                <ListItem onClick={(e) => handleTabChange(e, 6)}>
                  <NotesIcon color="black" size="1.5em" />
                  <ListItemText primary={t("Notes")} sx={{ ml: 1 }} />
                </ListItem>
                <ListItem onClick={(e) => handleTabChange(e, 7)}>
                  <AutoAwesome />
                  <ListItemText primary={t("Effects")} sx={{ ml: 1 }} />
                </ListItem>
                <ListItem onClick={(e) => handleTabChange(e, 8)}>
                  <Settings />
                  <ListItemText primary={t("Settings")} sx={{ ml: 1 }} />
                </ListItem>
              </List>
            </Drawer>
          </>
        ) : (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <TabsList primary={ternary}>
              <Tab
                onClick={(e) => handleTabChange(e, 0)}
                isActive={openTab === 0}
              >
                {t("Player Sheet")}
              </Tab>
              <Tab
                onClick={(e) => handleTabChange(e, 1)}
                isActive={openTab === 1}
              >
                {t("Informations")}
              </Tab>
              <Tab
                onClick={(e) => handleTabChange(e, 2)}
                isActive={openTab === 2}
              >
                {t("Stats")}
              </Tab>
              <Tab
                onClick={(e) => handleTabChange(e, 3)}
                isActive={openTab === 3}
              >
                {t("Classes")}
              </Tab>
              <Tab
                onClick={(e) => handleTabChange(e, 4)}
                isActive={openTab === 4}
              >
                {t("Spells")}
              </Tab>
              <Tab
                onClick={(e) => handleTabChange(e, 5)}
                isActive={openTab === 5}
              >
                {t("Backpack")}
              </Tab>
              <Tab
                onClick={(e) => handleTabChange(e, 6)}
                isActive={openTab === 6}
              >
                {t("Notes")}
              </Tab>
              <Tab
                onClick={(e) => handleTabChange(e, 7)}
                isActive={openTab === 7}
              >
                {t("Effects")}
              </Tab>
              <Tab
                onClick={(e) => handleTabChange(e, 8)}
                isActive={openTab === 8}
                sx={{ minWidth: 48 }}
              >
                <Settings />
              </Tab>
            </TabsList>
          </Box>
        )}

        {/* Compact View Toggle: only show when on Player Sheet tab */}
        {openTab === 0 && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              mb: 2,
              px: 1,
              "& .MuiButton-root": { height: 36 },
            }}
          >
            <Button
              variant="contained"
              color="primary"
              onClick={() => setExportDialogOpen(true)}
              startIcon={<Download />}
              sx={{ flex: 1, minWidth: 0, whiteSpace: "nowrap" }}
            >
              <Box
                component="span"
                sx={{ overflow: "hidden", textOverflow: "ellipsis" }}
              >
                {t("Download Character Sheet")}
              </Box>
            </Button>
            {isSmallScreen ? (
              <Tooltip
                title={compactView ? t("Normal View") : t("Compact View")}
              >
                <IconButton
                  aria-label={
                    compactView ? t("Normal View") : t("Compact View")
                  }
                  onClick={() => setCompactView(!compactView)}
                  sx={ICON_BTN_SX}
                >
                  {compactView ? (
                    <FullscreenTwoTone />
                  ) : (
                    <FullscreenExitTwoTone />
                  )}
                </IconButton>
              </Tooltip>
            ) : (
              <Button
                variant="outlined"
                color="primary"
                onClick={() => setCompactView(!compactView)}
                sx={{ flex: 1 }}
              >
                {compactView ? t("Normal View") : t("Compact View")}
              </Button>
            )}
            {isOwner && (
              <Tooltip
                title={
                  isSheetEditMode
                    ? t("Switch to Preview Mode")
                    : t("Switch to Edit Mode")
                }
              >
                <IconButton
                  aria-label={
                    isSheetEditMode
                      ? t("Switch to Preview Mode")
                      : t("Switch to Edit Mode")
                  }
                  aria-pressed={isSheetEditMode}
                  onClick={() => setIsSheetEditMode((v) => !v)}
                  sx={{
                    ...ICON_BTN_SX,
                    ...(isSheetEditMode && {
                      bgcolor: "primary.main",
                      borderColor: "primary.main",
                      color: "primary.contrastText",
                      "&:hover": { bgcolor: "primary.dark" },
                    }),
                  }}
                >
                  {isSheetEditMode ? <LockOpen /> : <Lock />}
                </IconButton>
              </Tooltip>
            )}
            {isSmallScreen && compactView && (
              <Tooltip
                title={
                  compactViewExpanded
                    ? t("Collapse Details")
                    : t("Expand Details")
                }
              >
                <IconButton
                  aria-label={
                    compactViewExpanded
                      ? t("Collapse Details")
                      : t("Expand Details")
                  }
                  onClick={() => setCompactViewExpanded((prev) => !prev)}
                  sx={ICON_BTN_SX}
                >
                  {compactViewExpanded ? <ExpandLess /> : <ExpandMore />}
                </IconButton>
              </Tooltip>
            )}
            <PlayerActionsMenu
              player={{ ...playerTemp, id: params.playerId }}
              isLocal={isUsingLocalDb}
              onDownloadImage={() => setExportDialogOpen(true)}
              buttonSx={ICON_BTN_SX}
            />
          </Box>
        )}
        <TabPanel value={0} currentValue={openTab}>
          {compactView ? (
            <Grid
              container
              sx={{
                justifyContent: "center",
                padding: 1,
              }}
            >
              <Grid container size={12}>
                <PlayerSheetCompact
                  pc={playerTemp}
                  onUpdate={setPlayerTemp}
                  isInteractive={isEditMode}
                  isOwner={isOwner}
                  nameError={nameError}
                  optionalRules={optionalRules}
                  characterImage={playerTemp.info.imgurl}
                  id="character-sheet-short"
                  isExpanded={compactViewExpanded}
                  updateMaxStats={updateMaxStats}
                  canLevelUpFromExp={canLevelUpFromExp}
                  onLevelUpRequest={openLevelUpDialog}
                  onToggleEditMode={
                    isOwner ? () => setIsSheetEditMode((v) => !v) : undefined
                  }
                  onAddClass={
                    isEditMode &&
                    !(
                      optionalRules.technospheres &&
                      (playerTemp?.classes?.length ?? 0) >= 3
                    )
                      ? () => setOpenTab(3)
                      : undefined
                  }
                  onAddFeature={isEditMode ? () => setOpenTab(4) : undefined}
                  clockSections={ritualClockSections}
                  setClockSections={setRitualClockSections}
                  clockState={ritualClockState}
                  setClockState={setRitualClockState}
                />
              </Grid>
            </Grid>
          ) : (
            <div id="character-sheet">
              {/* {isOwner && (
                <PlayerControls
                  player={playerTemp}
                  setPlayer={setPlayerTemp}
                  onQuickCheck={handleQuickCheck}
                />
              )} */}
              <PlayerSheetFull
                pc={playerTemp}
                onUpdate={setPlayerTemp}
                isInteractive={isEditMode}
                isOwner={isOwner}
                nameError={nameError}
                onQuickCheck={handleQuickCheck}
                characterImage={playerTemp.info.imgurl}
                updateMaxStats={updateMaxStats}
                canLevelUpFromExp={canLevelUpFromExp}
                onLevelUpRequest={openLevelUpDialog}
                optionalRules={optionalRules}
                clockSections={ritualClockSections}
                setClockSections={setRitualClockSections}
                clockState={ritualClockState}
                setClockState={setRitualClockState}
              />
              {/* <PlayerSkills
                player={playerTemp}
                setPlayer={setPlayerTemp}
                isEditMode={isEditMode}
              />
              <PlayerArcana
                player={playerTemp}
                setPlayer={setPlayerTemp}
                isEditMode={isEditMode}
              />
              <PlayerGadgets
                player={playerTemp}
                setPlayer={setPlayerTemp}
                isEditMode={isEditMode}
              />
              <PlayerMagichant
                player={playerTemp}
                setPlayer={setPlayerTemp}
                isEditMode={isEditMode}
              />
              <PlayerMagiseed
                player={playerTemp}
                setPlayer={setPlayerTemp}
                isEditMode={isEditMode}
              />
              <PlayerSymbol
                player={playerTemp}
                setPlayer={setPlayerTemp}
                isEditMode={isEditMode}
              />
              <PlayerDance
                player={playerTemp}
                setPlayer={setPlayerTemp}
                isEditMode={isEditMode}
              />
              <PlayerGift
                player={playerTemp}
                setPlayer={setPlayerTemp}
                isEditMode={isEditMode}
              />
              <PlayerTherioforms player={playerTemp} />
              <PlayerGourmet
                player={playerTemp}
                setPlayer={setPlayerTemp}
                isEditMode={isEditMode}
              />
              <PlayerInvoker
                player={playerTemp}
                setPlayer={setPlayerTemp}
                isEditMode={isEditMode}
              />
              <PlayerDeck
                player={playerTemp}
                setPlayer={setPlayerTemp}
                isEditMode={isEditMode}
              /> */}
            </div>
          )}
        </TabPanel>
        <TabPanel value={1} currentValue={openTab}>
          <InformationTab
            player={playerTemp}
            setPlayer={setPlayerTemp}
            isOwner={isOwner}
            nameError={nameError}
            optionalRules={optionalRules}
            updateMaxStats={updateMaxStats}
            advancement={advancement}
            onLevelUpRequest={openLevelUpDialog}
            db={db}
          />
        </TabPanel>
        <TabPanel value={2} currentValue={openTab}>
          <StatsTab
            player={playerTemp}
            setPlayer={setPlayerTemp}
            isOwner={isOwner}
            updateMaxStats={updateMaxStats}
          />
        </TabPanel>
        <TabPanel value={3} currentValue={openTab}>
          <ClassesTab
            player={playerTemp}
            setPlayer={setPlayerTemp}
            isOwner={isOwner}
            updateMaxStats={updateMaxStats}
            defaultExpandAll={expandAllSections}
          />
        </TabPanel>
        <TabPanel value={4} currentValue={openTab}>
          <SpellsTab
            player={playerTemp}
            setPlayer={setPlayerTemp}
            isOwner={isOwner}
            defaultExpandAll={expandAllSections}
          />
        </TabPanel>
        <TabPanel value={5} currentValue={openTab}>
          <BackpackTab
            player={playerTemp}
            setPlayer={setPlayerTemp}
            isOwner={isOwner}
          />
        </TabPanel>
        <TabPanel value={6} currentValue={openTab}>
          <NotesTab
            player={playerTemp}
            setPlayer={setPlayerTemp}
            isOwner={isOwner}
          />
        </TabPanel>
        <TabPanel value={7} currentValue={openTab}>
          <EffectsTab
            player={playerTemp}
            setPlayer={setPlayerTemp}
            isEditMode={isOwner}
          />
        </TabPanel>
        <TabPanel value={8} currentValue={openTab}>
          <Paper
            elevation={3}
            sx={{
              p: "15px",
              borderRadius: "8px",
              border: "2px solid",
              borderColor: secondary,
            }}
          >
            <Grid container spacing={2}>
              <Grid size={12}>
                <CustomHeader
                  type="top"
                  headerText={t("Settings")}
                  icon={Settings}
                  showIconButton={false}
                />
              </Grid>
              <Grid size={12}>
                <Box sx={{ px: 2, pb: 2 }}>
                  <SettingRow
                    label={t("Default View")}
                    hint={t("Choose which view opens first in Player Edit.")}
                  >
                    <FormControl
                      variant="outlined"
                      size="small"
                      sx={{ minWidth: 180 }}
                    >
                      <Select
                        value={defaultView}
                        onChange={(e) =>
                          handleDefaultViewChange(e.target.value)
                        }
                      >
                        <MenuItem value="normal">{t("Normal View")}</MenuItem>
                        <MenuItem value="compact">{t("Compact View")}</MenuItem>
                      </Select>
                    </FormControl>
                  </SettingRow>

                  <SettingRow
                    label={t("Expand All Sections")}
                    hint={t(
                      "When enabled, all spell and class sections start expanded on load.",
                    )}
                    compactControl
                  >
                    <Checkbox
                      checked={expandAllSections}
                      onChange={(e) =>
                        handleExpandAllSectionsChange(e.target.checked)
                      }
                    />
                  </SettingRow>

                  <SettingRow
                    label={t("Advancement")}
                    hint={t(
                      "(Placeholder) Toggle to enable features related to character advancement such as guided level up options, and per-level skill management.",
                    )}
                    compactControl
                  >
                    <Checkbox
                      checked={advancement}
                      disabled={optionalRules.technospheres}
                      onChange={(e) =>
                        handleAdvancementChange(e.target.checked)
                      }
                    />
                  </SettingRow>

                  <SettingRow
                    label={t("Automatic Class Leveling")}
                    hint={t(
                      "When enabled, class level is read-only and is derived from the total current skill levels in that class.",
                    )}
                    compactControl
                  >
                    <Checkbox
                      checked={automaticClassLevel}
                      disabled={optionalRules.technospheres}
                      onChange={(e) =>
                        handleAutomaticClassLevelChange(e.target.checked)
                      }
                    />
                  </SettingRow>

                  <SettingRow
                    label={t("Auto-Equip Unarmed Strike")}
                    hint={t(
                      "When a weapon is unequipped from a hand slot, automatically equip Unarmed Strike if that hand is now empty.",
                    )}
                    compactControl
                  >
                    <Checkbox
                      checked={autoEquipUnarmed}
                      onChange={(e) =>
                        handleAutoEquipUnarmedChange(e.target.checked)
                      }
                    />
                  </SettingRow>

                  {autoEquipUnarmed && (
                    <SettingRow
                      label={t("Default Unarmed Strike")}
                      hint={t(
                        "Select the weapon used as the default unarmed strike when a hand slot is empty.",
                      )}
                    >
                      <FormControl
                        variant="outlined"
                        size="small"
                        sx={{ minWidth: 180 }}
                      >
                        <Select
                          value={
                            defaultUnarmedStrikeRef
                              ? `${defaultUnarmedStrikeRef.source}:${defaultUnarmedStrikeRef.index}`
                              : ""
                          }
                          onChange={(e) => {
                            const opt = unarmedStrikeOptions.find(
                              (o) =>
                                `${o.source}:${o.index}` === e.target.value,
                            );
                            if (opt) handleDefaultUnarmedStrikeChange(opt);
                          }}
                        >
                          {unarmedStrikeOptions.map((opt) => (
                            <MenuItem
                              key={`${opt.source}:${opt.index}`}
                              value={`${opt.source}:${opt.index}`}
                            >
                              {opt.name === "Unarmed Strike"
                                ? `★ ${t(opt.name)}`
                                : t(opt.name)}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </SettingRow>
                  )}

                  <SettingRow
                    label={t("Special Skills")}
                    hint={t("View which special skills are active.")}
                  >
                    <Button
                      variant="outlined"
                      size="small"
                      // onClick={() => {
                      //   setSpecialSkillsDraft(
                      //     playerTemp?.settings?.specialSkillOverrides ?? {},
                      //   );
                      //   setIsSpecialSkillsModalOpen(true);
                      // }}
                      onClick={() => setIsSpecialSkillsModalOpen(true)}
                    >
                      {t("Open")}
                    </Button>
                  </SettingRow>

                  <SettingRow
                    label={t("Optional Rules")}
                    hint={t(
                      "Open optional features such as Quirks, Zero Power, and Technospheres.",
                    )}
                  >
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => {
                        const rules = playerTemp?.settings?.optionalRules ?? {};
                        setOptionalRulesDraft({
                          ...rules,
                          technospheresVariant:
                            rules.technospheresVariant ?? "standard",
                        });
                        setIsOptionalRulesModalOpen(true);
                      }}
                    >
                      {t("Open")}
                    </Button>
                  </SettingRow>

                  <SettingRow
                    label={t("Migrate from Compendium")}
                    hint={t(
                      "Sync compendium-linked items (classes, spells, spheres) with their source, preserving your progression.",
                    )}
                  >
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => setIsMigrateDialogOpen(true)}
                    >
                      {t("Open")}
                    </Button>
                  </SettingRow>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </TabPanel>
        <Button
          variant="outlined"
          startIcon={<BugReport />}
          sx={{ marginTop: "5rem" }}
          onClick={() => setIsBugDialogOpen(true)}
        >
          {t("Report a Bug")}
        </Button>
        <Box sx={{ height: "15vh" }} />
      </Box>
      {/* Mobile bottom navigation */}
      {isSmallScreen && (
        <Paper
          ref={bottomNavRef}
          elevation={6}
          sx={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 1300,
            backgroundImage: "none",
            borderTop: "1px solid",
            borderColor: "divider",
            display: "flex",
            alignItems: "stretch",
          }}
        >
          <Box
            sx={{
              flex: 1,
              overflowX: "auto",
              overflowY: "hidden",
              WebkitOverflowScrolling: "touch",
              scrollbarWidth: "none",
              "&::-webkit-scrollbar": { display: "none" },
            }}
          >
            <BottomNavigation
              showLabels
              value={openTab}
              onChange={(e, newValue) => handleTabChange(e, newValue)}
              sx={{
                width: "max-content",
                minWidth: "100%",
                "& .MuiBottomNavigationAction-root": {
                  flex: "1 0 auto",
                  minWidth: 52,
                  px: 0.75,
                },
                "& .MuiBottomNavigationAction-label": {
                  fontSize: "0.7rem",
                  whiteSpace: "nowrap",
                  "&.Mui-selected": {
                    fontSize: "0.72rem",
                  },
                },
              }}
            >
              <BottomNavigationAction
                label={t("Player Sheet")}
                icon={<CharacterSheetIcon color="currentColor" size="1.4em" />}
              />
              <BottomNavigationAction
                label={t("Informations")}
                icon={<Info />}
              />
              <BottomNavigationAction
                label={t("Stats")}
                icon={<StatsIcon color="currentColor" size="1.4em" />}
              />
              <BottomNavigationAction
                label={t("Classes")}
                icon={<ClassesIcon color="currentColor" size="1.4em" />}
              />
              <BottomNavigationAction
                label={t("Spells")}
                icon={<SpellsIcon color="currentColor" size="1.4em" />}
              />
              <BottomNavigationAction
                label={t("Backpack")}
                icon={<EquipmentIcon color="currentColor" size="1.4em" />}
              />
              <BottomNavigationAction
                label={t("Notes")}
                icon={<NotesIcon color="currentColor" size="1.4em" />}
              />
              <BottomNavigationAction
                label={t("Effects")}
                icon={<AutoAwesome />}
              />
              <BottomNavigationAction
                label={t("Settings")}
                icon={<Settings />}
              />
            </BottomNavigation>
          </Box>
          <Box
            sx={{
              flexShrink: 0,
              borderLeft: "1px solid",
              borderColor: "divider",
              display: "flex",
              alignItems: "center",
              px: 1,
            }}
          >
            <Tooltip title={t("Save")} placement="top">
              <span>
                <IconButton
                  onClick={handleSave}
                  disabled={!isOwner || !isUpdated}
                  aria-label="save"
                  sx={{
                    borderRadius: 1,
                    color: "#fff",
                    bgcolor: "primary.main",
                    "&:hover": { bgcolor: "primary.dark" },
                    "&.Mui-disabled": {
                      bgcolor: "transparent",
                      color: "text.secondary",
                      opacity: 0.6,
                    },
                  }}
                >
                  <Save />
                </IconButton>
              </span>
            </Tooltip>
          </Box>
        </Paper>
      )}
      <Box
        sx={{
          position: "fixed",
          bottom: isSmallScreen ? 72 : 16,
          right: appDrawerOpen
            ? APP_DRAWER_WIDTH + 16
            : isDesktop
              ? TAB_RAIL_WIDTH + 16
              : 16,
          transition: "right 0.3s ease",
          zIndex: 1200,
          display: "flex",
          flexDirection: "column-reverse",
          alignItems: "center",
          gap: 1,
        }}
      >
        {!isSmallScreen && isUpdated && isOwner && (
          <Tooltip title={t("Save")} placement="left">
            <Fab
              color="primary"
              aria-label="save"
              onClick={handleSave}
              size="medium"
            >
              <Save fontSize="medium" />
            </Fab>
          </Tooltip>
        )}

        {showScrollTop && (
          <Tooltip title={t("Scroll to top")} placement="left">
            <Fab
              size="medium"
              color="primary"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <KeyboardArrowUp fontSize="medium" />
            </Fab>
          </Tooltip>
        )}
      </Box>
      <Dialog
        open={levelUpDialogOpen}
        onClose={() => {
          setMnemoLevelUpId(null);
          closeLevelUpDialog();
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle variant="h4">{t("Level Up Confirmation")}</DialogTitle>
        <DialogContent>
          <Typography>{t("Do you want to use 10 EXP to level up?")}</Typography>
          {canInvestMnemosphereLevel &&
            (() => {
              const investable = (
                playerTemp?.equipment?.[0]?.mnemospheres ?? []
              ).filter((m) => (m.lvl ?? 1) < 5);
              return (
                <Box sx={{ mt: 2 }}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    {t(
                      "Invest this level into an innate class (by spending skill points in the Classes tab) or into a slotted sphere below.",
                    )}
                  </Typography>
                  {investable.length > 0 && (
                    <>
                      <Typography variant="h4" sx={{ mb: 1 }}>
                        {t("Level up a sphere")}
                      </Typography>
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                        {investable.map((m) => (
                          <Button
                            key={m.id}
                            variant={
                              mnemoLevelUpId === m.id ? "contained" : "outlined"
                            }
                            size="small"
                            onClick={() =>
                              setMnemoLevelUpId((prev) =>
                                prev === m.id ? null : m.id,
                              )
                            }
                          >
                            {t(m.class)} {t("Lv")}.{m.lvl ?? 1} →{" "}
                            {(m.lvl ?? 1) + 1}
                          </Button>
                        ))}
                      </Box>
                    </>
                  )}
                </Box>
              );
            })()}
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              setMnemoLevelUpId(null);
              closeLevelUpDialog();
            }}
          >
            {t("Cancel")}
          </Button>
          <Button
            variant="contained"
            onClick={() =>
              confirmLevelUp(() => {
                if (!canLevelUpFromExpCheck(playerTemp)) return false;
                const selectedMnemoId = canInvestMnemosphereLevel
                  ? mnemoLevelUpId
                  : null;
                setPlayerTemp((prev) =>
                  applyExpLevelUp(prev, {
                    recalculateMaxStats: recalculatePlayerMaxStats,
                    afterLevelUp: (leveled) =>
                      applyMnemoLevelUp(leveled, selectedMnemoId),
                  }),
                );
                setMnemoLevelUpId(null);
                return true;
              })
            }
          >
            {t("Level Up")}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={levelUpCelebrationOpen}
        onClose={closeCelebration}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle variant="h4">{t("New Level Reached!")}</DialogTitle>
        <DialogContent>
          <Typography>
            {t("You spent 10 EXP and advanced to the next level.")}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={closeCelebration}>
            {t("OK")}
          </Button>
        </DialogActions>
      </Dialog>
      {levelUpCelebrationOpen && (
        <Confetti
          width={confettiSize.width}
          height={confettiSize.height}
          style={{ position: "fixed", top: 0, left: 0, pointerEvents: "none" }}
          recycle={true}
          numberOfPieces={250}
          run={levelUpCelebrationOpen}
        />
      )}
      <Dialog
        open={isSpecialSkillsModalOpen}
        onClose={() => setIsSpecialSkillsModalOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>{t("Special Skills")}</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ mt: 1 }}>
            {allSpecialSkills.length > 0 ? (
              allSpecialSkills.map((skillName) => {
                const activeSkill = activeSpecialSkillMap.get(skillName);
                return (
                  <SettingRow
                    key={skillName}
                    label={t(skillName)}
                    hint={
                      activeSkill
                        ? `${t("Active in")}: ${activeSkill.classList.join(", ")} • ${t("Highest Level")}: ${activeSkill.level}`
                        : t("Not active")
                    }
                    compactControl
                  >
                    <Chip
                      size="small"
                      color={activeSkill ? "success" : "default"}
                      label={activeSkill ? t("Active") : t("Inactive")}
                    />
                    {/* <Checkbox
                      checked={
                        Boolean(activeSkill) ||
                        Boolean((specialSkillsDraft ?? {})[skillName])
                      }
                      disabled={Boolean(activeSkill)}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setSpecialSkillsDraft((prev) => {
                          const next = { ...(prev ?? {}) };
                          if (checked) {
                            next[skillName] = true;
                          } else {
                            delete next[skillName];
                          }
                          return next;
                        });
                      }}
                    /> */}
                  </SettingRow>
                );
              })
            ) : (
              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
                }}
              >
                {t("No special skills found in class definitions.")}
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsSpecialSkillsModalOpen(false)}>
            {t("Close")}
          </Button>
          {/* <Button
            variant="contained"
            onClick={() => {
              updatePlayerSettings((prevSettings) => ({
                ...prevSettings,
                specialSkillOverrides: specialSkillsDraft ?? {},
              }));
              setIsSpecialSkillsModalOpen(false);
            }}
          >
            {t("Apply")}
          </Button> */}
        </DialogActions>
      </Dialog>
      <Dialog
        open={isOptionalRulesModalOpen}
        onClose={() => setIsOptionalRulesModalOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>{t("Optional Rules")}</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ mt: 1 }}>
            <SettingRow
              label={t("Quirks")}
              hint={t(
                "Play with the Quirk advanced optional rule from High Fantasy Atlas, page 114.",
              )}
              showDivider={false}
              dense
              compactControl
            >
              <Checkbox
                checked={optionalRulesDraft?.quirks ?? false}
                onChange={(e) =>
                  setOptionalRulesDraft((prev) => ({
                    ...(prev ?? {}),
                    quirks: e.target.checked,
                  }))
                }
              />
            </SettingRow>

            <SettingRow
              label={t("Zero Power")}
              hint={t(
                "Play with the Zero Power optional rule from High Fantasy Atlas, page 124.",
              )}
              showDivider={false}
              dense
              compactControl
            >
              <Checkbox
                checked={optionalRulesDraft?.zeroPower ?? false}
                onChange={(e) =>
                  setOptionalRulesDraft((prev) => ({
                    ...(prev ?? {}),
                    zeroPower: e.target.checked,
                  }))
                }
              />
            </SettingRow>

            <SettingRow
              label={t("Camp Activities")}
              hint={t(
                "Enable the Camp Activity optional rule from Natural Fantasy Atlas, page 130.",
              )}
              showDivider={false}
              dense
              compactControl
            >
              <Checkbox
                checked={optionalRulesDraft?.campActivities ?? false}
                onChange={(e) =>
                  setOptionalRulesDraft((prev) => ({
                    ...(prev ?? {}),
                    campActivities: e.target.checked,
                  }))
                }
              />
            </SettingRow>

            <SettingRow
              label={t("Technospheres")}
              hint={t(
                "Enable the Technosphere optional rule from Techno Fantasy Atlas, page 130. Armor and Custom Weapons will have slots instead of qualities. Hoplospheres, Mnemospheres and Mnemosphere Receptacles can be created.",
              )}
              showDivider={false}
              dense
              compactControl
            >
              <Checkbox
                checked={optionalRulesDraft?.technospheres ?? false}
                onChange={(e) =>
                  setOptionalRulesDraft((prev) => ({
                    ...(prev ?? {}),
                    technospheres: e.target.checked,
                  }))
                }
              />
            </SettingRow>

            {(optionalRulesDraft?.technospheres ?? false) && (
              <Box sx={{ mt: 1, px: 1, mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t(
                    "Manage innate classes from the Classes tab. Add them under Innate Classes with the compendium search or add button.",
                  )}
                </Typography>
              </Box>
            )}

            {(optionalRulesDraft?.technospheres ?? false) && (
              <SettingRow
                label={t("Technospheres Alternative Rule")}
                hint={t("Select which Technospheres variant to use.")}
                showDivider={false}
                dense
                compactControl
              >
                <RadioGroup
                  value={optionalRulesDraft?.technospheresVariant ?? "standard"}
                  onChange={(e) =>
                    setOptionalRulesDraft((prev) => ({
                      ...(prev ?? {}),
                      technospheresVariant: e.target.value,
                    }))
                  }
                  sx={{
                    alignItems: "flex-end",
                    minWidth: 240,
                    "& .MuiFormControlLabel-root": {
                      mr: 0,
                      ml: 0,
                    },
                  }}
                >
                  <FormControlLabel
                    value="standard"
                    control={<Radio size="small" />}
                    label={t("Standard")}
                    labelPlacement="start"
                  />
                  <FormControlLabel
                    value="integrated"
                    control={<Radio size="small" />}
                    label={t("Integrated technospheres")}
                    labelPlacement="start"
                  />
                  <FormControlLabel
                    value="mnemospheres"
                    control={<Radio size="small" />}
                    label={t("Mnemospheres only")}
                    labelPlacement="start"
                  />
                  <FormControlLabel
                    value="hoplospheres"
                    control={<Radio size="small" />}
                    label={t("Hoplospheres only")}
                    labelPlacement="start"
                  />
                </RadioGroup>
              </SettingRow>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsOptionalRulesModalOpen(false)}>
            {t("Cancel")}
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              const draft = optionalRulesDraft ?? {};
              const wasEnabled = optionalRules.technospheres;
              const nowEnabled = draft.technospheres ?? false;
              const wasVariant =
                optionalRules.technospheresVariant ?? "standard";
              const nowVariant = draft.technospheresVariant ?? "standard";
              const variantChanged =
                wasEnabled && nowEnabled && wasVariant !== nowVariant;
              const technospheresDisabled = wasEnabled && !nowEnabled;
              setPlayerTemp((prev) => {
                if (!prev) return prev;
                const prevSettings = prev.settings ?? {};
                const nextOptionalRules = {
                  ...(prevSettings.optionalRules ?? {}),
                  ...draft,
                  ...(nowEnabled && !wasEnabled
                    ? {
                        innateClasses:
                          (prevSettings.optionalRules?.innateClasses ?? [])
                            .length > 0
                            ? prevSettings.optionalRules?.innateClasses
                            : (prev.classes ?? [])
                                .map((cls) => cls.name)
                                .filter(Boolean)
                                .slice(0, 3),
                      }
                    : {}),
                };
                let nextPlayer = {
                  ...prev,
                  settings: {
                    ...prevSettings,
                    optionalRules: nextOptionalRules,
                    ...(nowEnabled && !wasEnabled
                      ? { automaticClassLevel: true }
                      : {}),
                  },
                };
                if (variantChanged || technospheresDisabled) {
                  nextPlayer = clearAllSlottedState(nextPlayer);
                }
                return nowEnabled && !wasEnabled
                  ? syncAutomaticClassLevels(nextPlayer)
                  : nextPlayer;
              });
              setIsOptionalRulesModalOpen(false);
            }}
          >
            {t("Apply")}
          </Button>
        </DialogActions>
      </Dialog>
      <ExportDialog
        open={exportDialogOpen}
        onClose={() => setExportDialogOpen(false)}
        onDownload={handleExport}
        isLoading={isExporting}
      />
      <MigrateFromCompendiumDialog
        open={isMigrateDialogOpen}
        onClose={() => setIsMigrateDialogOpen(false)}
        player={playerTemp}
        onApply={(updated) => setPlayerTemp(updated)}
      />
      <HelpFeedbackDialog
        open={isBugDialogOpen}
        onClose={handleBugDialogClose}
        userEmail={user?.email ?? ""}
        userUUID={user?.uid ?? "local-user"}
        title={"Report a Bug"}
        placeholder="Please describe the bug. Please leave a message in english!"
        onSuccess={null}
        webhookUrl={import.meta.env.VITE_DISCORD_REPORT_BUG_WEBHOOK_URL}
      />
      <Snackbar
        open={savedSnackbarOpen}
        autoHideDuration={2500}
        onClose={() => setSavedSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSavedSnackbarOpen(false)}
          severity="success"
          variant="filled"
          sx={{ width: "100%" }}
        >
          {t("Saved")}
        </Alert>
      </Snackbar>
      <Snackbar
        open={nameErrorSnackbarOpen}
        autoHideDuration={4000}
        onClose={() => setNameErrorSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setNameErrorSnackbarOpen(false)}
          severity="warning"
          variant="filled"
          sx={{ width: "100%" }}
        >
          {t("Please enter a character name before saving.")}
        </Alert>
      </Snackbar>
      <Snackbar
        open={saveErrorSnackbarOpen}
        autoHideDuration={5000}
        onClose={() => setSaveErrorSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSaveErrorSnackbarOpen(false)}
          severity="error"
          variant="filled"
          sx={{ width: "100%" }}
        >
          {t("Failed to save. Your changes have not been saved.")}
        </Alert>
      </Snackbar>
    </Layout>
  );
}

const Tab = styled(Button, {
  shouldForwardProp: (prop) => prop !== "isActive",
})(({ theme, isActive }) => ({
  fontFamily: "IBM Plex Sans, sans-serif",
  color: isActive
    ? theme.palette.primary.contrastText
    : theme.palette.text.primary,
  fontSize: "0.875rem",
  fontWeight: "bold",
  backgroundColor: "transparent",
  minWidth: "fit-content",
  lineHeight: 1.2,
  padding: "8px 10px",
  margin: "4px",
  borderRadius: "8px",
  textTransform: "none",
  border: "none",
  whiteSpace: "nowrap",
  "&:hover": {
    backgroundColor: isActive
      ? theme.palette.primary.main
      : theme.palette.action.hover,
  },
  ...(isActive && {
    backgroundColor: theme.palette.primary.main,
  }),
}));

function TabPanel({ children, value, currentValue }) {
  if (value !== currentValue) return null;
  return (
    <Box
      sx={{
        width: "100%",
        fontFamily: "IBM Plex Sans, sans-serif",
        fontSize: "0.875rem",
      }}
    >
      {children}
    </Box>
  );
}

const TabsList = styled(Box)(
  ({ primary }) => `
    min-width: 400px;
    flex: 1;
    background-color: ${primary};
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow-x: hidden;
    padding: 0 4px;
    box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.2);
  `,
);
