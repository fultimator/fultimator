import { selectedToggleSx } from "../common/selectedToggleSx";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import CopyToClipboard from "react-copy-to-clipboard";
import {
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import {
  Add as AddIcon,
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
  Check as CheckIcon,
  ContentCopy as ContentCopyIcon,
  Logout as LogoutIcon,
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
  ROOM_HISTORY_LIMIT,
  rollerChannelId,
  useRollerChatStore,
} from "../../stores/rollerChatStore";
import { useDatabaseContext } from "../../context/useDatabaseContext";
import { SignIn } from "../auth";
import { parseRoom, roomLink } from "../roller/rooms";
import {
  ENCOUNTER_CHANNEL_COLOR,
  roomChannelColor,
} from "./panels/chat/channelColors";

const FILTER_OPTIONS: { kind: ChatVisibleKind; label: string }[] = [
  { kind: "logs", label: "Combat Logs" },
  { kind: "checks", label: "Checks" },
  { kind: "chat", label: "Chat" },
];

const ConnectedBadge: React.FC<{ room: string; label: string }> = ({
  room,
  label,
}) => {
  return (
    <Box
      component="span"
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 0.5,
        minWidth: 0,
        ml: 1,
        color: "text.secondary",
      }}
    >
      <Box
        component="span"
        sx={{
          width: 8,
          height: 8,
          flexShrink: 0,
          borderRadius: "50%",
          backgroundColor: roomChannelColor(room),
        }}
      />
      <Typography variant="caption" noWrap>
        {label}
      </Typography>
    </Box>
  );
};

