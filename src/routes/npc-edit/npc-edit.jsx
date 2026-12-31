import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useParams, useLocation, useNavigate } from "react-router";
import LocalStorageErrorCard from "../../components/common/LocalStorageErrorCard";
import { useDatabase } from "../../hooks/useDatabase";
import { useDatabaseContext } from "../../context/useDatabaseContext";
import {
  useDrawerScrollTop,
  useDrawerSave,
  useDrawerBottomInset,
} from "../../hooks/useDrawerActions";
import { useThemeStore } from "../../store/themeStore";
import {
  STYLE_PROFILE_MAP,
  THEME_DEFAULT_PROFILE_MAP,
} from "../../themes/themeRegistry";
import { applyProfileStyleDefaults } from "../../themes/themeCustomization";
import {
  BottomNavigation,
  BottomNavigationAction,
  Grid,
  Tooltip,
  IconButton,
  Paper,
  Box,
  useTheme,
  useMediaQuery,
  Alert,
  Snackbar,
} from "@mui/material";
import {
  AutoFixHigh,
  FlashOn,
  Home,
  Psychology,
  Shield,
  Download,
  Save,
  Share,
  ContentCopy,
  QueryStats,
} from "@mui/icons-material";
import Layout from "../../components/Layout";
import NpcActorCard from "../../components/shared/actors/npc/NpcActorCard";
import {
  EditBasics,
  ExplainSkills,
  EditAttacks,
  EditWeaponAttacks,
  EditAffinities,
  EditSpecial,
  ExplainAffinities,
  EditExtra,
  EditSpells,
  EditActions,
  EditEffects,
  EditNotes,
  EditRareGear,
  EditPublish,
} from "/src/components/shared/actors/npc/editors";
import Probs from "../probs/probs";
import html2canvas from "html2canvas";
import useDownload from "../../hooks/useDownload";
import useNpcPrintPDF from "../../hooks/useNpcPrintPDF";
import { buildAppPDF } from "../../hooks/usePrintPDF";
import Export from "../../components/Export";
import ExportDialog from "../../components/shared/actors/pc/export/ExportDialog";
import { useTranslate } from "../../translation/translate";
import SectionCard from "../../components/shared/actors/common/SectionCard";
import TagList from "../../components/TagList";
import NpcClockList from "../../components/NpcClockList";
import { moderators } from "../../libs/userGroups";
import blacklist from "../../translation/blacklist.json";
import deepEqual from "deep-equal";
import {
  applyNpcPostLoadTransforms,
  applyNpcPreSaveTransforms,
  backfillNpcItemIds,
} from "../../libs/actor";
import { stampSave } from "../../libs/actor/timestamps";
import { NpcProvider } from "/src/components/shared/actors/npc/context";
import NpcSectionTimeline from "./NpcSectionTimeline";

// Combine all blacklisted names into a single array
const mergedBlacklistNames = blacklist.flatMap((item) => Object.values(item));

// Function to check if the NPC name is blacklisted
const isBlacklisted = (npcName) => {
  const lowerCaseNpcName = npcName.toLowerCase();
  return mergedBlacklistNames.some(
    (blacklistedName) => blacklistedName.toLowerCase() === lowerCaseNpcName,
  );
};

