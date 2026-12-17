import React, { useState } from "react";
import {
  Box,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import {
  DeleteOutlined as DeleteOutlineIcon,
  Menu as MenuIcon,
  RestartAlt as RestartAltIcon,
} from "@mui/icons-material";
import { isBuiltinSpeaker } from "../constants";
import { t } from "../../../../../translation/translate";

interface BaseMessageTemplateProps {
  speaker: string;
  timeAgo: string;
  onDelete?: () => void;
  onRetarget?: () => void;
  dimmed?: boolean;
  borderColor?: string;
  room?: string;
  children: React.ReactNode;
}

export const BaseMessageTemplate: React.FC<BaseMessageTemplateProps> = ({
  speaker,
  timeAgo,
  onDelete,
  onRetarget,
  dimmed = false,
  borderColor,
  room,
  children,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(anchorEl);

  const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDelete = () => {
    handleMenuClose();
    onDelete?.();
  };

  const handleRetarget = () => {
    handleMenuClose();
    onRetarget?.();
  };

  return (
    <Box
      sx={{
        alignSelf: "flex-start",
        width: "100%",
        maxWidth: "100%",
        px: 1.25,
        py: 1,
        borderRadius: 2,
        border: "1px solid",
        borderColor: borderColor ?? "divider",
        backgroundColor: "background.paper",
        boxShadow: 1,
        opacity: dimmed ? 0.55 : 1,
        filter: dimmed ? "saturate(0.75)" : "none",
        transition: "opacity 0.2s, filter 0.2s",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "baseline",
            gap: 0.75,
            minWidth: 0,
          }}
        >
          <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
            {isBuiltinSpeaker(speaker) ? t(speaker) : speaker}
          </Typography>
          {room && (
            <Typography variant="caption" color="text.secondary" noWrap>
              #{room}
            </Typography>
          )}
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            {timeAgo}
          </Typography>
          {(onDelete || onRetarget) && (
            <>
              <IconButton
                size="small"
                aria-label={t("Message options")}
                onClick={handleMenuOpen}
                sx={{ color: "text.secondary" }}
              >
                <MenuIcon sx={{ fontSize: 16 }} />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={menuOpen}
                onClose={handleMenuClose}
                slotProps={{
                  paper: {
                    sx: {
                      minWidth: 160,
                      "& .MuiMenuItem-root": {
                        color: "text.primary",
                        "& .MuiListItemIcon-root": {
                          color: "text.secondary",
                        },
                        "&:hover": {
                          backgroundColor: "action.hover",
                          color: "text.primary",
                        },
                        "&:hover .MuiListItemIcon-root": {
                          color: "text.primary",
                        },
                      },
                    },
                  },
                }}
              >
                {onRetarget && (
                  <MenuItem onClick={handleRetarget}>
                    <ListItemIcon>
                      <RestartAltIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{t("Retarget Actors")}</ListItemText>
                  </MenuItem>
                )}
                {onDelete && (
                  <MenuItem onClick={handleDelete}>
                    <ListItemIcon>
                      <DeleteOutlineIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{t("Delete Message")}</ListItemText>
                  </MenuItem>
                )}
              </Menu>
            </>
          )}
        </Box>
      </Box>

      <Box sx={{ mt: 0.5 }}>{children}</Box>
    </Box>
  );
};
