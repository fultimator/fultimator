import React, { useRef, useState } from "react";
import { Menu, MenuItem, ListItemIcon, ListItemText } from "@mui/material";
import LanguageIcon from "@mui/icons-material/Language";
import { languageOptions, useTranslate } from "../../translation/translate";
import { useThemeStore } from "../../store/themeStore";
import { globalConfirm } from "../../utility/globalConfirm";
import { bypassUnloadPrompt } from "../../hooks/usePrompt";

const LanguageMenu = () => {
  const { t } = useTranslate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const selectedLanguage =
    useRef(localStorage.getItem("selectedLanguage")).current ?? "en";

  const handleLanguageChange = async (languageCode: string) => {
    handleClose();
    if (languageCode === selectedLanguage) return;

    if (useThemeStore.getState().unsavedChanges) {
      const confirmed = await globalConfirm(
        t(
          "Switching language will clear out all your unsaved progress, would you like to continue?",
        ),
      );
      if (!confirmed) return;
    }

    localStorage.setItem("selectedLanguage", languageCode);
    bypassUnloadPrompt();
    window.location.reload();
  };

  return (
    <>
      <MenuItem
        onClick={handleClick}
        aria-label={`${t("Change Language to:", true)} ${getLanguageName(
          selectedLanguage,
        )}`}
      >
        <ListItemIcon>
          <LanguageIcon />
        </ListItemIcon>
        <ListItemText
          primary={`${t("Language:", true)} ${getLanguageName(
            selectedLanguage,
          )}`}
        />
      </MenuItem>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        {languageOptions.map((option) => (
          <MenuItem
            key={option.code}
            onClick={() => handleLanguageChange(option.code)}
          >
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

const getLanguageName = (languageCode: string): string =>
  languageOptions.find((option) => option.code === languageCode)?.label ??
  languageCode;

export default LanguageMenu;
