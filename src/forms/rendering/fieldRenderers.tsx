import React, {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormLabel,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  ListItemText,
  ListSubheader,
  Menu,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Slider,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Add, Delete } from "@mui/icons-material";
import { BevelColorPicker } from "../../components/app-drawer/pickers/ColorPicker";
import { Clear, Search } from "@mui/icons-material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import MenuIcon from "@mui/icons-material/Menu";
import {
  Martial,
  MartialOutline,
  OffensiveSpellIcon,
} from "../../components/icons";
import FuidField from "../../components/common/FuidField";
import CustomTextarea from "../../components/common/CustomTextarea";
import ChangeCustomizations from "../../routes/equip/customWeapons/ChangeCustomizations";
import ChangeAccuracyCheck from "../../routes/equip/customWeapons/ChangeAccuracyCheck";
import SlotTierPicker from "/src/libs/player/SlotTierPicker.jsx";
import SlotEditor from "/src/libs/player/SlotEditor.jsx";
import { TypeIcon, TypeName } from "../../components/types";
import { useTranslate } from "../../translation/translate";

// Lazy-loaded to break a circular import: CompendiumViewerModal -> create dialog
// -> TabbedSchemaFormRenderer -> fieldRenderers (this module).
const CompendiumViewerModal = lazy(
  () => import("../../components/compendium/CompendiumViewerModal"),
);
import type { FieldRendererProps } from "./fieldRendererProps";
import type { GroupLabels } from "./config/fieldConfig";
import { affinityStrToNum, affinityNumToStr } from "./npcAffinityUtils";
import DeleteConfirmationDialog from "../../components/common/DeleteConfirmationDialog";
import ItemRowCard from "../../components/shared/common/ItemRowCard";
import NotesMarkdown from "../../components/common/NotesMarkdown";

// Typed wrapper for untyped JSX components.
interface ChangeAccuracyCheckProps {
  value: { att1: string; att2: string };
  onChange: (v: { att1: string; att2: string }) => void;
  disabled?: boolean;
}

interface ChangeCustomizationsProps {
  selectedCustomization: string;
  setSelectedCustomization: (v: string) => void;
  onCustomizationAdd: (custom: unknown) => void;
  onCustomizationRemove: (name: string) => void;
  currentCustomizations: unknown[];
  selectedCategory: string;
  isSecondForm: boolean;
  rareAccuracyBonus: boolean;
}
interface SlotTierPickerProps {
  value: string;
  onChange: (tier: string) => void;
  isWeapon: boolean;
  isIntegrated: boolean;
}
interface SlotEditorProps {
  item: unknown;
  onChange: (updated: unknown) => void;
  player: unknown;
  isWeapon: boolean;
  onAddToBank: unknown;
}

const TypedChangeAccuracyCheck =
  ChangeAccuracyCheck as React.ComponentType<ChangeAccuracyCheckProps>;

const TypedChangeCustomizations =
  ChangeCustomizations as React.ComponentType<ChangeCustomizationsProps>;
const TypedSlotTierPicker =
  SlotTierPicker as React.ComponentType<SlotTierPickerProps>;
const TypedSlotEditor = SlotEditor as React.ComponentType<SlotEditorProps>;

// Shared select option shapes.
export interface SelectOption {
  value: string | number;
  label: string;
  icon?: string;
}
export interface SelectGroup {
  header: string;
  options: SelectOption[];
}

const UNIFORM_SELECT_SX = {
  "& .MuiSelect-select": {
    minHeight: "unset !important",
    paddingTop: "8.5px",
    paddingBottom: "8.5px",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
    overflow: "hidden",
  },
};