const ChatPanelHeader: React.FC = () => {
  const [channelAnchor, setChannelAnchor] = useState<null | HTMLElement>(null);
  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null);
  const [joinOpen, setJoinOpen] = useState(false);

  const activeChannelId = useChatChannelStore((s) => s.activeChannelId);
  const encounterChannelLabel = useChatChannelStore(
    (s) => s.encounterChannelLabel,
  );
  const setActiveChannel = useChatChannelStore((s) => s.setActiveChannel);
  const visibleKinds = useChatChannelStore((s) => s.visibleKinds);
  const toggleVisibleKind = useChatChannelStore((s) => s.toggleVisibleKind);
  const encounterChatId = useEncounterChatStore((s) => s.encounterId);

  const rollerScope = useRollerChatStore((s) => s.scope);
  const joinedRoom = useRollerChatStore((s) => s.joinedRoom);
  const setJoinedRoom = useRollerChatStore((s) => s.setJoinedRoom);
  const roomHistory = useRollerChatStore((s) => s.roomHistory);
  const { dbMode, cloudUser } = useDatabaseContext();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [roomInput, setRoomInput] = useState("");
  const nextRoom = parseRoom(roomInput);
  const [copiedRoom, setCopiedRoom] = useState<string | null>(null);
  const copied = copiedRoom !== null && copiedRoom === rollerScope;

  useEffect(() => {
    if (!copiedRoom) return;
    const timeout = setTimeout(() => setCopiedRoom(null), 2000);
    return () => clearTimeout(timeout);
  }, [copiedRoom]);

  const channels = [
    ...(encounterChannelLabel && encounterChatId
      ? [{ id: `encounter:${encounterChatId}`, label: encounterChannelLabel }]
      : []),
    ...(rollerScope
      ? [{ id: rollerChannelId(rollerScope), label: rollerScope }]
      : []),
  ];
  const activeChannel = channels.find((c) => c.id === activeChannelId);
  const inRoom = activeChannel !== undefined;
  const channelColor = !inRoom
    ? null
    : activeChannelId.startsWith("encounter:")
      ? ENCOUNTER_CHANNEL_COLOR
      : roomChannelColor(activeChannel.label);

  const recentRooms = cloudUser
    ? roomHistory
        .filter((room) => room !== rollerScope)
        .slice(0, ROOM_HISTORY_LIMIT)
    : [];

  const joinRoom = (room = nextRoom) => {
    if (!room) return;
    setJoinedRoom(room);
    if (room === rollerScope) {
      setActiveChannel(rollerChannelId(room));
    }
    if (pathname.startsWith("/roller/") && dbMode === "cloud") {
      navigate(`/roller/${encodeURIComponent(room)}`);
    }
    setRoomInput("");
    setJoinOpen(false);
  };

  const leaveRoom = () => {
    if (joinedRoom === rollerScope) setJoinedRoom(null);
    if (pathname.startsWith("/roller/") && dbMode === "cloud") {
      navigate("/roller");
    }
    setChannelAnchor(null);
  };

  const isFiltered = visibleKinds.length < FILTER_OPTIONS.length;

  return (
    <>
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
        {channels.length > 0 || recentRooms.length > 0 ? (
          <>
            <Tooltip
              title={
                inRoom ? `Channel: ${activeChannel.label}` : "Channel: All"
              }
            >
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
                  border: `1px solid ${channelColor ?? theme.palette.divider}`,
                  "&:hover": { backgroundColor: "action.hover" },
                })}
              >
                <ChannelIcon sx={{ fontSize: 14 }} />
                <Box
                  component="span"
                  sx={{ fontSize: "0.7rem", fontWeight: 700, lineHeight: 1 }}
                >
                  {inRoom ? activeChannel.label : "All"}
                </Box>
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={channelAnchor}
              open={Boolean(channelAnchor)}
              onClose={() => setChannelAnchor(null)}
              slotProps={{ paper: { sx: { width: 280 } } }}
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
              {channels.map((channel) => (
                <MenuItem
                  key={channel.id}
                  selected={channel.id === activeChannelId}
                  onClick={() => {
                    setActiveChannel(channel.id);
                    setChannelAnchor(null);
                  }}
                >
                  <Typography noWrap>{channel.label}</Typography>
                  {rollerScope &&
                    channel.id === rollerChannelId(rollerScope) && (
                      <>
                        <ConnectedBadge room={rollerScope} label="Connected" />
                        <Tooltip title="Leave room">
                          <IconButton
                            size="small"
                            aria-label="Leave room"
                            onClick={(e) => {
                              e.stopPropagation();
                              leaveRoom();
                            }}
                            sx={{
                              ml: "auto",
                              flexShrink: 0,
                              width: 36,
                              height: 36,
                              borderRadius: 1,
                              border: "1px solid",
                              borderColor: "divider",
                              color: "text.secondary",
                            }}
                          >
                            <LogoutIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                </MenuItem>
              ))}
              {recentRooms.length > 0 && <Divider />}
              {recentRooms.length > 0 && (
                <ListSubheader
                  sx={{ lineHeight: 2, backgroundColor: "transparent" }}
                >
                  Recent rooms
                </ListSubheader>
              )}
              {recentRooms.map((room) => (
                <MenuItem
                  key={room}
                  onClick={() => {
                    joinRoom(room);
                    setChannelAnchor(null);
                  }}
                >
                  <ChannelIcon
                    sx={{
                      fontSize: 16,
                      mr: 1,
                      color: roomChannelColor(room),
                    }}
                  />
                  <Typography noWrap>{room}</Typography>
                </MenuItem>
              ))}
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

        {rollerScope && activeChannelId !== rollerChannelId(rollerScope) && (
          <Tooltip title={`Connected to ${rollerScope}`}>
            <Box sx={{ minWidth: 0, display: "flex" }}>
              <ConnectedBadge room={rollerScope} label={rollerScope} />
            </Box>
          </Tooltip>
        )}

        <Box sx={{ flex: 1 }} />

        {rollerScope && (
          <CopyToClipboard
            text={roomLink(rollerScope)}
            onCopy={() => setCopiedRoom(rollerScope)}
          >
            <Tooltip title={copied ? "Link copied" : "Copy room link"}>
              <IconButton
                size="small"
                aria-label="Copy room link"
                sx={(theme) => ({
                  borderRadius: 1,
                  width: 30,
                  height: 30,
                  color: copied ? "primary.main" : "text.secondary",
                  border: `1px solid ${copied ? theme.palette.primary.main : theme.palette.divider}`,
                })}
              >
                {copied ? (
                  <CheckIcon sx={{ fontSize: 16 }} />
                ) : (
                  <ContentCopyIcon sx={{ fontSize: 16 }} />
                )}
              </IconButton>
            </Tooltip>
          </CopyToClipboard>
        )}

        <Tooltip title="Join room">
          <IconButton
            size="small"
            aria-label="Join room"
            aria-expanded={joinOpen}
            onClick={() => setJoinOpen((open) => !open)}
            sx={(theme) => ({
              borderRadius: 1,
              width: 30,
              height: 30,
              color: joinOpen ? "primary.main" : "text.secondary",
              border: `1px solid ${joinOpen ? theme.palette.primary.main : theme.palette.divider}`,
            })}
          >
            <AddIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>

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
      {joinOpen && (
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 1,
            p: 1,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          {cloudUser ? (
            <>
              <TextField
                size="small"
                autoFocus
                placeholder="Room name or link"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  e.stopPropagation();
                  joinRoom();
                }}
                sx={{ flex: 1, minWidth: 0 }}
                slotProps={{
                  htmlInput: { autoCapitalize: "none", spellCheck: false },
                }}
              />
              <Button
                variant="contained"
                size="small"
                disabled={!nextRoom}
                onClick={() => joinRoom()}
              >
                Join
              </Button>
            </>
          ) : (
            <>
              <Typography variant="body2" sx={{ flex: 1, alignSelf: "center" }}>
                Sign in to join a room
              </Typography>
              <SignIn />
            </>
          )}
        </Box>
      )}
    </>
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
                        sx={(theme) => ({
                          width: 30,
                          height: 30,
                          borderRadius: 1,
                          color: disabled
                            ? "text.secondary"
                            : (color ??
                              (theme.palette.mode === "dark"
                                ? "text.primary"
                                : "primary.main")),
                          opacity: disabled ? 0.42 : 1,
                          "&:hover": {
                            backgroundColor: disabled
                              ? "transparent"
                              : "action.hover",
                          },
                          "&.Mui-disabled": { color: "text.secondary" },
                        })}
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