export default function NpcEdit() {
  const { t } = useTranslate(); // Translation hook
  const theme = useTheme(); // Theme hook for MUI
  const secondary = theme.palette.secondary.main; // Secondary color from theme
  const isSmallScreen = useMediaQuery("(max-width: 899px)"); // Media query hook for screen size

  let params = useParams(); // URL parameters hook
  const location = useLocation(); // Location hook for getting URL

  // UUIDs (crypto.randomUUID) come from IDB on both web and desktop.
  // Firestore auto-IDs are 20-char alphanumeric - never match the UUID pattern.
  const isLocalNpc =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      params.npcId,
    );

  const localDb = useDatabase("local");
  const cloudDb = useDatabase("cloud");
  const db = isLocalNpc ? localDb : cloudDb;

  const ref = db.doc("npc-personal", params.npcId);
  const activeSetDoc = useCallback((r, data) => db.setDoc(r, data), [db]);
  const activeAddDoc = (r, data) => db.addDoc(r, data);
  const _activeCollection = (_, path) => db.collection(path);

  const { cloudUser: user } = useDatabaseContext();
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [mobileTab, setMobileTab] = useState(0);

  const [checkedRules, setCheckedRules] = useState(false);
  const [rulesDialogOpen, setRulesDialogOpen] = useState(false);
  const [openShareSnackbar, setOpenShareSnackbar] = useState(false);
  const [localShareSnackbarOpen, setLocalShareSnackbarOpen] = useState(false);

  const handleCheckboxChange = (event) => {
    setCheckedRules(event.target.checked);
  };

  const handleDialogOpen = (event) => {
    event.preventDefault();
    setRulesDialogOpen(true);
  };

  const handleDialogClose = () => {
    setRulesDialogOpen(false);
  };

  let isModerator = false;

  if (user && moderators.includes(user.uid)) {
    isModerator = true;
  }

  // Single hook call - both adapters are always instantiated so this is unconditionally stable.
  const [npc, , npcError] = db.useDocumentData(ref);
  const navigate = useNavigate();

  useEffect(() => {
    if (npcError) {
      console.error("Failed to load NPC:", npcError);
    }
  }, [npcError]);

  // Local NPCs are always owned by whoever is running the app.
  // Cloud NPCs require a matching Firebase UID.
  const isOwner = isLocalNpc || Boolean(user && npc && user.uid === npc.uid);

  const [isUpdated, setIsUpdated] = useState(false); // State for unsaved changes
  const isUpdatedRef = useRef(false);

  const baseline = useMemo(
    () =>
      npc ? applyNpcPostLoadTransforms(JSON.parse(JSON.stringify(npc))) : npc,
    [npc],
  );
  const [npcTemp, setNpcTemp] = useState(() =>
    baseline ? structuredClone(baseline) : baseline,
  ); // Temporary NPC state

  const baselineRef = useRef(baseline);
  const adoptNextSnapshotRef = useRef(false);

  // Sync incoming changes only when there are no unsaved local edits
  useEffect(() => {
    baselineRef.current = baseline;
    if (!baseline) return;
    if (isUpdatedRef.current && !adoptNextSnapshotRef.current) return;
    adoptNextSnapshotRef.current = false;
    setNpcTemp(structuredClone(baseline));
    setIsUpdated(false);
  }, [baseline]);

  useEffect(() => {
    setIsUpdated(!deepEqual(npcTemp, baseline));
  }, [npcTemp, baseline]);

  useEffect(() => {
    isUpdatedRef.current = isUpdated;
  }, [isUpdated]);

  const appDrawerOpen = useThemeStore((s) => s.drawerOpen);
  const isDarkMode = useThemeStore((s) => s.isDarkMode);
  const selectedTheme = useThemeStore((s) => s.selectedTheme);
  const selectedStyleProfile = useThemeStore((s) => s.selectedStyleProfile);
  const themeCustomization = useThemeStore((s) => s.customization);
  const resolvedProfile =
    selectedStyleProfile === "ThemeDefault"
      ? THEME_DEFAULT_PROFILE_MAP[selectedTheme] || "flat"
      : STYLE_PROFILE_MAP[selectedStyleProfile] || "flat";
  const effThemeStyle = applyProfileStyleDefaults(
    resolvedProfile,
    themeCustomization,
    isDarkMode ? "dark" : "light",
  );
  const hasCustomPaperFrame =
    isDarkMode &&
    Boolean(effThemeStyle.frameEffectsEnabled) &&
    effThemeStyle.frameEffectStyle === "metallic" &&
    Boolean(effThemeStyle.bevelBordersEnabled);
  const bottomNavRef = useDrawerBottomInset();
  const [savedSnackbarOpen, setSavedSnackbarOpen] = useState(false);
  const [saveErrorSnackbarOpen, setSaveErrorSnackbarOpen] = useState(false);

  const handleSave = useCallback(async () => {
    try {
      const toSave = stampSave(
        applyNpcPreSaveTransforms(backfillNpcItemIds(npcTemp)),
        npcTemp.publishedAt,
      );
      await activeSetDoc(ref, toSave);
      if (baselineRef.current?.updatedAt === toSave.updatedAt) {
        setNpcTemp(structuredClone(baselineRef.current));
      } else {
        adoptNextSnapshotRef.current = true;
      }
      setIsUpdated(false);
      setSavedSnackbarOpen(true);
    } catch (error) {
      console.error("Failed to save NPC:", error);
      setSaveErrorSnackbarOpen(true);
    }
  }, [ref, npcTemp, activeSetDoc]);

  useDrawerSave({ canSave: isOwner && isUpdated, onSave: handleSave });
  useDrawerScrollTop(showScrollTop);

  // Handler for Ctrl+S to save NPC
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

  // Effect for scroll and keyboard shortcuts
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
    // Change page title with npc name
    const originalTitle = document.title;
    document.title = npc?.name ? `${npc.name} | Fultimator` : "Fultimator";
    return () => {
      document.title = originalTitle;
    };
  }, [npc?.name]);

  const prettyRef = useRef();
  const [download] = useDownload();
  const [printPDF] = useNpcPrintPDF();
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const captureCanvas = async (settings = {}) => {
    const { scale = 2, printMode = false } = settings;
    const element = prettyRef.current;
    if (!element) return null;

    const bgColor = printMode
      ? "#ffffff"
      : theme.palette.mode === "dark"
        ? "#1f1f1f"
        : "#ffffff";

    try {
      const canvas = await html2canvas(element, {
        logging: false,
        useCORS: true,
        allowTaint: true,
        scale,
        backgroundColor: bgColor,
      });
      return { canvas };
    } catch (error) {
      console.error("Error capturing NPC screenshot:", error);
      return null;
    }
  };

  const handleExport = async (settings) => {
    setIsExporting(true);
    try {
      if (settings.format === "pdf") {
        await printPDF(npc);
      } else if (settings.format === "app-pdf") {
        const result = await captureCanvas({ ...settings, scale: 1 });
        if (result) {
          const filename = `${(npc?.name || "npc").replace(/\s+/g, "_").toLowerCase()}_sheet.pdf`;
          await buildAppPDF(result.canvas, prettyRef.current, 1, filename);
        }
      } else {
        const result = await captureCanvas(settings);
        if (result) {
          const filename = `${(npc?.name || "npc").replace(/\s+/g, "_").toLowerCase()}.png`;
          await download(result.canvas.toDataURL("image/png"), filename);
        }
      }
      setExportDialogOpen(false);
    } catch (err) {
      console.error("Export error:", err);
    } finally {
      setIsExporting(false);
    }
  };

  // Check if the 'json' query parameter is true and return the JSON response
  const urlParams = new URLSearchParams(location.search);
  if (urlParams.get("json") === "true" && npc) {
    return <pre>{JSON.stringify(npc, null, 2)}</pre>;
  }

  if (!npcTemp) {
    return null;
  }

  async function sendDiscordWebhook(title, description, color = 16248815) {
    const webhookUrl = import.meta.env.VITE_DISCORD_REPORT_CONTENT_WEBHOOK_URL;

    if (!webhookUrl) {
      console.error("Webhook URL is missing in environment variables!");
      return;
    }

    const payload = {
      content: null,
      embeds: [
        {
          title: title,
          description: description,
          color: color,
        },
      ],
      username: "Fultimator-Support 🤖",
      attachments: [],
    };

    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      console.log("Webhook sent successfully!");
    } catch (error) {
      console.error("Error sending webhook:", error.message || error);
    }
  }

  // Function to publish NPC
  const publish = () => {
    setIsUpdated(false);
    activeSetDoc(
      ref,
      stampSave(
        applyNpcPreSaveTransforms({
          ...npcTemp,
          published: true,
          searchString: npcTemp.name
            .replace(/[\W_]+/g, " ")
            .toLowerCase()
            .split(" "),
          publishedAt: Date.now(),
        }),
        npcTemp.publishedAt,
      ),
    );
    if (isBlacklisted(npcTemp.name)) {
      sendDiscordWebhook(
        "⚠️ BLACKLISTED NPC NAME PUBLISHED! ⚠️",
        `🚨 **Alert!** An NPC with a **blacklisted name** has been published.
        \n🆔 **NPC:** \`${npcTemp.name} - ${npcTemp.id}\`
        \n🆔 **Author UUID:** ${npcTemp.uid}
        \n👮 **Moderator Review Needed!**
        \n🔗 [View NPC](https://fabula-ultima-helper.web.app/npc-gallery/${npcTemp.id})`,
        0xe74c3c, // Red color
      );
    }
  };

  // Function to update publish language as moderator
  const updatePublishLanguage = async (newLang) => {
    setIsUpdated(false);
    activeSetDoc(
      ref,
      stampSave(
        applyNpcPreSaveTransforms({ ...npcTemp, language: newLang }),
        npcTemp.publishedAt,
      ),
    );

    // Send message to webhook when updating publish language as moderator
    if (user && isModerator && user.uid !== npc.uid) {
      sendDiscordWebhook(
        "🏴 NPC LANGUAGE UPDATED BY MODERATOR! 🏴",
        `👮 **Moderator:** ${user.uid}
        \n🆔 **Author UUID:** ${npc.uid}
        \n📌 **Updated Content:** \`${npc.name} - ${npc.id}\` (NPC)
        \n🔗 [View NPC](https://fabula-ultima-helper.web.app/npc-gallery/${npc.id})`,
        0xf7a633, // Orange color
      );
    }
  };

  // Function to unpublish NPC
  const unPublish = async () => {
    setIsUpdated(false);
    activeSetDoc(
      ref,
      stampSave(
        applyNpcPreSaveTransforms({ ...npcTemp, published: false }),
        npcTemp.publishedAt,
      ),
    );

    // Send message to webhook when unpublishing as moderator
    if (user && isModerator && user.uid !== npc.uid) {
      sendDiscordWebhook(
        "✅ NPC UNPUBLISHED BY MODERATOR ✅",
        `👮 **Moderator:** ${user.uid}
        \n🆔 **Unpublished NPC:** \`${npc.name} - ${npc.id}\`
        \n🚫 This NPC is no longer visible to the public.
        \n🔗 [View NPC](https://fabula-ultima-helper.web.app/npc-gallery/${npc.id})`,
        0x2ecc71, // Green color
      );
    }
  };

  // Function to copy NPC
  const copyNpc = async (npc) => {
    const data = Object.assign({}, npc);
    data.uid = user.uid;
    delete data.id;
    data.published = false;

    const ref = db.collection("npc-personal");

    activeAddDoc(ref, data)
      .then(function (docRef) {
        window.location.href = `/npc-gallery/${docRef.id}`;
      })
      .catch(function (error) {
        console.error("Error adding document: ", error);
      });
  };

  // Function to share NPC link
  const shareNpc = async () => {
    const url = new URL(window.location.href);
    url.search = ""; // Strip query params
    await navigator.clipboard.writeText(url.toString());
    setOpenShareSnackbar(true); // Show snackbar
  };

  const handleClose = (event, reason) => {
    if (reason === "clickaway") return;
    setOpenShareSnackbar(false);
  };

  if (npcError) {
    return (
      <Layout>
        <LocalStorageErrorCard
          error={npcError}
          isLocal={isLocalNpc}
          fallbackTitle="local_storage_load_error_npc"
          onBack={() => navigate("/npc-gallery")}
        />
      </Layout>
    );
  }

  return (
    <NpcProvider npcData={npcTemp}>
      <Layout unsavedChanges={isUpdated}>
        <Box
          sx={{
            pl:
              isOwner && !isSmallScreen
                ? { xs: "60px", xl: appDrawerOpen ? "60px" : 0 }
                : 0,
          }}
        >
          {/* Main Grid Container */}
          {user && isModerator && !isOwner && (
            <Alert
              severity="warning"
              variant="filled"
              sx={{ marginBottom: "10px" }}
            >
              Moderator view
            </Alert>
          )}

          {(!isSmallScreen || mobileTab === 0) && (
            <>
              <Grid id="edit-section-overview" container spacing={2}>
                <Grid
                  size={{
                    xs: 12,
                    md: 8,
                  }}
                >
                  <NpcActorCard
                    npc={npcTemp}
                    cardRef={prettyRef}
                    npcImage={npcTemp.imgurl}
                    collapse={true}
                    variant="interactive"
                  />
                </Grid>

                <Grid
                  size={{
                    xs: 12,
                    md: 4,
                  }}
                >
                  <ExplainSkills npc={npcTemp} />

                  <Tooltip title={t("Download as Image")}>
                    <IconButton onClick={() => setExportDialogOpen(true)}>
                      <Download />
                    </IconButton>
                  </Tooltip>

                  <Tooltip
                    title={
                      isLocalNpc ? (
                        <>
                          {t("Share URL")}
                          <br />
                          {t("Disabled for local")}
                        </>
                      ) : (
                        t("Share URL")
                      )
                    }
                  >
                    <span
                      onClick={
                        isLocalNpc
                          ? () => setLocalShareSnackbarOpen(true)
                          : undefined
                      }
                    >
                      <IconButton
                        onClick={() => shareNpc(npc.id)}
                        disabled={isLocalNpc}
                      >
                        <Share />
                      </IconButton>
                    </span>
                  </Tooltip>

                  <Export name={`${npc.name}`} dataType="npc" data={npc} />

                  {!isOwner && (
                    <Tooltip
                      title={t("Copy and Edit Sheet")}
                      placement="bottom"
                    >
                      <IconButton
                        aria-label="duplicate"
                        onClick={() => copyNpc(npcTemp)}
                      >
                        <ContentCopy />
                      </IconButton>
                    </Tooltip>
                  )}

                  {!isLocalNpc && (
                    <EditPublish
                      npc={npcTemp}
                      setNpc={setNpcTemp}
                      user={user}
                      isModerator={isModerator}
                      checkedRules={checkedRules}
                      rulesDialogOpen={rulesDialogOpen}
                      handleDialogOpen={handleDialogOpen}
                      handleDialogClose={handleDialogClose}
                      handleCheckboxChange={handleCheckboxChange}
                      publish={publish}
                      unPublish={unPublish}
                      updatePublishLanguage={updatePublishLanguage}
                      isUpdated={isUpdated}
                    />
                  )}
                  {isOwner && (
                    <TagList npc={npcTemp} setNpc={setNpcTemp} db={db} />
                  )}
                  {isOwner && (
                    <NpcClockList npc={npcTemp} setNpc={setNpcTemp} />
                  )}
                </Grid>
              </Grid>
            </>
          )}

          {/* NPC Edit Options for Creator */}
          {isOwner && (
            <>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                  mt: 2,
                  mb: isSmallScreen ? 24 : 20,
                }}
              >
                {(!isSmallScreen || mobileTab === 1) && (
                  <Box
                    id="edit-section-basics"
                    sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                  >
                    <EditBasics npc={npcTemp} setNpc={setNpcTemp} />
                  </Box>
                )}

                {(!isSmallScreen || mobileTab === 2) && (
                  <Grid id="edit-section-affinities" container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <SectionCard title={t("Affinity")}>
                        <Box sx={{ p: 2 }}>
                          <ExplainAffinities
                            npc={npcTemp}
                            setNpc={setNpcTemp}
                          />
                          <EditAffinities npc={npcTemp} setNpc={setNpcTemp} />
                        </Box>
                      </SectionCard>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <SectionCard title={t("Bonuses")}>
                        <Box sx={{ p: 2 }}>
                          <EditExtra npc={npcTemp} setNpc={setNpcTemp} />
                        </Box>
                      </SectionCard>
                    </Grid>
                  </Grid>
                )}

                {(!isSmallScreen || mobileTab === 3) && (
                  <Box
                    id="edit-section-attacks"
                    sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                  >
                    <EditAttacks npc={npcTemp} setNpc={setNpcTemp} />
                    <EditWeaponAttacks npc={npcTemp} setNpc={setNpcTemp} />
                  </Box>
                )}

                {(!isSmallScreen || mobileTab === 4) && (
                  <Box id="edit-section-spells">
                    <EditSpells npc={npcTemp} setNpc={setNpcTemp} />
                  </Box>
                )}

                {(!isSmallScreen || mobileTab === 5) && (
                  <Grid id="edit-section-extras" container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }} id="edit-section-actions">
                      <EditActions npc={npcTemp} setNpc={setNpcTemp} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }} id="edit-section-special">
                      <EditSpecial npc={npcTemp} setNpc={setNpcTemp} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }} id="edit-section-raregear">
                      <EditRareGear npc={npcTemp} setNpc={setNpcTemp} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }} id="edit-section-notes">
                      <EditNotes npc={npcTemp} setNpc={setNpcTemp} />
                    </Grid>
                    <Grid size={12} id="edit-section-effects">
                      <EditEffects npc={npcTemp} setNpc={setNpcTemp} />
                    </Grid>
                  </Grid>
                )}

                {(!isSmallScreen || mobileTab === 5) && (
                  <Paper
                    id="edit-section-attackchance"
                    elevation={3}
                    sx={{
                      p: "15px",
                      ...(hasCustomPaperFrame
                        ? {}
                        : {
                            borderRadius: "8px",
                            border: "2px solid",
                            borderColor: secondary,
                          }),
                    }}
                  >
                    <Probs />
                  </Paper>
                )}
              </Box>
            </>
          )}
        </Box>
        {isOwner && !isSmallScreen && <NpcSectionTimeline />}
        {/* <NpcUgly npc={npcTemp} /> */}
        <Snackbar
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
          open={openShareSnackbar}
          autoHideDuration={2000}
          onClose={handleClose}
          message={t("Copied to Clipboard!")}
        />
        <Snackbar
          open={localShareSnackbarOpen}
          autoHideDuration={2500}
          onClose={() => setLocalShareSnackbarOpen(false)}
          message={`${t("Share URL")}: ${t("Disabled for local")}`}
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
                value={mobileTab}
                onChange={(_, newValue) => setMobileTab(newValue)}
                sx={{
                  width: "max-content",
                  minWidth: "100%",
                  "& .MuiBottomNavigationAction-root": {
                    flex: "1 0 auto",
                    minWidth: 48,
                    px: 0.5,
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
                <BottomNavigationAction label={t("Overview")} icon={<Home />} />
                {isOwner && (
                  <BottomNavigationAction
                    label={t("Basics")}
                    icon={<Psychology />}
                  />
                )}
                {isOwner && (
                  <BottomNavigationAction
                    label={t("Stats")}
                    icon={<Shield />}
                  />
                )}
                {isOwner && (
                  <BottomNavigationAction
                    label={t("Attacks")}
                    icon={<FlashOn />}
                  />
                )}
                {isOwner && (
                  <BottomNavigationAction
                    label={t("Spells")}
                    icon={<AutoFixHigh />}
                  />
                )}
                {isOwner && (
                  <BottomNavigationAction
                    label={t("Extras")}
                    icon={<QueryStats />}
                  />
                )}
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
                    aria-label="save"
                  >
                    <Save />
                  </IconButton>
                </span>
              </Tooltip>
            </Box>
          </Paper>
        )}
        <ExportDialog
          open={exportDialogOpen}
          onClose={() => setExportDialogOpen(false)}
          onDownload={handleExport}
          isLoading={isExporting}
          title={t("Export NPC Sheet")}
          officialPdfDescription={t(
            "Fill the official Fabula Ultima NPC sheet",
          )}
        />
      </Layout>
    </NpcProvider>
  );
}