function humanizeToken(value: unknown): string {
  const text = String(value ?? "").trim();
  if (!text) return "";
  return text
    .replace(/[.\-_]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function translateOrHumanize(
  t: (key: string, skipLoad?: boolean) => string,
  label: unknown,
): string {
  const key = String(label ?? "");
  if (!key) return "";
  const translated = t(key);
  if (!translated || translated === key) {
    return humanizeToken(label);
  }
  return translated;
}

export function FuidRenderer({
  label,
  value,
  onCommit,
  componentProps,
  disabled,
}: FieldRendererProps) {
  const name = (componentProps?.name as string) ?? "";
  const onBrowse = componentProps?.onBrowse as (() => void) | undefined;
  return (
    <FuidField
      value={value as string | undefined}
      name={name}
      label={label}
      onChange={(v) => onCommit(v)}
      onBrowse={onBrowse}
      disabled={disabled}
      autoSync
    />
  );
}

export function TextRenderer({
  label,
  value,
  onCommit,
  disabled,
}: FieldRendererProps) {
  const { t } = useTranslate();
  return (
    <TextField
      label={t(label)}
      value={(value as string) ?? ""}
      onChange={(e) => onCommit(e.target.value)}
      disabled={disabled}
      fullWidth
      variant="outlined"
      size="small"
    />
  );
}

export function ColorRenderer({
  label,
  value,
  onCommit,
  disabled,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const color = (value as string) ?? "#888888";
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <Typography variant="body2" sx={{ flexShrink: 0 }}>
        {t(label)}
      </Typography>
      <BevelColorPicker
        value={color}
        defaultValue="#888888"
        showPaletteRefs={false}
        onChange={disabled ? () => {} : onCommit}
        onReset={() => onCommit("#888888")}
      />
    </Box>
  );
}

export function CustomTextareaRenderer({
  label,
  value,
  onCommit,
  disabled,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const strValue = (value as string) ?? "";
  const translated = t(strValue);
  const previewValue =
    translated !== strValue ? translated : strValue || undefined;
  return (
    <CustomTextarea
      label={t(label)}
      value={strValue}
      previewValue={previewValue}
      onChange={(e) => onCommit(e.target.value)}
      readOnly={disabled}
      disabled={disabled}
    />
  );
}

// Number input with sign-based color and scroll-wheel stepping.
export function NumberRenderer({
  label,
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const step = (componentProps?.step as number) ?? 1;
  const n = (value as number) ?? 0;
  const nRef = useRef(n);
  nRef.current = n;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    const handler = (e: WheelEvent) => {
      if (document.activeElement !== el) return;
      e.preventDefault();
      e.stopPropagation();
      onCommit(nRef.current + (e.deltaY < 0 ? step : -step));
    };
    el.addEventListener("wheel", handler, { passive: false });
    return () => el.removeEventListener("wheel", handler);
  }, [onCommit, step]);

  return (
    <FormControl fullWidth size="small">
      <TextField
        inputRef={inputRef}
        label={t(label)}
        value={n}
        onChange={(e) => onCommit(Number(e.target.value))}
        type="number"
        slotProps={{ htmlInput: { step } }}
        variant="outlined"
        size="small"
        color={n > 0 ? "success" : n < 0 ? "error" : "primary"}
        focused={n !== 0}
      />
    </FormControl>
  );
}

export function CheckboxRenderer({
  label,
  value,
  onCommit,
  disabled,
}: FieldRendererProps) {
  const { t } = useTranslate();
  return (
    <FormControlLabel
      control={
        <Checkbox
          checked={(value as boolean) ?? false}
          onChange={(e) => onCommit(e.target.checked)}
          disabled={disabled}
        />
      }
      label={t(label)}
    />
  );
}

function IconToggleButton({
  label,
  active,
  disabled,
  onToggle,
  children,
}: {
  label: string;
  active: boolean;
  disabled?: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip title={label} placement="top">
      <span>
        <Button
          variant="outlined"
          onClick={onToggle}
          disabled={disabled}
          aria-label={label}
          aria-pressed={active}
          sx={(theme) => {
            const halo = theme.palette.common.white;
            const isDark = theme.palette.mode === "dark";
            const outline = [
              `drop-shadow(1px 0 0 ${halo})`,
              `drop-shadow(-1px 0 0 ${halo})`,
              `drop-shadow(0 1px 0 ${halo})`,
              `drop-shadow(0 -1px 0 ${halo})`,
            ].join(" ");
            return {
              minWidth: 40,
              width: 40,
              height: 40,
              p: 0,
              "& svg": {
                width: 20,
                height: 20,
                opacity: active ? 1 : 0.5,
                filter: active
                  ? outline
                  : `grayscale(1)${isDark ? " invert(0.85)" : ""}`,
                transition: "opacity 120ms, filter 120ms",
              },
            };
          }}
        >
          {children}
        </Button>
      </span>
    </Tooltip>
  );
}

export function MartialToggleRenderer({
  value,
  onCommit,
  disabled,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const active = (value as boolean) ?? false;
  return (
    <IconToggleButton
      label={t("Martial")}
      active={active}
      disabled={disabled}
      onToggle={() => onCommit(!active)}
    >
      {active ? <Martial /> : <MartialOutline />}
    </IconToggleButton>
  );
}

export function OffensiveToggleRenderer({
  value,
  onCommit,
  disabled,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const active = (value as boolean) ?? false;
  return (
    <IconToggleButton
      label={t("Offensive")}
      active={active}
      disabled={disabled}
      onToggle={() => onCommit(!active)}
    >
      <OffensiveSpellIcon />
    </IconToggleButton>
  );
}

// Flat select renderer.
export function SelectRenderer({
  label,
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const options = (componentProps?.options as SelectOption[]) ?? [];
  const disabled = (componentProps?.disabled as boolean) ?? false;
  const multiple = (componentProps?.multiple as boolean) ?? false;
  const onBrowse = componentProps?.onBrowse as (() => void) | undefined;
  const labelId = `select-${label}`;

  const normalizedValue = multiple
    ? ((value as string[]) ?? [])
    : ((value as string | number) ?? "");
  const optionForValue = (selected: string | number) =>
    options.find((opt) => opt.value === selected);
  const labelForValue = (selected: string | number) =>
    translateOrHumanize(t, String(optionForValue(selected)?.label ?? selected));
  const iconForValue = (selected: string | number) =>
    optionForValue(selected)?.icon;

  return (
    <FormControl variant="outlined" fullWidth size="small">
      <InputLabel id={labelId}>{t(label)}</InputLabel>
      <Select
        labelId={labelId}
        value={normalizedValue}
        label={t(label)}
        sx={UNIFORM_SELECT_SX}
        multiple={multiple}
        onChange={(e) => onCommit(e.target.value)}
        disabled={disabled}
        renderValue={(selected) => {
          if (Array.isArray(selected)) {
            return selected.map((entry) => labelForValue(entry)).join(", ");
          }
          const icon = iconForValue(selected as string | number);
          const lbl = labelForValue(selected as string | number);
          if (icon) {
            return (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <img
                  src={icon}
                  width={16}
                  height={16}
                  style={{ objectFit: "contain", flexShrink: 0 }}
                  alt=""
                />
                {lbl}
              </Box>
            );
          }
          return lbl;
        }}
        startAdornment={
          onBrowse ? (
            <InputAdornment position="start">
              <IconButton
                size="small"
                edge="start"
                onClick={(e) => {
                  e.stopPropagation();
                  onBrowse();
                }}
              >
                <Search fontSize="small" />
              </IconButton>
            </InputAdornment>
          ) : undefined
        }
      >
        {options.map((opt) => (
          <MenuItem key={opt.value} value={opt.value}>
            {multiple && (
              <Checkbox
                checked={
                  Array.isArray(normalizedValue) &&
                  normalizedValue.includes(opt.value as string)
                }
                size="small"
                sx={{ p: 0, mr: 1 }}
              />
            )}
            {opt.icon ? (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <img
                  src={opt.icon}
                  width={16}
                  height={16}
                  style={{ objectFit: "contain", flexShrink: 0 }}
                  alt=""
                />
                {multiple ? (
                  <ListItemText primary={t(opt.label)} />
                ) : (
                  t(opt.label)
                )}
              </Box>
            ) : multiple ? (
              <ListItemText primary={t(opt.label)} />
            ) : (
              t(opt.label)
            )}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

// Grouped select renderer with optional clear button.
export function GroupedSelectRenderer({
  label,
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const groups = (componentProps?.groups as SelectGroup[]) ?? [];
  const allowClear = (componentProps?.allowClear as boolean) ?? false;
  const current = (value as string) ?? "";
  const labelId = `grouped-select-${label}`;
  const items: React.ReactNode[] = [];
  for (const group of groups) {
    items.push(
      <ListSubheader key={group.header}>{t(group.header)}</ListSubheader>,
    );
    for (const opt of group.options) {
      items.push(
        <MenuItem key={opt.value} value={opt.value}>
          {t(opt.label)}
        </MenuItem>,
      );
    }
  }
  const onBrowse = componentProps?.onBrowse as (() => void) | undefined;

  return (
    <FormControl variant="outlined" fullWidth size="small">
      <InputLabel id={labelId}>{t(label)}</InputLabel>
      <Select
        labelId={labelId}
        value={current}
        label={t(label)}
        sx={UNIFORM_SELECT_SX}
        onChange={(e) => onCommit(e.target.value)}
        startAdornment={
          onBrowse ? (
            <InputAdornment position="start">
              <IconButton
                size="small"
                edge="start"
                onClick={(e) => {
                  e.stopPropagation();
                  onBrowse();
                }}
              >
                <Search fontSize="small" />
              </IconButton>
            </InputAdornment>
          ) : undefined
        }
        endAdornment={
          allowClear && current ? (
            <InputAdornment position="end" sx={{ mr: 2 }}>
              <IconButton size="small" onClick={() => onCommit("")}>
                <Clear fontSize="small" />
              </IconButton>
            </InputAdornment>
          ) : undefined
        }
      >
        {items}
      </Select>
    </FormControl>
  );
}

// Damage/element type select with icons.
export function TypeSelectRenderer({
  label,
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const options = (componentProps?.options as SelectOption[]) ?? [];
  const labelId = `type-select-${label}`;
  const DAMAGE_TYPE_ALIASES: Record<string, string> = { wind: "air" };
  const raw = (value as string) ?? "";
  const current = DAMAGE_TYPE_ALIASES[raw] ?? raw;
  return (
    <FormControl variant="outlined" fullWidth size="small">
      <InputLabel id={labelId}>{t(label)}</InputLabel>
      <Select
        labelId={labelId}
        value={current}
        label={t(label)}
        sx={UNIFORM_SELECT_SX}
        onChange={(e) =>
          onCommit(DAMAGE_TYPE_ALIASES[e.target.value] ?? e.target.value)
        }
        renderValue={(v) => {
          const opt = options.find((o) => o.value === v);
          return (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <TypeIcon type={v as string} disabled={false} />
              <span style={{ textTransform: "capitalize" }}>
                {opt ? t(opt.label) : v}
              </span>
            </Box>
          );
        }}
      >
        {options.map((opt) => (
          <MenuItem
            key={opt.value}
            value={opt.value}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            <TypeIcon type={opt.value as string} disabled={false} />
            <ListItemText sx={{ marginBottom: 0, textTransform: "capitalize" }}>
              {t(opt.label)}
            </ListItemText>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

const ATTRIBUTE_OPTIONS = [
  "dexterity",
  "insight",
  "might",
  "willpower",
] as const;
const ATTRIBUTE_LABELS: Record<string, string> = {
  dexterity: "DEX",
  insight: "INS",
  might: "MIG",
  willpower: "WLP",
};

// Free-pick pair of attribute selects for override accuracy. Value is {attr1, attr2}.
export function AccuracyAttrPairRenderer({
  value,
  onCommit,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const v = (value as { attr1: string; attr2: string } | undefined) ?? {
    attr1: "dexterity",
    attr2: "insight",
  };
  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 6 }}>
        <FormControl variant="outlined" fullWidth size="small">
          <InputLabel id="override-acc-attr1">{t("Attribute 1")}</InputLabel>
          <Select
            labelId="override-acc-attr1"
            value={v.attr1}
            label={t("Attribute 1")}
            onChange={(e) => onCommit({ ...v, attr1: e.target.value })}
          >
            {ATTRIBUTE_OPTIONS.map((attr) => (
              <MenuItem key={`attr1-${attr}`} value={attr}>
                {ATTRIBUTE_LABELS[attr] ?? attr}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <FormControl variant="outlined" fullWidth size="small">
          <InputLabel id="override-acc-attr2">{t("Attribute 2")}</InputLabel>
          <Select
            labelId="override-acc-attr2"
            value={v.attr2}
            label={t("Attribute 2")}
            onChange={(e) => onCommit({ ...v, attr2: e.target.value })}
          >
            {ATTRIBUTE_OPTIONS.map((attr) => (
              <MenuItem key={`attr2-${attr}`} value={attr}>
                {ATTRIBUTE_LABELS[attr] ?? attr}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
    </Grid>
  );
}

// Accuracy check picker. Form state canonical shape is {attr1, attr2}.
// ChangeAccuracyCheck still uses legacy {att1, att2}; bridge it here.
export function AccuracyCheckRenderer({
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const v = value as { attr1: string; attr2: string } | undefined;
  const bridged = {
    att1: v?.attr1 ?? "dexterity",
    att2: v?.attr2 ?? "insight",
  };
  return (
    <TypedChangeAccuracyCheck
      value={bridged}
      onChange={(next: { att1: string; att2: string }) =>
        onCommit({ attr1: next.att1, attr2: next.att2 })
      }
      disabled={(componentProps?.disabled as boolean) ?? false}
    />
  );
}

export function ReadonlyMarkdownRenderer({ label, value }: FieldRendererProps) {
  const { t } = useTranslate();
  const strValue = (value as string) ?? "";
  return (
    <Box sx={{ my: "5px", position: "relative", width: "100%" }}>
      <TextField
        label={t(label)}
        value={strValue}
        multiline
        minRows={4}
        fullWidth
        variant="outlined"
        slotProps={{
          htmlInput: {
            readOnly: true,
            style: { opacity: 0, userSelect: "none" },
          },
        }}
        disabled
      />
      <Box
        sx={{
          position: "absolute",
          top: "14px",
          left: "14px",
          right: "14px",
          bottom: "14px",
          overflow: "auto",
          cursor: "text",
          userSelect: "text",
          "& p": { margin: 0 },
        }}
      >
        <NotesMarkdown compact>{strValue}</NotesMarkdown>
      </Box>
    </Box>
  );
}

export function ReadonlyNumberRenderer({ label, value }: FieldRendererProps) {
  const { t } = useTranslate();
  return (
    <TextField
      label={t(label)}
      value={(value as number) ?? 0}
      slotProps={{ input: { readOnly: true } }}
      fullWidth
      variant="outlined"
    />
  );
}

export function CustomizationListRenderer({
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const [selectedCustomization, setSelectedCustomization] = useState("");
  const current = (value as unknown[]) ?? [];
  const selectedCategory = (componentProps?.selectedCategory as string) ?? "";
  const isSecondForm = (componentProps?.isSecondForm as boolean) ?? false;
  const rareAccuracyBonus =
    (componentProps?.rareAccuracyBonus as boolean) ?? false;

  return (
    <TypedChangeCustomizations
      selectedCustomization={selectedCustomization}
      setSelectedCustomization={setSelectedCustomization}
      onCustomizationAdd={(custom) => onCommit([...current, custom])}
      onCustomizationRemove={(name) =>
        onCommit(current.filter((c) => (c as { name: string }).name !== name))
      }
      currentCustomizations={current}
      selectedCategory={selectedCategory}
      isSecondForm={isSecondForm}
      rareAccuracyBonus={rareAccuracyBonus}
    />
  );
}

export function SlotTierPickerRenderer({
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const player = componentProps?.player as
    | { settings?: { optionalRules?: { technospheresVariant?: string } } }
    | undefined;
  const variant = player?.settings?.optionalRules?.technospheresVariant;
  const derivedIsIntegrated =
    variant === "integrated" || variant === "hoplospheres";
  const isIntegrated =
    (componentProps?.isIntegrated as boolean | undefined) ??
    derivedIsIntegrated;

  return (
    <TypedSlotTierPicker
      value={(value as string) ?? "alpha"}
      onChange={(tier) => onCommit(tier)}
      isWeapon={(componentProps?.isWeapon as boolean) ?? true}
      isIntegrated={isIntegrated}
    />
  );
}

export function RareBonusBlockRenderer({
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const v = (value as {
    precBonus: boolean;
    damageBonus: boolean;
    damageReworkBonus: boolean;
  }) ?? {
    precBonus: false,
    damageBonus: false,
    damageReworkBonus: false,
  };
  const rework = (componentProps?.rework as boolean) ?? false;
  const totalBonus = (componentProps?.totalBonus as number) ?? 0;
  const basePrec = (componentProps?.basePrec as number) ?? 0;

  const emit = (patch: Partial<typeof v>) => onCommit({ ...v, ...patch });

  return (
    <FormControl variant="outlined" fullWidth>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={!!v.precBonus}
                onChange={(e) => emit({ precBonus: e.target.checked })}
                disabled={
                  (rework && basePrec >= 2) || (!rework && basePrec >= 1)
                }
              />
            }
            label={`+1 ${t("shared.modifiers.accuracy")} (+100z)`}
          />
        </Grid>
        {!rework && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={!!v.damageBonus}
                  onChange={(e) => emit({ damageBonus: e.target.checked })}
                />
              }
              label={`+4 ${t("shared.modifiers.damage")} (+200z)`}
            />
          </Grid>
        )}
        {rework && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={!!v.damageReworkBonus}
                  onChange={(e) =>
                    emit({ damageReworkBonus: e.target.checked })
                  }
                />
              }
              label={`+${totalBonus} ${t("weapon.rare.damageReworkBonus.label")}`}
            />
          </Grid>
        )}
      </Grid>
    </FormControl>
  );
}

export function SlotEditorRenderer({
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const slots = componentProps?.slots as string | undefined;
  const item = { slots, slotted: (value as unknown[]) ?? [] };
  return (
    <TypedSlotEditor
      item={item}
      onChange={(updated) =>
        onCommit((updated as { slotted: unknown[] }).slotted)
      }
      player={componentProps?.player}
      isWeapon={(componentProps?.isWeapon as boolean) ?? true}
      onAddToBank={componentProps?.onAddToBank as unknown}
    />
  );
}

// NPC-specific renderers

// Attribute slider (d6-d12, step 2). componentProps: { label: string }
// The label is shown inline as a short tag (DEX / INS / MIG / WLP).
export function NpcAttrSliderRenderer({
  label,
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const min = (componentProps?.min as number) ?? 6;
  const max = (componentProps?.max as number) ?? 12;
  const step = (componentProps?.step as number) ?? 2;
  const showMarks = (componentProps?.showMarks as boolean) ?? false;
  const marks = showMarks
    ? [
        { value: 6, label: "d6" },
        { value: 8, label: "d8" },
        { value: 10, label: "d10" },
        { value: 12, label: "d12" },
      ]
    : true;
  const die = (value as number) ?? min;

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1, pr: 0.5 }}>
      <InputLabel
        sx={{
          fontSize: "20px",
          fontWeight: 400,
          display: "flex",
          alignItems: "baseline",
          gap: 0.5,
          width: { xs: 78, sm: 92 },
          flexShrink: 0,
          whiteSpace: "nowrap",
        }}
      >
        <Box component="span" sx={{ minWidth: "2.2em" }}>
          {t(label)}
        </Box>
        <Box
          component="span"
          sx={{
            opacity: 0.85,
            minWidth: "2em",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          d{die}
        </Box>
      </InputLabel>
      <FormControl
        variant="standard"
        sx={{ flex: 1, minWidth: 0, px: 1, boxSizing: "border-box" }}
      >
        <Slider
          marks={marks}
          min={min}
          max={max}
          step={step}
          size="medium"
          value={die}
          onChange={(_e, v) => onCommit(v)}
          aria-label={t(label)}
          sx={{
            "@media (max-width:600px)": {
              "& .MuiSlider-thumb": { width: 26, height: 26 },
            },
          }}
        />
      </FormControl>
    </Box>
  );
}

// Affinity slider. value is the string key ("vu"|"rs"|"im"|"ab"|"").
// label is the element type key (e.g. "physical", "air") - used to show TypeIcon.
// componentProps: { showLabels?: boolean }
export function NpcAffinitySliderRenderer({
  label,
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const showLabels = (componentProps?.showLabels as boolean) ?? false;

  const compactLegend = useMediaQuery(useTheme().breakpoints.down("md"));
  const marks = showLabels
    ? [
        { value: 0, label: compactLegend ? "VU" : t("Vulnerability", true) },
        { value: 1, label: " " },
        { value: 2, label: compactLegend ? "RS" : t("Resistance", true) },
        { value: 3, label: compactLegend ? "IM" : t("Immunity", true) },
        { value: 4, label: compactLegend ? "AB" : t("Absorption", true) },
      ]
    : true;

  const numValue = affinityStrToNum(value as string | undefined);
  // label is the element key ("Physical", "Air", etc.) - lower-case for TypeIcon
  const typeKey = label.toLowerCase();

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1, pr: 0.5 }}>
      <InputLabel
        sx={{
          fontSize: { xs: "16px", sm: "20px" },
          fontWeight: 400,
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          width: { xs: 92, sm: 124 },
          flexShrink: 0,
          whiteSpace: "nowrap",
          overflow: "visible",
        }}
      >
        <TypeIcon type={typeKey} disabled={false} />
        <TypeName type={typeKey} />
      </InputLabel>
      <FormControl
        variant="standard"
        sx={{ flex: 1, minWidth: 0, px: 1, boxSizing: "border-box" }}
      >
        <Slider
          marks={marks}
          min={0}
          max={4}
          step={1}
          size="medium"
          value={numValue}
          onChange={(_e, v) => onCommit(affinityNumToStr(v as number))}
          aria-label={t(label)}
          sx={{
            "& .MuiSlider-markLabel": {
              fontSize: compactLegend ? "0.875rem" : "0.8rem",
              fontWeight: compactLegend ? 600 : 400,
              color: "text.primary",
            },
            "@media (max-width:600px)": {
              "& .MuiSlider-thumb": { width: 26, height: 26 },
            },
          }}
        />
      </FormControl>
    </Box>
  );
}

// Armor or shield select. componentProps: { items: {name, martial?}[], label: string }
export function NpcArmorSelectRenderer({
  label,
  value,
  onCommit,
  componentProps,
  disabled,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const items =
    (componentProps?.items as { name: string; martial?: boolean }[]) ?? [];
  const current = value as { name?: string; martial?: boolean } | undefined;
  const currentName = current?.name ?? items[0]?.name ?? "";

  const renderName = (name: string, martial?: boolean) => (
    <Box
      component="span"
      sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}
    >
      {t(name)}
      {martial && <Martial />}
    </Box>
  );

  return (
    <FormControl fullWidth size="small" disabled={disabled}>
      <InputLabel>{t(label)}</InputLabel>
      <Select
        value={currentName}
        label={t(label)}
        onChange={(e) => {
          const found = items.find((i) => i.name === e.target.value);
          if (found) onCommit(found);
        }}
        renderValue={(name) =>
          renderName(
            name,
            items.find((i) => i.name === name)?.martial ?? current?.martial,
          )
        }
      >
        {items.map((item) => (
          <MenuItem key={item.name} value={item.name}>
            {renderName(item.name, item.martial)}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

// Status immunities checkbox group.
// componentProps: { freeImmunities?: Record<string,boolean> }
// value is NpcImmunities record.
const IMMUNITY_KEYS = [
  "slow",
  "dazed",
  "weak",
  "shaken",
  "enraged",
  "poisoned",
] as const;

export function NpcImmunitiesRenderer({
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const immunities = (value as Record<string, boolean>) ?? {};
  const freeImmunities =
    (componentProps?.freeImmunities as Record<string, boolean>) ?? {};

  const handleChange = (key: string, checked: boolean) => {
    onCommit({ ...immunities, [key]: checked });
  };

  return (
    <FormGroup>
      <FormLabel>{t("Immunities")}</FormLabel>
      {IMMUNITY_KEYS.map((key) => {
        const isFree = !!freeImmunities[key];
        return (
          <FormControlLabel
            key={key}
            control={
              <Checkbox
                checked={!!immunities[key]}
                onChange={(e) => handleChange(key, e.target.checked)}
                name={key}
              />
            }
            label={
              <Typography
                sx={{
                  color: isFree ? "success.main" : "inherit",
                  fontWeight: isFree ? "bold" : "inherit",
                }}
              >
                {t(key.charAt(0).toUpperCase() + key.slice(1), true)}
              </Typography>
            }
          />
        );
      })}
    </FormGroup>
  );
}

// Defense radio group: the Improved Defenses presets plus a Custom option.
// value is the full `derived` object. Commits a merged derived with updated def/mdef bonuses.
const DEFENSE_COMBOS = [
  { code: "00", def: 0, mDef: 0 },
  { code: "12", def: 1, mDef: 2 },
  { code: "21", def: 2, mDef: 1 },
  { code: "33", def: 3, mDef: 3 },
  { code: "24", def: 2, mDef: 4 },
  { code: "42", def: 4, mDef: 2 },
] as const;

const CUSTOM_DEFENSE_CODE = "custom";

function defenseCode(def: number, mDef: number): string | undefined {
  return DEFENSE_COMBOS.find((c) => c.def === def && c.mDef === mDef)?.code;
}

export function NpcDefenseRadioRenderer({
  value,
  onCommit,
  disabled,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const derived =
    (value as Record<string, { bonus?: number } | undefined>) ?? {};
  const defBonus = Number(derived.def?.bonus) || 0;
  const mDefBonus = Number(derived.mdef?.bonus) || 0;
  const presetCode = defenseCode(defBonus, mDefBonus);
  const [customSelected, setCustomSelected] = useState(!presetCode);
  const isCustom = customSelected || !presetCode;

  const commitBonuses = (def: number, mDef: number) =>
    onCommit({
      ...derived,
      def: { ...derived.def, bonus: def },
      mdef: { ...derived.mdef, bonus: mDef },
    });

  return (
    <FormControl disabled={disabled} fullWidth>
      <RadioGroup
        value={isCustom ? CUSTOM_DEFENSE_CODE : presetCode}
        sx={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fill, minmax(min(100%, 88px), 1fr))",
          columnGap: 0.5,
          ml: -0.5,
          "& .MuiFormControlLabel-root": { mx: 0, whiteSpace: "nowrap" },
        }}
        onChange={(e) => {
          if (e.target.value === CUSTOM_DEFENSE_CODE) {
            setCustomSelected(true);
            return;
          }
          const combo = DEFENSE_COMBOS.find((c) => c.code === e.target.value);
          if (!combo) return;
          setCustomSelected(false);
          commitBonuses(combo.def, combo.mDef);
        }}
      >
        {DEFENSE_COMBOS.map((c) => (
          <FormControlLabel
            key={c.code}
            value={c.code}
            control={<Radio size="small" sx={{ py: 0.8, px: 0.5 }} />}
            label={`+${c.def}/+${c.mDef}`}
          />
        ))}
        <FormControlLabel
          value={CUSTOM_DEFENSE_CODE}
          control={<Radio size="small" sx={{ py: 0.8, px: 0.5 }} />}
          label={t("Custom")}
        />
      </RadioGroup>
      {isCustom && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 110px), 1fr))",
            gap: 1,
            mt: 1.5,
          }}
        >
          <TextField
            type="number"
            size="small"
            label={t("DEF Bonus")}
            value={defBonus}
            disabled={disabled}
            onChange={(e) =>
              commitBonuses(parseInt(e.target.value) || 0, mDefBonus)
            }
          />
          <TextField
            type="number"
            size="small"
            label={t("M.DEF Bonus")}
            value={mDefBonus}
            disabled={disabled}
            onChange={(e) =>
              commitBonuses(defBonus, parseInt(e.target.value) || 0)
            }
          />
        </Box>
      )}
    </FormControl>
  );
}

// Autocomplete renderer with optional free-solo entry.
// componentProps: { options: SelectOption[], freeSolo?: boolean, multiple?: boolean }
export function AutocompleteRenderer({
  label,
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const rawOptions = (componentProps?.options as unknown[]) ?? [];
  const options: SelectOption[] = rawOptions.map((entry) => {
    if (
      entry &&
      typeof entry === "object" &&
      "value" in (entry as Record<string, unknown>)
    ) {
      const opt = entry as SelectOption;
      return {
        value: opt.value,
        label: opt.label ?? String(opt.value),
        icon: opt.icon,
      };
    }
    const val = String(entry ?? "");
    return { value: val, label: val };
  });
  const freeSolo = (componentProps?.freeSolo as boolean) ?? false;
  const noOptionsText = componentProps?.noOptionsText as string | undefined;
  const multiple =
    (componentProps?.multiple as boolean | undefined) ?? Array.isArray(value);
  const optionLabels = options.map((o) => o.value as string);
  const selectedMulti = Array.isArray(value) ? value : [];
  const selectedSingle =
    typeof value === "string" && value.trim().length > 0 ? value : null;

  const getLabel = (opt: string) => {
    const found = options.find((o) => o.value === opt);
    if (!found) return String(opt);
    if (found.label === found.value) return found.value as string;
    return translateOrHumanize(t, found.label);
  };

  const currentLabel =
    typeof value === "string" && value ? getLabel(value) : "";
  const inputRef = React.useRef<string>(currentLabel);
  React.useEffect(() => {
    if (freeSolo && !multiple && typeof value === "string") {
      inputRef.current = currentLabel;
    }
  }, [value, currentLabel, freeSolo, multiple]);

  if (noOptionsText !== undefined && options.length === 0) {
    return (
      <TextField
        label={t(label)}
        value=""
        disabled
        size="small"
        fullWidth
        helperText={noOptionsText}
      />
    );
  }

  // Cast needed: MUI Autocomplete freeSolo generic can't be satisfied with a
  // runtime boolean; the FreeSolo type param must be a literal true/false.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const AC = Autocomplete as any;
  return (
    <AC
      multiple={multiple}
      freeSolo={freeSolo}
      options={optionLabels}
      value={multiple ? selectedMulti : selectedSingle}
      onInputChange={
        freeSolo && !multiple
          ? (_: unknown, val: string) => {
              inputRef.current = val;
            }
          : undefined
      }
      onBlur={
        freeSolo && !multiple
          ? () => {
              if (inputRef.current !== currentLabel) {
                const matched = options.find(
                  (o) =>
                    o.value === inputRef.current ||
                    getLabel(o.value as string) === inputRef.current,
                );
                onCommit(matched ? matched.value : inputRef.current);
              }
            }
          : undefined
      }
      onChange={(_: unknown, newValue: string[] | string | null) =>
        onCommit(
          multiple
            ? Array.isArray(newValue)
              ? newValue
              : []
            : (newValue ?? ""),
        )
      }
      getOptionLabel={getLabel}
      renderOption={(props: object, opt: string) => {
        const found = options.find((o) => o.value === opt);
        const human = found ? translateOrHumanize(t, found.label) : String(opt);
        const { key, ...liProps } =
          props as React.HTMLAttributes<HTMLLIElement> & { key?: React.Key };
        return (
          <li key={key} {...liProps}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {found?.icon && (
                <img
                  src={found.icon}
                  width={16}
                  height={16}
                  style={{ objectFit: "contain", flexShrink: 0 }}
                  alt=""
                />
              )}
              <span>{human}</span>
            </Box>
          </li>
        );
      }}
      renderInput={(params: object) => {
        const selectedOpt = options.find((o) => o.value === (value as string));
        const p = params as Record<string, unknown>;
        const existingSlotProps =
          (p.slotProps as Record<string, unknown>) ?? {};
        const existingInput =
          (existingSlotProps.input as Record<string, unknown>) ?? {};
        const slotProps = selectedOpt?.icon
          ? {
              ...existingSlotProps,
              input: {
                ...existingInput,
                startAdornment: (
                  <>
                    <InputAdornment position="start" sx={{ ml: 0.5, mr: -0.5 }}>
                      <img
                        src={selectedOpt.icon}
                        width={16}
                        height={16}
                        style={{ objectFit: "contain" }}
                        alt=""
                      />
                    </InputAdornment>
                    {existingInput.startAdornment as React.ReactNode}
                  </>
                ),
              },
            }
          : existingSlotProps;
        return (
          <TextField
            {...(params as object)}
            slotProps={slotProps}
            label={t(label)}
            size="small"
          />
        );
      }}
      size="small"
    />
  );
}

// Toggle-group renderer: a row of clickable chips for boolean or multi-boolean values.
// componentProps:
//   options: { key: string; label: string }[] - each entry maps to a key in the value object
//   color?: "primary" | "secondary"             - chip color when active (default "primary")
// value shape: Record<string, boolean>
export function ToggleGroupRenderer({
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const options =
    (componentProps?.options as { key: string; label: string }[]) ?? [];
  const color = (componentProps?.color as "primary" | "secondary") ?? "primary";
  const current = (value as Record<string, boolean>) ?? {};

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
      {options.map(({ key, label }) => (
        <Chip
          key={key}
          label={t(label)}
          size="small"
          clickable
          color={current[key] ? color : "default"}
          variant={current[key] ? "filled" : "outlined"}
          onClick={() => onCommit({ ...current, [key]: !current[key] })}
        />
      ))}
    </Box>
  );
}

// Chip-multi-select renderer: a wrap row of chips where each toggles membership in a string[].
// componentProps:
//   options: { value: string; label: string }[]
//   color?: "primary" | "secondary"
// value shape: string[]
export function ChipMultiSelectRenderer({
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const options =
    (componentProps?.options as { value: string; label: string }[]) ?? [];
  const color =
    (componentProps?.color as "primary" | "secondary") ?? "secondary";
  const selected = (value as string[]) ?? [];

  const toggle = (val: string) =>
    onCommit(
      selected.includes(val)
        ? selected.filter((s) => s !== val)
        : [...selected, val],
    );

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
      {options.map(({ value: val, label }) => (
        <Chip
          key={val}
          label={translateOrHumanize(t, label)}
          size="small"
          clickable
          color={selected.includes(val) ? color : "default"}
          variant={selected.includes(val) ? "filled" : "outlined"}
          onClick={() => toggle(val)}
        />
      ))}
    </Box>
  );
}

// Object-list renderer: a dynamic list of structured row objects, each rendered as a
// nested field group using a sub-config.
// componentProps:
//   fields: FieldConfig<TRow>[]              - field config for each row
//   itemDefaults: TRow                        - blank row template for new entries
//   fixedCount?: number                       - if set, rows are fixed (no add/remove)
//   addLabel?: string                         - label for the add button (default "Add")
//   rowLabel?: (row: TRow, i: number) => string - optional row heading
// value shape: TRow[]
export function ObjectListRenderer({
  value,
  onCommit,
  componentProps,
}: FieldRendererProps) {
  const { t } = useTranslate();
  const fields = useMemo(
    () =>
      (componentProps?.fields as import("./config/fieldConfig").ItemFieldConfig<
        Record<string, unknown>
      >) ?? [],
    [componentProps?.fields],
  );
  const itemDefaultsProp = componentProps?.itemDefaults as
    Record<string, unknown> | (() => Record<string, unknown>) | undefined;
  const makeItemDefaults = (): Record<string, unknown> =>
    typeof itemDefaultsProp === "function"
      ? itemDefaultsProp()
      : { ...(itemDefaultsProp ?? {}) };
  const fixedCount = componentProps?.fixedCount as number | undefined;
  const maxItems = componentProps?.maxItems as number | undefined;
  const enableCompendiumPicker =
    componentProps?.enableCompendiumPicker === true;
  const addLabel = (componentProps?.addLabel as string) ?? "Add";
  const variant = (componentProps?.variant as string | undefined) ?? "";
  const rowLabel = componentProps?.rowLabel as
    ((row: Record<string, unknown>, i: number) => string) | undefined;
  const renderNestedFields = componentProps?.renderNestedFields as
    | ((args: {
        config: import("./config/fieldConfig").ItemFieldConfig<
          Record<string, unknown>
        >;
        state: Record<string, unknown>;
        onChange: (next: Record<string, unknown>) => void;
        surface?: "quickCreate" | "create" | "edit";
        cols?: 1 | 2 | 3 | 4;
        group?: string;
        groupLabels?: GroupLabels;
      }) => React.ReactNode)
    | undefined;
  const nestedGroupLabels = componentProps?.groupLabels as
    GroupLabels | undefined;

  const rows = useMemo(
    () => (value as Record<string, unknown>[]) ?? [],
    [value],
  );
  const isBehaviorCard = variant === "behavior-card";
  const initialExpandedIndex = componentProps?.initialExpandedIndex as
    number | undefined;
  const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>(
    () =>
      initialExpandedIndex !== undefined
        ? { [initialExpandedIndex]: true }
        : {},
  );
  const [menuAnchorEl, setMenuAnchorEl] = useState<HTMLElement | null>(null);
  const [menuRowIndex, setMenuRowIndex] = useState<number | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    setExpandedRows((prev) => {
      const next: Record<number, boolean> = {};
      rows.forEach((_, i) => {
        next[i] = prev[i] ?? false;
      });
      return next;
    });
  }, [rows]);

  const enrichRow = (row: Record<string, unknown>): Record<string, unknown> => {
    if (!isBehaviorCard || "_triggerKind" in row) return row;
    const trigger = row.trigger as Record<string, unknown> | undefined;
    return { ...row, _triggerKind: trigger?.kind ?? "passive" };
  };

  const updateRow = (i: number, next: Record<string, unknown>) => {
    const updated = rows.map((r, idx) => (idx === i ? next : r));
    onCommit(updated);
  };

  const addRow = () => {
    const nextIndex = rows.length;
    if (isBehaviorCard) {
      setExpandedRows((prev) => ({ ...prev, [nextIndex]: true }));
    }
    onCommit([...rows, makeItemDefaults()]);
  };

  const addFromCompendium = (effectItem: Record<string, unknown>) => {
    const { _packItemId, ...behavior } = effectItem;
    void _packItemId;
    const nextIndex = rows.length;
    if (isBehaviorCard) {
      setExpandedRows((prev) => ({ ...prev, [nextIndex]: true }));
    }
    onCommit([...rows, { ...behavior, id: crypto.randomUUID() }]);
  };

  const removeRow = (i: number) => onCommit(rows.filter((_, idx) => idx !== i));
  const requestDeleteRow = (i: number) => setDeleteIndex(i);
  const confirmDeleteRow = () => {
    if (deleteIndex == null) return;
    removeRow(deleteIndex);
    setDeleteIndex(null);
  };
  const visibleGroupedFields = useMemo(() => {
    if (!isBehaviorCard) return null;
    const withoutFormState = fields.filter((f) => f.kind !== "form-state");
    const keys: string[] = [];
    for (const f of withoutFormState) {
      const g = f.group ?? "";
      if (!keys.includes(g)) keys.push(g);
    }
    return keys;
  }, [fields, isBehaviorCard]);
  const toggleExpanded = (i: number) =>
    setExpandedRows((prev) => ({ ...prev, [i]: !prev[i] }));
  const openMenu = (event: React.MouseEvent<HTMLElement>, rowIndex: number) => {
    event.stopPropagation();
    setMenuAnchorEl(event.currentTarget);
    setMenuRowIndex(rowIndex);
  };
  const closeMenu = () => {
    setMenuAnchorEl(null);
    setMenuRowIndex(null);
  };
  const toggleEnabled = (i: number, checked: boolean) => {
    const row = rows[i] ?? {};
    updateRow(i, {
      ...row,
      disabled: !checked,
    });
  };

  return (
    <Box
      sx={{ display: "flex", flexDirection: "column", gap: 1, width: "100%" }}
    >
      {rows.map((row, i) =>
        isBehaviorCard ? (
          <ItemRowCard
            key={i}
            label={rowLabel ? rowLabel(row, i) : `Item ${i + 1}`}
            subtitle={undefined}
            onClick={() => toggleExpanded(i)}
            onCardClick={undefined}
            compact
            minHeight={40}
            paperSx={{ width: "100%" }}
            actions={
              <>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.25,
                    pr: 0.25,
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Typography
                    variant="caption"
                    sx={{ color: "common.white", lineHeight: 1 }}
                  >
                    {t("Enabled")}
                  </Typography>
                  <Checkbox
                    size="small"
                    checked={row.disabled !== true}
                    onChange={(e) => toggleEnabled(i, e.target.checked)}
                    sx={{
                      color: "common.white",
                      "&.Mui-checked": { color: "common.white" },
                    }}
                  />
                </Box>
                <Tooltip title={t("Actions")}>
                  <IconButton
                    size="small"
                    aria-label={t("Actions")}
                    onClick={(e) => openMenu(e, i)}
                  >
                    <MenuIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title={expandedRows[i] ? t("Collapse") : t("Expand")}>
                  <IconButton
                    size="small"
                    aria-label={expandedRows[i] ? t("Collapse") : t("Expand")}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpanded(i);
                    }}
                  >
                    <ExpandMoreIcon
                      fontSize="small"
                      sx={{
                        transform: expandedRows[i]
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                        transition: "transform 0.15s ease",
                      }}
                    />
                  </IconButton>
                </Tooltip>
              </>
            }
          >
            {expandedRows[i] && (
              <Grid container spacing={1} sx={{ p: 1, pt: 0.75 }}>
                {renderNestedFields && visibleGroupedFields
                  ? visibleGroupedFields.map((groupKey) => (
                      <React.Fragment key={`${i}-${groupKey || "default"}`}>
                        {renderNestedFields({
                          config: fields,
                          state: enrichRow(row),
                          onChange: (next) => updateRow(i, next),
                          surface: "edit",
                          cols:
                            fields.filter(
                              (f) =>
                                f.kind !== "form-state" &&
                                f.kind !== "computed" &&
                                f.component,
                            ).length > 3
                              ? 2
                              : 1,
                          group: groupKey || undefined,
                          groupLabels: nestedGroupLabels,
                        })}
                      </React.Fragment>
                    ))
                  : null}
              </Grid>
            )}
          </ItemRowCard>
        ) : (
          <Box
            key={i}
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 1,
              p: 1.5,
            }}
          >
            <>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 1,
                }}
              >
                {rowLabel && (
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: "bold", textTransform: "uppercase" }}
                  >
                    {rowLabel(row, i)}
                  </Typography>
                )}
                {fixedCount === undefined && (
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => requestDeleteRow(i)}
                    sx={{ ml: "auto" }}
                  >
                    <Delete fontSize="small" />
                  </IconButton>
                )}
              </Box>
              <Grid container spacing={1}>
                {renderNestedFields
                  ? renderNestedFields({
                      config: fields,
                      state: row,
                      onChange: (next) => updateRow(i, next),
                      surface: "edit",
                      cols:
                        fields.filter(
                          (f) =>
                            f.kind !== "form-state" &&
                            f.kind !== "computed" &&
                            f.component,
                        ).length > 3
                          ? 2
                          : 1,
                    })
                  : null}
              </Grid>
            </>
          </Box>
        ),
      )}
      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={closeMenu}
      >
        <MenuItem
          onClick={() => {
            if (menuRowIndex != null) requestDeleteRow(menuRowIndex);
            closeMenu();
          }}
          sx={{ color: "error.main" }}
          disabled={fixedCount !== undefined || menuRowIndex == null}
        >
          {t("Delete")}
        </MenuItem>
      </Menu>
      <DeleteConfirmationDialog
        open={deleteIndex !== null}
        onClose={() => setDeleteIndex(null)}
        onConfirm={confirmDeleteRow}
        title={t("Delete")}
        message={t("Are you sure you want to delete?")}
        itemPreview={
          deleteIndex !== null
            ? (rowLabel?.(rows[deleteIndex] ?? {}, deleteIndex) ?? "")
            : ""
        }
      />
      {fixedCount === undefined &&
        (maxItems === undefined || rows.length < maxItems) && (
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<Add />}
              onClick={addRow}
            >
              {t(addLabel)}
            </Button>
            {enableCompendiumPicker && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<Add />}
                onClick={() => setPickerOpen(true)}
              >
                {t("behavior.addFromCompendium")}
              </Button>
            )}
          </Box>
        )}
      {enableCompendiumPicker && pickerOpen && (
        <Suspense fallback={null}>
          <CompendiumViewerModal
            open={pickerOpen}
            onClose={() => setPickerOpen(false)}
            restrictToTypes={["effects"]}
            initialType="effects"
            context={undefined}
            onAddItem={(item) => addFromCompendium(item)}
          />
        </Suspense>
      )}
    </Box>
  );
}
