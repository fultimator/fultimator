import { selectedToggleSx } from "../common/selectedToggleSx";
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router";
import {
  Box,
  Divider,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import {
  GroupAdd as GroupAddIcon,
  Bookmark as BookmarkIcon,
  ChatBubbleOutlineOutlined as ChatBubbleOutlineIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Palette as PaletteIcon,
  TagOutlined as ChannelIcon,
  FilterList as FilterListIcon,
  CheckBox as CheckBoxIcon,
  CheckBoxOutlineBlank as CheckBoxOutlineBlankIcon,
  AccessTime as AccessTimeIcon,
} from "@mui/icons-material";
import { APP_DRAWER_WIDTH, TAB_RAIL_WIDTH } from "./constants";

function useAppBarHeight(appBarVariant?: string): number {
  const { pathname } = useLocation();
  const [height, setHeight] = useState(56);

  useEffect(() => {
    const appBar = document.querySelector<HTMLElement>("header.MuiAppBar-root");
    if (!appBar) return;
    const update = () => setHeight(appBar.offsetHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(appBar);
    return () => observer.disconnect();
  }, [pathname, appBarVariant]);

  return height;
}
import { ChatPanel } from "./panels/chat";
import { CustomizerPanel } from "./panels/CustomizerPanel";
import { SavedThemesPanel } from "./panels/SavedThemesPanel";
import { useAppDrawerStore, type DrawerTab } from "../../store/appDrawerStore";
import { useCombatActorSelectStore } from "../../store/combatActorSelectStore";
import { useCombatProgressClocksStore } from "../../store/combatProgressClocksStore";
import { ActorSelectPanel } from "./panels/ActorSelectPanel";
import { ProgressClocksPanel } from "./panels/ProgressClocksPanel";
import {
  useChatChannelStore,
  type ChatVisibleKind,
} from "../../stores/chatChannelStore";
import { useEncounterChatStore } from "../../stores/encounterChatStore";
import {
  rollerChannelId,
  useRollerChatStore,
} from "../../stores/rollerChatStore";

const FILTER_OPTIONS: { kind: ChatVisibleKind; label: string }[] = [
  { kind: "logs", label: "Combat Logs" },
  { kind: "checks", label: "Checks" },
  { kind: "chat", label: "Chat" },
];

const ChatPanelHeader: React.FC = () => {
  const [channelAnchor, setChannelAnchor] = useState<null | HTMLElement>(null);
  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null);

  const activeChannelId = useChatChannelStore((s) => s.activeChannelId);
  const encounterChannelLabel = useChatChannelStore(
    (s) => s.encounterChannelLabel,
  );
  const setActiveChannel = useChatChannelStore((s) => s.setActiveChannel);
  const visibleKinds = useChatChannelStore((s) => s.visibleKinds);
  const toggleVisibleKind = useChatChannelStore((s) => s.toggleVisibleKind);
  const encounterChatId = useEncounterChatStore((s) => s.encounterId);

  const rollerScope = useRollerChatStore((s) => s.scope);

  const room = rollerScope
    ? { id: rollerChannelId(rollerScope), label: rollerScope }
    : encounterChannelLabel && encounterChatId
      ? { id: `encounter:${encounterChatId}`, label: encounterChannelLabel }
      : null;
  const inRoom = room !== null && activeChannelId === room.id;
  const isFiltered = visibleKinds.length < FILTER_OPTIONS.length;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        px: 1,
        py: 1,
        borderBottom: "1px solid",
        borderColor: "divider",
        gap: 0.5,
      }}
    >
      {room ? (
        <>
          <Tooltip title={inRoom ? `Channel: ${room.label}` : "Channel: All"}>
            <IconButton
              size="small"
              onClick={(e) => setChannelAnchor(e.currentTarget)}
              sx={(theme) => ({
                borderRadius: 1,
                height: 30,
                minWidth: 0,
                padding: 0,
                px: 0.75,
                gap: 0.25,
                fontSize: "0.7rem",
                fontWeight: 700,
                color: inRoom ? "text.primary" : "text.secondary",
                border: `1px solid ${inRoom ? theme.palette.text.primary : theme.palette.divider}`,
                "&:hover": { backgroundColor: "action.hover" },
              })}
            >
              <ChannelIcon sx={{ fontSize: 14 }} />
              <Box
                component="span"
                sx={{ fontSize: "0.7rem", fontWeight: 700, lineHeight: 1 }}
              >
                {inRoom ? room.label : "All"}
              </Box>
            </IconButton>
          </Tooltip>
          <Menu
            anchorEl={channelAnchor}
            open={Boolean(channelAnchor)}
            onClose={() => setChannelAnchor(null)}
          >
            <MenuItem
              selected={!inRoom}
              onClick={() => {
                setActiveChannel("global");
                setChannelAnchor(null);
              }}
            >
              All Channels
            </MenuItem>
            <MenuItem
              selected={inRoom}
              onClick={() => {
                setActiveChannel(room.id);
                setChannelAnchor(null);
              }}
            >
              {room.label}
            </MenuItem>
          </Menu>
        </>
      ) : (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ px: 0.5, fontWeight: 600 }}
        >
          Chat
        </Typography>
      )}

      <Box sx={{ flex: 1 }} />

      <Tooltip title="Filter messages">
        <IconButton
          size="small"
          onClick={(e) => setFilterAnchor(e.currentTarget)}
          sx={(theme) => ({
            borderRadius: 1,
            width: 30,
            height: 30,
            color: isFiltered ? "primary.main" : "text.secondary",
            border: `1px solid ${isFiltered ? theme.palette.primary.main : theme.palette.divider}`,
          })}
        >
          <FilterListIcon sx={{ fontSize: 16 }} />
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={filterAnchor}
        open={Boolean(filterAnchor)}
        onClose={() => setFilterAnchor(null)}
      >
        {FILTER_OPTIONS.map(({ kind, label }) => (
          <MenuItem key={kind} onClick={() => toggleVisibleKind(kind)} dense>
            <ListItemIcon sx={{ minWidth: 32 }}>
              {visibleKinds.includes(kind) ? (
                <CheckBoxIcon fontSize="small" color="primary" />
              ) : (
                <CheckBoxOutlineBlankIcon fontSize="small" />
              )}
            </ListItemIcon>
            <ListItemText primary={label} />
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
};

const BASE_TABS: { id: DrawerTab; label: string; icon: React.ReactNode }[] = [
  {
    id: "chat",
    label: "Chat",
    icon: <ChatBubbleOutlineIcon fontSize="small" />,
  },
  {
    id: "actorSelect",
    label: "Actor Select",
    icon: <GroupAddIcon fontSize="small" />,
  },
  {
    id: "progressClocks",
    label: "Progress Clocks",
    icon: <AccessTimeIcon fontSize="small" />,
  },
  {
    id: "customizer",
    label: "Customizer",
    icon: <PaletteIcon fontSize="small" />,
  },
  {
    id: "themes",
    label: "Saved Themes",
    icon: <BookmarkIcon fontSize="small" />,
  },
];

interface AppDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
  appBarVariant?: string;
}

export const AppDrawer: React.FC<AppDrawerProps> = ({
  open,
  onClose,
  onOpen,
  appBarVariant,
}) => {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const appBarHeight = useAppBarHeight(appBarVariant);
  const bottomInset = useAppDrawerStore((s) => s.bottomInset);
  const activeTab = useAppDrawerStore((s) => s.activeTab);
  const setActiveTab = useAppDrawerStore((s) => s.setActiveTab);
  const drawerBottomActions = useAppDrawerStore((s) => s.drawerBottomActions);
  const actorSelectEnabled = useCombatActorSelectStore((s) => s.enabled);
  const progressClocksEnabled = useCombatProgressClocksStore((s) => s.enabled);
  const tabs = BASE_TABS.filter((tab) => {
    if (tab.id === "actorSelect") return actorSelectEnabled;
    if (tab.id === "progressClocks") return progressClocksEnabled;
    return true;
  });

  React.useEffect(() => {
    if (activeTab === "actorSelect" && !actorSelectEnabled) {
      setActiveTab("chat");
    }
    if (activeTab === "progressClocks" && !progressClocksEnabled) {
      setActiveTab("chat");
    }
  }, [activeTab, actorSelectEnabled, progressClocksEnabled, setActiveTab]);

  return (
    <Drawer
      variant={isMobile ? "temporary" : "persistent"}
      anchor="right"
      open={isMobile ? open : true}
      onClose={onClose}
      ModalProps={
        isMobile
          ? {
              keepMounted: true,
              disableEnforceFocus: true,
              disableScrollLock: true,
              slotProps: {
                backdrop: { sx: { backgroundColor: "rgba(0, 0, 0, 0.5)" } },
              },
            }
          : undefined
      }
      sx={(theme) => ({
        ...(isMobile
          ? { width: 0, overflow: "visible", position: "static" }
          : { width: open ? APP_DRAWER_WIDTH : TAB_RAIL_WIDTH, flexShrink: 0 }),
        "& .MuiBackdrop-root": { position: "fixed !important", zIndex: 1200 },
        "& .MuiDrawer-paper": {
          width: isMobile
            ? APP_DRAWER_WIDTH
            : open
              ? APP_DRAWER_WIDTH
              : TAB_RAIL_WIDTH,
          transition: "width 0.25s ease !important",
          boxSizing: "border-box",
          position: "fixed !important",
          ...(isMobile
            ? {
                top: 0,
                height: "100%",
                right: 0,
                bottom: 0,
                zIndex: theme.zIndex.modal,
              }
            : {
                zIndex: theme.zIndex.appBar - 1,
                top: 0,
                height: bottomInset ? `calc(100% - ${bottomInset}px)` : "100%",
              }),
          overflow: "hidden",
          backgroundColor: "background.paper",
          color: "text.primary",
          "& .MuiAccordion-root": {
            backgroundImage: "none !important",
            backgroundColor: "background.paper",
          },
          "& .MuiAccordionSummary-root": {
            backgroundImage: "none !important",
            backgroundColor: "background.paper",
          },
          "& .MuiAccordionDetails-root": {
            backgroundImage: "none !important",
            backgroundColor: "background.paper",
          },
        },
      })}
    >
      <Box sx={{ display: "flex", height: "100%" }}>
        {/* Tab rail */}
        <Box
          sx={{
            width: TAB_RAIL_WIDTH,
            flexShrink: 0,
            borderRight: 1,
            borderColor: "divider",
            backgroundColor: "action.hover",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            pb: 1,
            pt: isMobile ? 1 : `${appBarHeight + 8}px`,
            gap: 1,
          }}
        >
          <Tooltip title={open ? "Collapse" : "Expand"} placement="left">
            <IconButton
              aria-label={open ? "Collapse drawer" : "Expand drawer"}
              onClick={open ? onClose : onOpen}
              size="small"
              sx={{
                width: 30,
                height: 30,
                borderRadius: 1,
                color: "text.secondary",
                "&:hover": { backgroundColor: "action.hover" },
              }}
            >
              {open ? (
                <ChevronRightIcon fontSize="small" />
              ) : (
                <ChevronLeftIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>

          <Divider flexItem />

          {tabs.map(({ id, label, icon }) => (
            <Tooltip key={id} title={label} placement="left">
              <IconButton
                aria-label={label}
                onClick={() => {
                  setActiveTab(id);
                  if (!open) onOpen();
                }}
                size="small"
                sx={[
                  {
                    width: 30,
                    height: 30,
                    borderRadius: 1,
                    color: "text.secondary",
                    "&:hover": { backgroundColor: "action.hover" },
                  },
                  activeTab === id && selectedToggleSx,
                ]}
              >
                {icon}
              </IconButton>
            </Tooltip>
          ))}

          {drawerBottomActions.length > 0 && (
            <>
              <Box sx={{ flex: 1 }} />
              <Divider flexItem />
              {drawerBottomActions.map(
                ({ id, label, icon, onClick, disabled, color }) => (
                  <Tooltip key={id} title={label} placement="left">
                    <span>
                      <IconButton
                        aria-label={label}
                        onClick={disabled ? undefined : onClick}
                        size="small"
                        disabled={disabled}
                        sx={{
                          width: 30,
                          height: 30,
                          borderRadius: 1,
                          color: disabled
                            ? "text.disabled"
                            : (color ?? "primary.main"),
                          opacity: disabled ? 0.35 : 1,
                          "&:hover": {
                            backgroundColor: disabled
                              ? "transparent"
                              : "action.hover",
                          },
                          "&.Mui-disabled": { color: "text.disabled" },
                        }}
                      >
                        {icon}
                      </IconButton>
                    </span>
                  </Tooltip>
                ),
              )}
            </>
          )}
        </Box>

        {/* Content area */}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: isMobile ? "flex" : open ? "flex" : "none",
            flexDirection: "column",
            overflow: "hidden",
            pt: isMobile ? 0 : `${appBarHeight}px`,
          }}
        >
          {activeTab === "chat" && <ChatPanelHeader />}
          <Box sx={{ flex: 1, overflowY: "auto" }}>
            <Box
              sx={{
                display: activeTab === "chat" ? "block" : "none",
                height: "100%",
              }}
            >
              <ChatPanel />
            </Box>
            {activeTab === "progressClocks" && progressClocksEnabled && (
              <ProgressClocksPanel />
            )}
            {activeTab === "actorSelect" && actorSelectEnabled && (
              <ActorSelectPanel />
            )}
            {activeTab === "customizer" && <CustomizerPanel />}
            {activeTab === "themes" && <SavedThemesPanel />}
          </Box>
        </Box>
      </Box>
    </Drawer>
  );
};
