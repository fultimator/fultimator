import React from "react";
import { sectionHeadingSx } from "/src/components/shared/actors/common/sectionHeadingSx";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  LinearProgress,
  Menu,
  MenuItem,
  Select,
  Stack,
  Step,
  StepContent,
  StepLabel,
  Stepper,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  ArrowDropDown,
  AutoFixHigh,
  Check,
  Delete,
  Refresh,
  UnfoldLess,
  UnfoldMore,
  WarningAmber,
} from "@mui/icons-material";
import { useTranslate } from "/src/translation/translate";
import { TypeIcon } from "/src/components/types";
import { MeleeIcon, DistanceIcon } from "/src/components/icons";
import { useCustomTheme } from "/src/hooks/useCustomTheme";
import { useConfirm } from "/src/components/common/useConfirm";
import { useCompendiumPacks } from "/src/hooks/useCompendiumPacks";
import {
  applyRole,
  attributesMatchRole,
  clampQuickAssemblyLevel,
  getRoleProgression,
  QA_LEVELS,
  QA_ROLE_KEYS,
} from "/src/libs/quickAssembly/roles";
import {
  getUnlockedGrants,
  getAllGrants,
  getRankGrants,
  isGrantApplied,
  isGrantCountable,
  grantSlotId,
} from "/src/libs/quickAssembly/levelGrants";
import {
  DAMAGE_TYPES,
  STATUS_EFFECTS,
} from "/src/libs/quickAssembly/constants";
import { getSpeciesStep } from "/src/libs/quickAssembly/species";
import {
  QA_SPECIES_SCAFFOLDS,
  buildScaffoldItem,
  scaffoldName,
  scaffoldReference,
} from "/src/libs/quickAssembly/scaffolds";
import {
  CUSTOMIZATION_SLOT,
  clearCustomization,
  customizationHasText,
  findCompendiumMatch,
  getCustomization,
  getCustomizationPick,
  hasCustomization,
  pickCustomizationHp,
  pickCustomizationImmunity,
  pickCustomizationOption,
} from "/src/libs/quickAssembly/customization";
import {
  MAGIC_CHECK_FORMULAS,
  getBasicSpellsMagicCheck,
  getRoleSpellOptions,
  hasBasicSpell,
  hasOffensiveBasicSpell,
  isRoleSpellFuid,
  setBasicSpellsMagicCheck,
  toggleBasicSpell,
} from "/src/libs/quickAssembly/roleSpells";
import {
  findBasicNormalAttack,
  setRuleGrantApplied,
} from "/src/libs/quickAssembly/ruleGrants";
import {
  requiredRoleVulnerabilities,
  roleVulnerabilitiesApplied,
  roleVulnerabilitiesDone,
  speciesFixedVulnerabilityTypes,
} from "/src/libs/quickAssembly/vulnerabilities";
import {
  BASIC_SPELLS_MP_BONUS,
  BASIC_SPELLS_MP_SLOT,
  BASIC_SPELLS_SLOT,
  basicAttackSlot,
  basicSpellCap,
  buildBasicAttack,
  formatBasicAttackEffect,
  getRoleBasicAttacks,
  hasBasicSpellsMp,
  matchBasicAttackEffectOption,
  basicAttackDefaultEffect,
  findBasicAttackMatch,
  roleHasBasicSpells,
  updateBasicAttack,
} from "/src/libs/quickAssembly/basics";
import {
  QA_BASIC_SPELLS_MP_ORIGIN,
  QA_SPECIES_HP_ORIGIN,
  findQaEffect,
  qaBasicSpellsMpEffect,
  qaSpeciesHpEffect,
  removeQaEffect,
  setQaEffect,
} from "/src/libs/quickAssembly/effects";
import { getNpcDefense, withNpcDefense } from "/src/libs/npcs";
import {
  resolveSpellOptions,
  addOfficialSpell,
  removeSpell,
  npcHasSpell,
  isSpeciesGrantApplied,
  clearSpeciesOptionPicks,
} from "/src/libs/quickAssembly/speciesGrants";
import CompendiumViewerModal from "/src/components/compendium/CompendiumViewerModal";
import DeleteConfirmationDialog from "/src/components/common/DeleteConfirmationDialog";

const ROLE_OPTIONS = QA_ROLE_KEYS.map((key) => ({
  value: key,
  label: key.charAt(0).toUpperCase() + key.slice(1),
}));

const NOTE_KEYS = {
  "other than physical": "role_grant_note_not_physical",
};

export default function EditQuickAssembly({ npc, setNpc }) {
  const { t } = useTranslate();
  const theme = useCustomTheme();
  const confirm = useConfirm();
  const { personalPack } = useCompendiumPacks();
  const [compendiumOpen, setCompendiumOpen] = React.useState(false);
  const [compendiumType, setCompendiumType] = React.useState("special");
  const [compendiumSubtype, setCompendiumSubtype] = React.useState(null);
  const [activeSlot, setActiveSlot] = React.useState(null);
  const [activeSlotMaxAdd, setActiveSlotMaxAdd] = React.useState(Infinity);
  const addedForSlotRef = React.useRef(0);
  const [activeStep, setActiveStep] = React.useState(0);
  const [showAll, setShowAll] = React.useState(false);
  const [pendingDelete, setPendingDelete] = React.useState(null);
  const background =
    theme.mode === "dark"
      ? `linear-gradient(to right, ${theme.primary}, ${theme.quaternary})`
      : `linear-gradient(to right, ${theme.ternary}, transparent)`;

  const isQuickAssembly = npc.role && npc.role !== "custom";
  const level = clampQuickAssemblyLevel(npc.lvl ?? 5);
  const grants = isQuickAssembly ? getUnlockedGrants(npc.role, level) : [];
  const allGrants = isQuickAssembly ? getAllGrants(npc.role, level) : [];
  const rankGrants = isQuickAssembly ? getRankGrants(npc.rank) : [];
  const progression = isQuickAssembly ? getRoleProgression(npc.role) : [];
  const speciesStep = isQuickAssembly ? getSpeciesStep(npc.species) : null;

  // Construct/Elemental/Undead unlock their option list only once the user adds the
  // extra restricted Vulnerability.
  const optionalVulnTypes = speciesStep?.optionalVuln ?? null;
  const optionalVulnCount = (optionalVulnTypes ?? []).filter(
    (type) => npc.affinities?.[type] === "vu",
  ).length;
  const optionalVulnSatisfied =
    !speciesStep?.optionsRequireVuln || optionalVulnCount > 0;

  const speciesChooseTarget = speciesStep?.optionsRequireVuln
    ? Math.min(optionalVulnCount, optionalVulnTypes?.length ?? 0)
    : (speciesStep?.choose ?? 0);

  const fixedStatusImmunities = (speciesStep?.fixed ?? [])
    .filter((g) => g.kind === "statusImmunity")
    .flatMap((g) => g.options ?? []);

  const countableGrants = [...grants, ...rankGrants].filter((g) =>
    isGrantCountable(g),
  );
  const grantsTotal = countableGrants.length;
  const grantsApplied = countableGrants.filter((g) =>
    isGrantApplied(g, npc),
  ).length;
  const grantsDone = grantsTotal === 0 || grantsApplied >= grantsTotal;

  const openCompendium = (
    type = "special",
    slot = null,
    subtype = null,
    maxAdd = Infinity,
  ) => {
    setCompendiumType(type);
    setActiveSlot(slot);
    setActiveSlotMaxAdd(maxAdd);
    addedForSlotRef.current = 0;
    setCompendiumSubtype(subtype);
    setCompendiumOpen(true);
  };

  const toggleSpell = (fuid, mpBonus = 0) =>
    setNpc((prev) => {
      const had = npcHasSpell(prev, fuid);
      const next = had ? removeSpell(prev, fuid) : addOfficialSpell(prev, fuid);
      if (!mpBonus) return next;
      const current = next.resources?.mp?.bonus ?? next.extra?.mp ?? 0;
      const bonus = had ? Math.max(0, current - mpBonus) : current + mpBonus;
      if (next.resources?.mp) {
        return {
          ...next,
          resources: { ...next.resources, mp: { ...next.resources.mp, bonus } },
        };
      }
      return { ...next, extra: { ...next.extra, mp: bonus } };
    });

  const addScaffoldSpecial = (scaffold) => (slot) => {
    const match = findCompendiumMatch(personalPack?.items, scaffold);
    const item = buildScaffoldItem(scaffold, match);
    setNpc((prev) => ({
      ...prev,
      [scaffold.list]: [
        ...(prev[scaffold.list] || []),
        { ...item, _qaAdded: true, _qaSlot: slot },
      ],
    }));
  };
  const addFlying = addScaffoldSpecial(QA_SPECIES_SCAFFOLDS.flying);
  const addThorns = addScaffoldSpecial(QA_SPECIES_SCAFFOLDS.thorns);

  const basicAttackTemplates = isQuickAssembly
    ? getRoleBasicAttacks(npc.role)
    : [];
  const basicAttackRefs = basicAttackTemplates.map((template) => {
    const slot = basicAttackSlot(npc.role, template.key);
    const index = (npc.attacks ?? []).findIndex((a) => a?._qaSlot === slot);
    return {
      template,
      ref:
        index >= 0 ? { ...npc.attacks[index], index, list: "attacks" } : null,
    };
  });
  const hasBasicSpells = isQuickAssembly && roleHasBasicSpells(npc.role);
  const basicSpellsMp = hasBasicSpellsMp(npc);
  const basicSpellLimit = basicSpellCap(npc);
  const basicSpellRefs = (npc.spells ?? [])
    .map((s, index) => ({ ...s, index, list: "spells" }))
    .filter((s) => s._qaSlot === BASIC_SPELLS_SLOT);
  const vulnerabilitiesRequired = isQuickAssembly
    ? requiredRoleVulnerabilities(npc)
    : 0;
  const vulnerabilitiesApplied = isQuickAssembly
    ? roleVulnerabilitiesApplied(npc)
    : 0;
  const fixedVulnerabilityTypes = speciesFixedVulnerabilityTypes(npc.species);
  const roleSpellOptions = hasBasicSpells ? getRoleSpellOptions(npc) : [];
  const customBasicSpellRefs = basicSpellRefs.filter(
    (ref) => !isRoleSpellFuid(npc.role, ref.fuid),
  );
  const basicSpellsFull = basicSpellRefs.length >= basicSpellLimit;
  const basicSpellsOffensive = hasOffensiveBasicSpell(npc);
  const basicSpellsMagicCheck = getBasicSpellsMagicCheck(npc);
  const basicsDone =
    (!isQuickAssembly || roleVulnerabilitiesDone(npc)) &&
    basicAttackRefs.every((row) => row.ref) &&
    (!hasBasicSpells || basicSpellRefs.length >= basicSpellLimit);

  const addBasicAttack = (template) =>
    setNpc((prev) => {
      const match = findBasicAttackMatch(
        personalPack?.items,
        prev.role,
        template,
      );
      const attack = match
        ? {
            ...match,
            itemType: "basic",
            _qaAdded: true,
            _qaSlot: basicAttackSlot(prev.role, template.key),
          }
        : buildBasicAttack(template, prev.role, t);
      return { ...prev, attacks: [...(prev.attacks || []), attack] };
    });

  const patchBasicAttack = (slot, patch) =>
    setNpc((prev) => updateBasicAttack(prev, slot, patch));

  const toggleBasicSpellsMp = () =>
    setNpc((prev) => {
      const on = !prev.qaSelections?.[BASIC_SPELLS_MP_SLOT];
      const next = {
        ...prev,
        qaSelections: { ...prev.qaSelections, [BASIC_SPELLS_MP_SLOT]: on },
      };
      return on
        ? setQaEffect(next, qaBasicSpellsMpEffect(BASIC_SPELLS_MP_BONUS))
        : removeQaEffect(next, QA_BASIC_SPELLS_MP_ORIGIN);
    });

  const toggleSelection = (slot) =>
    setNpc((prev) => ({
      ...prev,
      qaSelections: {
        ...prev.qaSelections,
        [slot]: !prev.qaSelections?.[slot],
      },
    }));

  const qaSpecials = ["special", "actions"].flatMap((list) =>
    (npc[list] ?? [])
      .map((s, index) => ({ ...s, index, list }))
      .filter((s) => s._qaAdded),
  );

  const removeReference = (ref) =>
    setNpc((prev) => ({
      ...prev,
      [ref.list]: (prev[ref.list] ?? []).filter((_, i) => i !== ref.index),
    }));

  const requestRemoveReference = (ref) =>
    setPendingDelete({
      title: t("role_qa_remove_skill_title"),
      message: t("role_qa_remove_skill_confirm"),
      itemPreview: (
        <Typography variant="h4">
          {ref.name || t("role_grant_roleSkill")}
        </Typography>
      ),
      onConfirm: () => removeReference(ref),
    });

  const negativeSkills = npc.qaNegativeSkills ?? [];

  const addNegativeSkill = () =>
    setNpc((prev) => ({
      ...prev,
      qaNegativeSkills: [
        ...(prev.qaNegativeSkills ?? []),
        { id: crypto.randomUUID(), bonusKind: "roleSkill" },
      ],
    }));

  const setNegativeBonusKind = (id, bonusKind) =>
    setNpc((prev) => ({
      ...prev,
      qaNegativeSkills: (prev.qaNegativeSkills ?? []).map((n) =>
        n.id === id ? { ...n, bonusKind } : n,
      ),
    }));

  const removeNegativeSkill = (id) =>
    setNpc((prev) => {
      const slots = new Set([`neg-${id}-drawback`, `neg-${id}-bonus`]);
      const strip = (arr) =>
        (arr ?? []).filter((s) => !(s._qaAdded && slots.has(s._qaSlot)));
      return {
        ...prev,
        qaNegativeSkills: (prev.qaNegativeSkills ?? []).filter(
          (n) => n.id !== id,
        ),
        special: strip(prev.special),
        actions: strip(prev.actions),
      };
    });

  const requestRemoveNegativeSkill = (id, index) =>
    setPendingDelete({
      title: t("role_qa_remove_negative_title"),
      message: t("role_qa_remove_negative_confirm"),
      itemPreview: (
        <Typography variant="h4">
          {t("role_negative_skill")} {index + 1}
        </Typography>
      ),
      onConfirm: () => removeNegativeSkill(id),
    });

  // Route and combat-sim modal use different anchor ids; try both.
  const scrollToSection = (list) => {
    const suffix =
      { spells: "spells", actions: "actions", attacks: "attacks" }[list] ??
      "special";
    const el =
      document.getElementById(`edit-section-${suffix}`) ??
      document.getElementById(`npc-modal-${suffix}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const isSkillGrant = (g) => g.kind === "roleSkill" || g.kind === "bossSkill";

  // First skill slot: credits one species roleSkill, and homes legacy un-stamped specials.
  const speciesSkillIndex = (speciesStep?.options ?? []).findIndex(
    isSkillGrant,
  );
  const firstLevelRankSkill = [...grants, ...rankGrants].find(isSkillGrant);
  const firstSlotId =
    speciesSkillIndex >= 0
      ? grantSlotId(
          speciesStep.options[speciesSkillIndex],
          "species",
          speciesSkillIndex,
        )
      : firstLevelRankSkill
        ? grantSlotId(firstLevelRankSkill, firstLevelRankSkill.source)
        : null;

  // Un-stamped legacy specials fall back to the first slot.
  const qaSpecialsForSlot = (slotId) =>
    qaSpecials.filter((s) => (s._qaSlot ?? firstSlotId) === slotId);

  const isSlotBackedOption = (grant) =>
    grant.kind === "roleSkill" ||
    (grant.kind === "reminder" && grant.note === "flying");

  const isManualSelectOption = (grant) =>
    grant.kind === "reminder" && grant.note !== "flying";

  const speciesOptionRows = (speciesStep?.options ?? []).map((grant, index) => {
    const slotId = grantSlotId(grant, "species", index);
    const slotQaSpecials = qaSpecialsForSlot(slotId);
    let choiceCount;
    if (isSlotBackedOption(grant)) {
      choiceCount = Math.min(slotQaSpecials.length, grant.maxPicks ?? 1);
    } else if (isManualSelectOption(grant)) {
      choiceCount = npc.qaSelections?.[slotId] ? 1 : 0;
    } else {
      const opts =
        grant.kind === "statusImmunity"
          ? { excludeStatuses: fixedStatusImmunities }
          : undefined;
      choiceCount = isSpeciesGrantApplied(grant, npc, opts) ? 1 : 0;
    }
    return { grant, index, slotId, qaSpecials: slotQaSpecials, choiceCount };
  });

  const speciesChosen = speciesOptionRows.reduce(
    (sum, row) => sum + row.choiceCount,
    0,
  );

  const upgradedAffinityTypes = new Set(
    (speciesStep?.options ?? [])
      .filter((g) => g.kind === "replaceAffinity")
      .flatMap((g) =>
        (g.type ? [g.type] : DAMAGE_TYPES).filter(
          (type) => npc.affinities?.[type] === g.to,
        ),
      ),
  );

  const toggleHpBonus = (amount, done) =>
    setNpc((prev) =>
      done
        ? removeQaEffect(prev, QA_SPECIES_HP_ORIGIN)
        : setQaEffect(prev, qaSpeciesHpEffect(amount)),
    );

  const seedRole = (role, lvl = level) =>
    setNpc((prev) => applyRole(prev, { role, level: lvl }));

  const handleToggle = (checked) =>
    checked ? seedRole("brute") : seedRole("custom");

  // A level change only prompts when the GM has hand-tuned attributes away from the role
  // defaults, so their edits are not silently discarded.
  const handleLevelChange = async (nextLevelRaw) => {
    const nextLevel = clampQuickAssemblyLevel(nextLevelRaw);
    if (attributesMatchRole(npc, npc.role, level)) {
      return seedRole(npc.role, nextLevel);
    }
    const ok = await confirm({
      title: t("role_reapply"),
      message: t("role_reapply_confirm"),
    });
    if (ok) seedRole(npc.role, nextLevel);
    else setNpc((prev) => ({ ...prev, lvl: nextLevel }));
  };

  // Sets "no" rather than deleting: ActorAffinities requires every key present.
  const toggleAffinity = (type, value) =>
    setNpc((prev) => ({
      ...prev,
      affinities: {
        ...prev.affinities,
        [type]: prev.affinities?.[type] === value ? "no" : value,
      },
    }));

  const toggleReplaceAffinity = (type, grant) =>
    setNpc((prev) => {
      const affinities = { ...prev.affinities };
      const alreadyOn = affinities[type] === grant.to;
      for (const t of DAMAGE_TYPES) {
        if (affinities[t] === grant.to) affinities[t] = grant.from;
      }
      if (!alreadyOn) affinities[type] = grant.to;
      return { ...prev, affinities };
    });

  const toggleOptionalVuln = (type) =>
    setNpc((prev) => {
      const wasOn = prev.affinities?.[type] === "vu";
      const next = {
        ...prev,
        affinities: {
          ...prev.affinities,
          [type]: wasOn ? "no" : "vu",
        },
      };
      const newBudget = wasOn
        ? speciesChooseTarget - 1
        : speciesChooseTarget + 1;
      return wasOn && speciesChosen > newBudget
        ? clearSpeciesOptionPicks(next, speciesStep)
        : next;
    });

  const toggleStatusImmunity = (status) =>
    setNpc((prev) => ({
      ...prev,
      immunities: {
        ...prev.immunities,
        [status]: !prev.immunities?.[status],
      },
    }));

  // Clears the legacy extra.precision flag alongside features.precision.
  const toggleFeature = (feature) =>
    setNpc((prev) => {
      const enabled = !(
        prev.features?.[feature]?.enabled ??
        (feature === "precision" ? prev.extra?.precision : false)
      );
      const next = {
        ...prev,
        features: {
          ...prev.features,
          [feature]: { ...prev.features?.[feature], enabled },
        },
      };
      if (feature === "precision" && !enabled && prev.extra?.precision) {
        next.extra = { ...prev.extra, precision: false };
      }
      return next;
    });

  const customization = isQuickAssembly ? getCustomization(npc.role) : null;
  const customizationPick = customization ? getCustomizationPick(npc) : null;
  const customizationAllowed = hasCustomization(npc.rank);
  const showCustomization =
    !!customization && (customizationAllowed || !!customizationPick);
  const customizationDone =
    !customization || !customizationAllowed || !!customizationPick;

  const changeCustomization = async (update) => {
    if (customizationHasText(npc)) {
      const ok = await confirm({
        title: t("role_qa_remove_skill_title"),
        message: t("role_qa_remove_skill_confirm"),
      });
      if (!ok) return;
    }
    setNpc((prev) => update(prev));
  };

  const customizationHandlers = {
    clear: () => changeCustomization(clearCustomization),
    pickHp: (amount) =>
      changeCustomization((prev) => pickCustomizationHp(prev, amount)),
    pickImmunity: (type) =>
      changeCustomization((prev) => pickCustomizationImmunity(prev, type)),
    pickOption: (option) =>
      changeCustomization((prev) =>
        pickCustomizationOption(
          prev,
          option,
          findCompendiumMatch(personalPack?.items, option),
        ),
      ),
    addRoleSkill: (type) =>
      openCompendium(type, CUSTOMIZATION_SLOT, "roleSkill", 1),
  };

  const toggleRuleGrant = (grant, done) =>
    setNpc((prev) => setRuleGrantApplied(prev, grant, !done));

  const toggleDefBonus = (def, mdef, done) =>
    setNpc((prev) => {
      const currentDef = getNpcDefense(prev, "def").bonus;
      const currentMDef = getNpcDefense(prev, "mdef").bonus;
      const withDef = withNpcDefense(prev, "def", {
        bonus: done ? Math.max(0, currentDef - def) : Math.max(currentDef, def),
      });
      return withNpcDefense(withDef, "mdef", {
        bonus: done
          ? Math.max(0, currentMDef - mdef)
          : Math.max(currentMDef, mdef),
      });
    });

  return (
    <Card sx={{ p: 2, background }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
        <AutoFixHigh fontSize="small" />
        <Typography sx={{ ...sectionHeadingSx, flexGrow: 1 }}>
          {t("quick_assembly")}
        </Typography>
        <FormControlLabel
          control={
            <Switch
              checked={!!isQuickAssembly}
              onChange={(e) => handleToggle(e.target.checked)}
            />
          }
          label={t("role_use_quick_assembly")}
          labelPlacement="start"
          sx={{ m: 0 }}
        />
        {isQuickAssembly && (
          <Tooltip
            title={showAll ? t("role_collapse_all") : t("role_expand_all")}
          >
            <IconButton size="small" onClick={() => setShowAll((v) => !v)}>
              {showAll ? (
                <UnfoldLess fontSize="small" />
              ) : (
                <UnfoldMore fontSize="small" />
              )}
            </IconButton>
          </Tooltip>
        )}
      </Box>

      <Typography variant="body2" sx={{ mb: isQuickAssembly ? 2 : 0 }}>
        {t("role_edit_hint")}
      </Typography>

      {isQuickAssembly && (
        <Grid
          container
          spacing={2}
          sx={{ alignItems: "flex-end", mt: 0.5, mb: 1 }}
        >
          <Grid size={{ xs: 6, sm: 4 }}>
            <Typography variant="caption">{t("role")}</Typography>
            <FormControl fullWidth size="small">
              <Select
                value={npc.role}
                onChange={(e) => seedRole(e.target.value)}
              >
                {ROLE_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {t(option.label)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 6, sm: 4 }}>
            <Typography variant="caption">{t("Level:")}</Typography>
            <FormControl fullWidth size="small">
              <Select
                value={level}
                onChange={(e) => handleLevelChange(e.target.value)}
              >
                {QA_LEVELS.map((n) => (
                  <MenuItem key={n} value={n}>
                    {n}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            <Tooltip title={t("role_reapply_hint")}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<Refresh />}
                onClick={() => seedRole(npc.role)}
                sx={{ height: 40 }}
              >
                {t("role_reapply")}
              </Button>
            </Tooltip>
          </Grid>
        </Grid>
      )}

      {isQuickAssembly && (
        <Stepper
          activeStep={activeStep}
          orientation="vertical"
          nonLinear
          sx={{ mt: 1 }}
        >
          <Step expanded completed={progression.length > 0}>
            <StepLabel
              onClick={() => setActiveStep(0)}
              sx={{ cursor: "pointer" }}
              optional={
                <Typography variant="caption" color="text.secondary">
                  {t("role_step_auto")}
                </Typography>
              }
            >
              {t("role_step_attributes")}
            </StepLabel>
            <StepContent>
              {progression.length > 0 && (
                <Box sx={{ pr: 1, pb: 1 }}>
                  <StatChangesTable
                    rows={
                      activeStep === 0 || showAll
                        ? progression
                        : progression.filter((row) => row.level <= level)
                    }
                    currentLevel={level}
                    t={t}
                  />
                </Box>
              )}
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block" }}
              >
                {t("role_stat_changes_hint")}
              </Typography>
            </StepContent>
          </Step>

          <Step
            expanded={showAll || undefined}
            completed={basicsDone}
            active={activeStep === 1}
          >
            <StepLabel
              onClick={() => setActiveStep(1)}
              sx={{ cursor: "pointer" }}
              optional={
                <Typography variant="caption" color="text.secondary">
                  {t("role_basics_free")}
                </Typography>
              }
            >
              {t("role_step_basics")}
            </StepLabel>
            <StepContent>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mb: 1.5 }}
              >
                {t("role_basics_hint")}
              </Typography>
              <TableContainer sx={{ overflowX: "auto" }}>
                <Table size="small">
                  <TableBody>
                    {basicAttackRefs.map(({ template, ref }) => {
                      const slot = basicAttackSlot(npc.role, template.key);
                      const matchedEffect = ref
                        ? matchBasicAttackEffectOption(template, ref, t)
                        : null;
                      return (
                        <TableRow key={template.key}>
                          <TableCell colSpan={2}>
                            <Stack
                              direction="row"
                              sx={{
                                alignItems: "flex-start",
                                justifyContent: "space-between",
                                gap: 1,
                              }}
                            >
                              <Box>
                                <Typography variant="body2">
                                  {t(template.name)}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  {basicAttackSummary(template, ref, t)}
                                </Typography>
                              </Box>
                              {ref ? (
                                <QaReferenceChip
                                  reference={ref}
                                  t={t}
                                  onClick={() => scrollToSection("attacks")}
                                  onDelete={() => requestRemoveReference(ref)}
                                />
                              ) : (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => addBasicAttack(template)}
                                >
                                  {t("role_basics_add_attack")}
                                </Button>
                              )}
                            </Stack>
                            {ref && (
                              <Box sx={{ mt: 1 }}>
                                <BasicAttackPickers
                                  template={template}
                                  attack={ref}
                                  matchedEffect={matchedEffect}
                                  slot={slot}
                                  onChange={patchBasicAttack}
                                  t={t}
                                />
                              </Box>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {vulnerabilitiesRequired > 0 && (
                      <TableRow>
                        <TableCell>
                          <Typography variant="body2">
                            {t("role_basics_vulnerabilities")} (
                            {vulnerabilitiesApplied}/{vulnerabilitiesRequired})
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {t("role_basics_vulnerabilities_hint", [
                              vulnerabilitiesRequired,
                            ])}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Stack
                            direction="row"
                            sx={{
                              flexWrap: "wrap",
                              gap: 0.5,
                              justifyContent: "flex-end",
                            }}
                          >
                            {DAMAGE_TYPES.map((type) => {
                              const on = npc.affinities?.[type] === "vu";
                              return (
                                <DamageTypeChip
                                  key={type}
                                  type={type}
                                  t={t}
                                  color={on ? "primary" : "default"}
                                  variant={on ? "filled" : "outlined"}
                                  disabled={fixedVulnerabilityTypes.includes(
                                    type,
                                  )}
                                  onClick={() => toggleAffinity(type, "vu")}
                                />
                              );
                            })}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    )}
                    {hasBasicSpells && (
                      <TableRow>
                        <TableCell>
                          <Typography variant="body2">
                            {t("role_basics_spells")}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {t("role_basics_spells_hint")}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Stack spacing={1} sx={{ alignItems: "flex-end" }}>
                            <Stack
                              direction="row"
                              sx={{
                                flexWrap: "wrap",
                                gap: 0.5,
                                justifyContent: "flex-end",
                              }}
                            >
                              {roleSpellOptions.map((option) => {
                                const on = hasBasicSpell(npc, option.fuid);
                                const hint = option.locked
                                  ? t("role_basics_spell_min_level", [
                                      option.minLevel,
                                    ])
                                  : option.championWarn
                                    ? t("role_basics_spell_champion_warn")
                                    : "";
                                return (
                                  <Tooltip key={option.fuid} title={hint}>
                                    <span>
                                      <Chip
                                        size="small"
                                        label={option.name}
                                        icon={
                                          option.championWarn ? (
                                            <WarningAmber fontSize="small" />
                                          ) : undefined
                                        }
                                        color={on ? "primary" : "default"}
                                        variant={on ? "filled" : "outlined"}
                                        disabled={
                                          !on &&
                                          (option.locked || basicSpellsFull)
                                        }
                                        onClick={() =>
                                          setNpc((prev) =>
                                            toggleBasicSpell(prev, option.fuid),
                                          )
                                        }
                                      />
                                    </span>
                                  </Tooltip>
                                );
                              })}
                            </Stack>
                            <Stack
                              direction="row"
                              sx={{
                                flexWrap: "wrap",
                                alignItems: "center",
                                gap: 0.5,
                                justifyContent: "flex-end",
                              }}
                            >
                              {customBasicSpellRefs.map((ref) => (
                                <QaReferenceChip
                                  key={ref.id ?? ref.index}
                                  reference={ref}
                                  t={t}
                                  onClick={() => scrollToSection("spells")}
                                  onDelete={() => requestRemoveReference(ref)}
                                />
                              ))}
                              {!basicSpellsFull && (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() =>
                                    openCompendium(
                                      "spells",
                                      BASIC_SPELLS_SLOT,
                                      null,
                                      basicSpellLimit - basicSpellRefs.length,
                                    )
                                  }
                                >
                                  {t("role_basics_add_spell")}
                                </Button>
                              )}
                              <Chip
                                size="small"
                                label={t("role_basics_mp_option", [
                                  BASIC_SPELLS_MP_BONUS,
                                ])}
                                color={basicSpellsMp ? "primary" : "default"}
                                variant={basicSpellsMp ? "filled" : "outlined"}
                                onClick={toggleBasicSpellsMp}
                              />
                            </Stack>
                            <Stack
                              direction="row"
                              sx={{
                                flexWrap: "wrap",
                                alignItems: "center",
                                gap: 0.5,
                                justifyContent: "flex-end",
                              }}
                            >
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {t("Magic Check")}
                              </Typography>
                              {MAGIC_CHECK_FORMULAS.map(([attr1, attr2]) => {
                                const on = basicSpellsMagicCheck === attr1;
                                return (
                                  <Chip
                                    key={attr1}
                                    size="small"
                                    label={`${ATTR_SHORT[attr1]} + ${ATTR_SHORT[attr2]}`}
                                    color={on ? "primary" : "default"}
                                    variant={on ? "filled" : "outlined"}
                                    disabled={!basicSpellsOffensive}
                                    onClick={() =>
                                      setNpc((prev) =>
                                        setBasicSpellsMagicCheck(prev, attr1),
                                      )
                                    }
                                  />
                                );
                              })}
                            </Stack>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </StepContent>
          </Step>

          <Step
            expanded={showAll || undefined}
            completed={grantsDone && customizationDone}
            active={activeStep === 2}
          >
            <StepLabel
              onClick={() => setActiveStep(2)}
              sx={{ cursor: "pointer" }}
            >
              {t("role_step_grants")}
            </StepLabel>
            <StepContent>
              {(allGrants.length > 0 ||
                rankGrants.length > 0 ||
                showCustomization) && (
                <>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mb: 1.5 }}
                  >
                    {t("role_progression_hint")}
                  </Typography>
                  <TableContainer sx={{ overflowX: "auto" }}>
                    <Table size="small">
                      <TableBody>
                        {allGrants
                          .filter(
                            (grant) =>
                              !grant.locked || activeStep === 2 || showAll,
                          )
                          .map((grant, i) => {
                            const slotId = grantSlotId(grant, grant.source, i);
                            return (
                              <GrantRow
                                key={`${grant.level}-${grant.kind}`}
                                grant={grant}
                                locked={grant.locked}
                                npc={npc}
                                t={t}
                                onToggleAffinity={toggleAffinity}
                                onToggleStatusImmunity={toggleStatusImmunity}
                                onToggleFeature={toggleFeature}
                                onToggleDefBonus={toggleDefBonus}
                                onToggleRuleGrant={toggleRuleGrant}
                                onOpenCompendium={openCompendium}
                                slotId={slotId}
                                qaSpecials={qaSpecialsForSlot(slotId)}
                                onRemoveReference={requestRemoveReference}
                                onScrollTo={scrollToSection}
                              />
                            );
                          })}
                        {rankGrants.length > 0 && (
                          <TableRow>
                            <TableCell
                              colSpan={2}
                              sx={{ borderBottom: "none", pt: 2 }}
                            >
                              <Typography
                                variant="overline"
                                color="text.secondary"
                                sx={{ display: "block", lineHeight: 1.6 }}
                              >
                                {t("role_rank_grants")}
                              </Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ display: "block" }}
                              >
                                {t("role_rank_grants_hint")}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        )}
                        {rankGrants.map((grant, i) => {
                          const slotId = grantSlotId(grant, "rank", i);
                          return (
                            <GrantRow
                              key={`rank-${grant.kind}-${i}`}
                              grant={grant}
                              npc={npc}
                              t={t}
                              onToggleAffinity={toggleAffinity}
                              onToggleStatusImmunity={toggleStatusImmunity}
                              onToggleFeature={toggleFeature}
                              onToggleDefBonus={toggleDefBonus}
                              onToggleRuleGrant={toggleRuleGrant}
                              onOpenCompendium={openCompendium}
                              slotId={slotId}
                              qaSpecials={qaSpecialsForSlot(slotId)}
                              onRemoveReference={requestRemoveReference}
                              onScrollTo={scrollToSection}
                            />
                          );
                        })}
                        {showCustomization && (
                          <CustomizationRows
                            t={t}
                            customization={customization}
                            pick={customizationPick}
                            allowed={customizationAllowed}
                            handlers={customizationHandlers}
                            roleSkillRefs={qaSpecials.filter(
                              (s) => s._qaSlot === CUSTOMIZATION_SLOT,
                            )}
                            onRemoveReference={requestRemoveReference}
                            onScrollTo={scrollToSection}
                          />
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </>
              )}
            </StepContent>
          </Step>

          <Step expanded={showAll || undefined} active={activeStep === 3}>
            <StepLabel
              onClick={() => setActiveStep(3)}
              sx={{ cursor: "pointer" }}
              optional={
                <Typography variant="caption" color="text.secondary">
                  {t("role_step_optional")}
                </Typography>
              }
            >
              {t("role_step_negative_skills")}
            </StepLabel>
            <StepContent>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mb: 1.5 }}
              >
                {t("role_negative_skills_hint")}
              </Typography>
              {negativeSkills.length > 0 && (
                <TableContainer sx={{ overflowX: "auto" }}>
                  <Table
                    size="small"
                    sx={{ "& td, & th": { verticalAlign: "middle" } }}
                  >
                    <TableHead>
                      <TableRow>
                        <TableCell>{t("role_negative_drawback")}</TableCell>
                        <TableCell>{t("role_negative_grants")}</TableCell>
                        <TableCell>{t("role_negative_bonus_skill")}</TableCell>
                        <TableCell padding="checkbox" />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {negativeSkills.map((neg, i) => {
                        const drawbackSlot = `neg-${neg.id}-drawback`;
                        const bonusSlot = `neg-${neg.id}-bonus`;
                        return (
                          <TableRow key={neg.id}>
                            <TableCell>
                              <Box
                                sx={{
                                  display: "inline-flex",
                                  maxWidth: "100%",
                                }}
                              >
                                <GrantFiller
                                  grant={{ kind: "roleSkill" }}
                                  npc={npc}
                                  t={t}
                                  slotId={drawbackSlot}
                                  qaSpecials={qaSpecialsForSlot(drawbackSlot)}
                                  onOpenCompendium={openCompendium}
                                  onRemoveReference={requestRemoveReference}
                                  onScrollTo={scrollToSection}
                                  subtypeOverride="negativeSkill"
                                />
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Stack
                                direction="row"
                                spacing={0.5}
                                sx={{ flexWrap: "wrap", gap: 0.5 }}
                              >
                                <Chip
                                  size="small"
                                  label={t("role_grant_roleSkill")}
                                  color={
                                    neg.bonusKind === "roleSkill"
                                      ? "primary"
                                      : "default"
                                  }
                                  variant={
                                    neg.bonusKind === "roleSkill"
                                      ? "filled"
                                      : "outlined"
                                  }
                                  onClick={() =>
                                    setNegativeBonusKind(neg.id, "roleSkill")
                                  }
                                />
                                <Chip
                                  size="small"
                                  label={t("role_grant_bossSkill")}
                                  color={
                                    neg.bonusKind === "bossSkill"
                                      ? "primary"
                                      : "default"
                                  }
                                  variant={
                                    neg.bonusKind === "bossSkill"
                                      ? "filled"
                                      : "outlined"
                                  }
                                  onClick={() =>
                                    setNegativeBonusKind(neg.id, "bossSkill")
                                  }
                                />
                              </Stack>
                            </TableCell>
                            <TableCell>
                              <Box
                                sx={{
                                  display: "inline-flex",
                                  maxWidth: "100%",
                                }}
                              >
                                <GrantFiller
                                  grant={{ kind: neg.bonusKind }}
                                  npc={npc}
                                  t={t}
                                  slotId={bonusSlot}
                                  qaSpecials={qaSpecialsForSlot(bonusSlot)}
                                  onOpenCompendium={openCompendium}
                                  onRemoveReference={requestRemoveReference}
                                  onScrollTo={scrollToSection}
                                />
                              </Box>
                            </TableCell>
                            <TableCell align="right" padding="checkbox">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() =>
                                  requestRemoveNegativeSkill(neg.id, i)
                                }
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
              <Button
                size="small"
                startIcon={<AutoFixHigh />}
                onClick={addNegativeSkill}
                sx={{ mt: negativeSkills.length ? 1.5 : 0 }}
              >
                {t("role_negative_add")}
              </Button>
            </StepContent>
          </Step>

          {speciesStep && (
            <Step
              expanded={showAll || undefined}
              completed={speciesChosen >= speciesChooseTarget}
            >
              <StepLabel
                onClick={() => setActiveStep(4)}
                sx={{ cursor: "pointer" }}
                optional={
                  <Typography variant="caption" color="text.secondary">
                    {t("role_species_chosen", [
                      speciesChosen,
                      speciesChooseTarget,
                    ])}
                  </Typography>
                }
              >
                {t("role_species_options")}
              </StepLabel>
              <StepContent>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(
                    100,
                    speciesChooseTarget
                      ? (speciesChosen / speciesChooseTarget) * 100
                      : 0,
                  )}
                  color={
                    speciesChosen >= speciesChooseTarget ? "success" : "primary"
                  }
                  sx={{ borderRadius: 1, height: 6, mb: 1 }}
                />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "block", mb: 1.5 }}
                >
                  {t("role_species_options_hint", [
                    t(npc.species, undefined, true),
                    speciesChooseTarget,
                  ])}
                </Typography>
                {npc.species === "Undead" && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mb: 1.5 }}
                  >
                    {t("role_species_undead_healing")}
                  </Typography>
                )}

                {(speciesStep.fixed ?? []).length > 0 && (
                  <Box
                    sx={{
                      border: 1,
                      borderColor: "divider",
                      borderRadius: 1,
                      p: 1.5,
                      mb: 1.5,
                    }}
                  >
                    <Typography
                      variant="overline"
                      color="text.secondary"
                      sx={{ display: "block", lineHeight: 1.6 }}
                    >
                      {t("role_species_always_applied")}
                    </Typography>
                    <Stack spacing={1} sx={{ mt: 0.5 }}>
                      {speciesStep.fixed.map((grant, i) => (
                        <SpeciesGrantRow
                          key={`species-fixed-${i}`}
                          grant={grant}
                          fixed
                          npc={npc}
                          t={t}
                          onToggleAffinity={toggleAffinity}
                          onToggleStatusImmunity={toggleStatusImmunity}
                          onToggleSpell={toggleSpell}
                          onToggleHpBonus={toggleHpBonus}
                          onOpenCompendium={openCompendium}
                          upgradedAffinityTypes={upgradedAffinityTypes}
                        />
                      ))}
                    </Stack>
                  </Box>
                )}

                {optionalVulnTypes && (
                  <Card
                    variant="outlined"
                    sx={{
                      borderLeft: 3,
                      borderLeftColor: optionalVulnSatisfied
                        ? "success.main"
                        : "transparent",
                      bgcolor: optionalVulnSatisfied
                        ? "action.hover"
                        : "transparent",
                      transition: "border-color 120ms, background-color 120ms",
                      mb: 1.5,
                    }}
                  >
                    <CardContent
                      sx={{ py: 1, px: 1.5, "&:last-child": { pb: 1 } }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          gap: 1,
                          justifyContent: "space-between",
                        }}
                      >
                        <Typography variant="body2" sx={{ flex: "1 1 200px" }}>
                          {optionalVulnSatisfied && (
                            <Check
                              fontSize="inherit"
                              sx={{
                                verticalAlign: "text-bottom",
                                mr: 0.5,
                                color: "success.main",
                              }}
                            />
                          )}
                          {t("role_species_optional_vuln")}
                        </Typography>
                        <Stack
                          direction="row"
                          spacing={0.5}
                          sx={{ flexWrap: "wrap", gap: 0.5 }}
                        >
                          {optionalVulnTypes.map((type) => {
                            const on = npc.affinities?.[type] === "vu";
                            return (
                              <DamageTypeChip
                                key={type}
                                type={type}
                                t={t}
                                color={on ? "primary" : "default"}
                                variant={on ? "filled" : "outlined"}
                                onClick={() => toggleOptionalVuln(type)}
                              />
                            );
                          })}
                        </Stack>
                      </Box>
                    </CardContent>
                  </Card>
                )}

                <Box
                  sx={{
                    opacity: optionalVulnSatisfied ? 1 : 0.5,
                    pointerEvents: optionalVulnSatisfied ? "auto" : "none",
                  }}
                >
                  <Stack spacing={1}>
                    {speciesOptionRows.map(
                      ({ grant, index, slotId, qaSpecials, choiceCount }) => (
                        <SpeciesOptionCard
                          key={`species-opt-${index}`}
                          grant={grant}
                          applied={choiceCount > 0}
                          npc={npc}
                          t={t}
                          onToggleAffinity={toggleAffinity}
                          onToggleReplaceAffinity={toggleReplaceAffinity}
                          onToggleStatusImmunity={toggleStatusImmunity}
                          onToggleSpell={toggleSpell}
                          onToggleHpBonus={toggleHpBonus}
                          onOpenCompendium={openCompendium}
                          onAddFlying={addFlying}
                          onAddThorns={addThorns}
                          onToggleSelection={toggleSelection}
                          selected={!!npc.qaSelections?.[slotId]}
                          slotId={slotId}
                          qaSpecials={qaSpecials}
                          statusImmunityOpts={{
                            max: speciesStep.optionsRequireVuln
                              ? optionalVulnCount * 2
                              : undefined,
                            exclude: fixedStatusImmunities,
                          }}
                          onRemoveReference={requestRemoveReference}
                          onScrollTo={scrollToSection}
                        />
                      ),
                    )}
                  </Stack>
                </Box>
              </StepContent>
            </Step>
          )}
        </Stepper>
      )}

      <CompendiumViewerModal
        open={compendiumOpen}
        onClose={() => setCompendiumOpen(false)}
        context="npc"
        initialType={compendiumType}
        initialSpecialSubtypes={compendiumSubtype ? [compendiumSubtype] : []}
        initialCompendium="personal"
        allowMultiSelect
        onAddItem={(item) => {
          if (compendiumType === "spells") {
            setNpc((prev) => {
              if (addedForSlotRef.current >= activeSlotMaxAdd) return prev;
              addedForSlotRef.current += 1;
              const spell = activeSlot
                ? { ...item, _qaAdded: true, _qaSlot: activeSlot }
                : { ...item, _qaAdded: true };
              return { ...prev, spells: [...(prev.spells || []), spell] };
            });
            return;
          }
          const list = compendiumType === "actions" ? "actions" : "special";
          setNpc((prev) => {
            if (addedForSlotRef.current >= activeSlotMaxAdd) return prev;
            addedForSlotRef.current += 1;
            return {
              ...prev,
              [list]: [
                ...(prev[list] || []),
                {
                  name: item.name,
                  effect: item.effect || "",
                  spCost: item.spCost ?? 1,
                  fuid: item.fuid,
                  subtype: item.subtype,
                  _qaAdded: true,
                  _qaSlot: activeSlot,
                },
              ],
            };
          });
        }}
      />

      <DeleteConfirmationDialog
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete?.onConfirm?.()}
        title={pendingDelete?.title ?? ""}
        message={pendingDelete?.message ?? ""}
        itemPreview={pendingDelete?.itemPreview}
        enableCtrlBypass={false}
      />
    </Card>
  );
}

// Read-only "STAT CHANGES AT HIGHER LEVELS" chart; the NPC's current-level row is
// highlighted.
function StatChangesTable({ rows, currentLevel, t }) {
  const fmtBonus = (n) => (n > 0 ? `+${n}` : "-");
  const fmtDamage = (n) =>
    n > 0 ? `${n} ${t("role_stat_extra_damage")}` : "-";

  const columns = [
    { label: t("Level:") },
    { label: t("role_stat_attribute_changes") },
    { label: t("HP") },
    { label: t("MP") },
    { label: t("role_stat_accuracy_magic") },
    { label: t("role_stat_attacks_spells") },
  ];
  const colWidth = `${100 / columns.length}%`;
  const cellSx = {
    width: colWidth,
    textAlign: "center",
    verticalAlign: "middle",
    px: 1,
  };

  return (
    <TableContainer sx={{ overflowX: "auto" }}>
      <Table
        size="small"
        sx={{ tableLayout: "fixed", minWidth: 560, "& td, & th": cellSx }}
      >
        <TableHead>
          <TableRow>
            {columns.map((col) => (
              <TableCell key={col.label}>{col.label}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => {
            const active = row.level === currentLevel;
            return (
              <TableRow
                key={row.level}
                selected={active}
                sx={active ? { "& td": { fontWeight: "bold" } } : undefined}
              >
                <TableCell>{row.level}</TableCell>
                <TableCell>{row.attributeChange || "-"}</TableCell>
                <TableCell>{row.hp}</TableCell>
                <TableCell>{row.mp}</TableCell>
                <TableCell>{fmtBonus(row.accuracyBonus)}</TableCell>
                <TableCell>{fmtDamage(row.damageBonus)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// A single unlocked grant slot rendered as a table row: label cell on the left,
// kind-specific filler cell on the right. "Done" is derived from NPC fields.
function GrantRow({
  grant,
  locked,
  npc,
  t,
  onToggleAffinity,
  onToggleStatusImmunity,
  onToggleFeature,
  onToggleDefBonus,
  onToggleRuleGrant,
  onOpenCompendium,
  slotId,
  qaSpecials,
  onRemoveReference,
  onScrollTo,
}) {
  const prefix = grant.level ? `L${grant.level} - ` : "";
  const label = `${prefix}${t(`role_grant_${grant.kind}`)}${
    grant.count > 1 ? ` (${grant.count})` : ""
  }`;
  const noteKey =
    grant.kind === "attackMod"
      ? grant.text
      : grant.note
        ? NOTE_KEYS[grant.note]
        : null;

  return (
    <TableRow
      sx={{
        opacity: locked ? 0.45 : 1,
        pointerEvents: locked ? "none" : "auto",
      }}
    >
      <TableCell sx={{ verticalAlign: "middle" }}>
        <Typography variant="body2">
          {label}
          {noteKey && (
            <Typography
              component="span"
              variant="caption"
              color="text.secondary"
            >
              {" - "}
              {t(noteKey)}
            </Typography>
          )}
        </Typography>
      </TableCell>
      <TableCell align="right" sx={{ verticalAlign: "middle" }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            flexWrap: "wrap",
            gap: 0.5,
          }}
        >
          <GrantFiller
            grant={grant}
            npc={npc}
            t={t}
            onToggleAffinity={onToggleAffinity}
            onToggleStatusImmunity={onToggleStatusImmunity}
            onToggleFeature={onToggleFeature}
            onToggleDefBonus={onToggleDefBonus}
            onToggleRuleGrant={onToggleRuleGrant}
            onOpenCompendium={onOpenCompendium}
            slotId={slotId}
            qaSpecials={qaSpecials}
            onRemoveReference={onRemoveReference}
            onScrollTo={onScrollTo}
          />
        </Box>
      </TableCell>
    </TableRow>
  );
}

function GrantFiller({
  grant,
  npc,
  t,
  onToggleAffinity,
  onToggleStatusImmunity,
  onToggleFeature,
  onToggleDefBonus,
  onToggleRuleGrant,
  onOpenCompendium,
  slotId,
  qaSpecials,
  onRemoveReference,
  onScrollTo,
  subtypeOverride,
}) {
  switch (grant.kind) {
    case "roleSkill":
    case "bossSkill":
      return (
        <Stack
          direction="row"
          spacing={0.5}
          sx={{
            flexWrap: "wrap",
            alignItems: "center",
            gap: 0.5,
            justifyContent: "flex-end",
          }}
        >
          {(qaSpecials ?? []).map((ref) => (
            <QaReferenceChip
              key={ref.id ?? ref.index}
              reference={ref}
              t={t}
              onClick={() => onScrollTo(ref.list)}
              onDelete={() => onRemoveReference(ref)}
            />
          ))}
          {(qaSpecials ?? []).length < (grant.count ?? 1) && (
            <AddSkillButton
              t={t}
              label={
                grant.kind === "bossSkill"
                  ? t("role_grant_add_boss_skill")
                  : undefined
              }
              onPick={(type) =>
                onOpenCompendium(
                  type,
                  slotId,
                  subtypeOverride ?? grant.kind,
                  (grant.count ?? 1) - (qaSpecials ?? []).length,
                )
              }
            />
          )}
        </Stack>
      );

    case "resistance":
    case "immunity": {
      const value = grant.kind === "resistance" ? "rs" : "im";
      // "other than physical" grants don't count physical, so don't offer it.
      const types =
        grant.note === "other than physical"
          ? DAMAGE_TYPES.filter((type) => type !== "physical")
          : DAMAGE_TYPES;
      return (
        <Stack
          direction="row"
          spacing={0.5}
          sx={{ flexWrap: "wrap", gap: 0.5, justifyContent: "flex-end" }}
        >
          {types.map((type) => {
            const on = npc.affinities?.[type] === value;
            return (
              <DamageTypeChip
                key={type}
                type={type}
                t={t}
                color={on ? "primary" : "default"}
                variant={on ? "filled" : "outlined"}
                onClick={() => onToggleAffinity(type, value)}
              />
            );
          })}
        </Stack>
      );
    }

    case "statusImmunity": {
      const options = grant.options ?? ["poisoned", "shaken", "weak"];
      return (
        <Stack
          direction="row"
          spacing={0.5}
          sx={{ flexWrap: "wrap", gap: 0.5 }}
        >
          {options.map((status) => (
            <Chip
              key={status}
              size="small"
              label={t(capitalize(status))}
              color={npc.immunities?.[status] ? "primary" : "default"}
              variant={npc.immunities?.[status] ? "filled" : "outlined"}
              onClick={() => onToggleStatusImmunity(status)}
            />
          ))}
        </Stack>
      );
    }

    case "accuracyBonus":
      return (
        <ApplyButton
          done={!!(npc.features?.precision?.enabled ?? npc.extra?.precision)}
          t={t}
          onClick={() => onToggleFeature("precision")}
        />
      );

    case "magicBonus":
      return (
        <ApplyButton
          done={!!npc.features?.magic?.enabled}
          t={t}
          onClick={() => onToggleFeature("magic")}
        />
      );

    case "accuracyOrMagic": {
      const precisionOn = !!(
        npc.features?.precision?.enabled ?? npc.extra?.precision
      );
      const magicOn = !!npc.features?.magic?.enabled;
      // Exclusive choice: picking one feature clears the other automatically.
      return (
        <Stack direction="row" spacing={0.5}>
          <Button
            size="small"
            variant={precisionOn ? "contained" : "outlined"}
            color={precisionOn ? "success" : "primary"}
            startIcon={precisionOn ? <Check /> : undefined}
            onClick={() => {
              onToggleFeature("precision");
              if (!precisionOn && magicOn) onToggleFeature("magic");
            }}
          >
            {t("role_grant_accuracy")}
          </Button>
          <Button
            size="small"
            variant={magicOn ? "contained" : "outlined"}
            color={magicOn ? "success" : "primary"}
            startIcon={magicOn ? <Check /> : undefined}
            onClick={() => {
              onToggleFeature("magic");
              if (!magicOn && precisionOn) onToggleFeature("precision");
            }}
          >
            {t("role_grant_magic")}
          </Button>
        </Stack>
      );
    }

    case "defBonus": {
      const done =
        getNpcDefense(npc, "def").bonus >= grant.def &&
        getNpcDefense(npc, "mdef").bonus >= grant.mdef;
      return (
        <ApplyButton
          done={done}
          t={t}
          label={`+${grant.def} DEF / +${grant.mdef} MDEF`}
          onClick={() => onToggleDefBonus(grant.def, grant.mdef, done)}
        />
      );
    }

    case "attackMod": {
      const done = isGrantApplied(grant, npc);
      const needsAttack =
        grant.effect === "normalMdef" && !findBasicNormalAttack(npc);
      return (
        <ApplyButton
          done={done}
          t={t}
          disabled={needsAttack}
          disabledHint={t("role_grant_attackmod_needs_normal")}
          onClick={() => onToggleRuleGrant(grant, done)}
        />
      );
    }

    case "hp":
      return (
        <Typography variant="caption" color="text.secondary">
          {t("role_grant_hp_auto")}
        </Typography>
      );

    default:
      return null;
  }
}

function ApplyButton({ done, t, onClick, label, disabled, disabledHint }) {
  return (
    <Tooltip
      title={disabled ? disabledHint : done ? t("role_grant_undo_hint") : ""}
    >
      <span>
        <Button
          size="small"
          variant={done ? "contained" : "outlined"}
          color={done ? "success" : "primary"}
          startIcon={done ? <Check /> : undefined}
          disabled={disabled}
          onClick={onClick}
        >
          {done ? t("role_grant_applied") : (label ?? t("role_grant_apply"))}
        </Button>
      </span>
    </Tooltip>
  );
}

function CustomizationRows({
  t,
  customization,
  pick,
  allowed,
  handlers,
  roleSkillRefs,
  onRemoveReference,
  onScrollTo,
}) {
  const { alternative, options } = customization;
  const otherPick = (kind) => !!pick && pick.kind !== kind;
  const altLabel =
    alternative.kind === "hp"
      ? t("role_customization_alt_hp", [alternative.amount])
      : alternative.kind === "immunity"
        ? t("role_customization_alt_immunity")
        : t("role_customization_alt_role_skill");

  const renderAlternative = () => {
    if (alternative.kind === "hp") {
      const selected = pick?.kind === "hp";
      return (
        <SelectButton
          selected={selected}
          t={t}
          onClick={() =>
            selected ? handlers.clear() : handlers.pickHp(alternative.amount)
          }
        />
      );
    }
    if (alternative.kind === "immunity") {
      return (
        <Stack
          direction="row"
          sx={{ flexWrap: "wrap", gap: 0.5, justifyContent: "flex-end" }}
        >
          {DAMAGE_TYPES.map((type) => {
            const selected = pick?.kind === "immunity" && pick.type === type;
            return (
              <DamageTypeChip
                key={type}
                type={type}
                t={t}
                color={selected ? "primary" : "default"}
                variant={selected ? "filled" : "outlined"}
                onClick={() =>
                  selected ? handlers.clear() : handlers.pickImmunity(type)
                }
              />
            );
          })}
        </Stack>
      );
    }
    return (
      <Stack
        direction="row"
        sx={{
          flexWrap: "wrap",
          alignItems: "center",
          gap: 0.5,
          justifyContent: "flex-end",
        }}
      >
        {roleSkillRefs.map((ref) => (
          <QaReferenceChip
            key={ref.id ?? ref.index}
            reference={ref}
            t={t}
            onClick={() => onScrollTo(ref.list)}
            onDelete={() => onRemoveReference(ref)}
          />
        ))}
        {roleSkillRefs.length === 0 && !otherPick("roleSkill") && (
          <AddSkillButton t={t} onPick={handlers.addRoleSkill} />
        )}
      </Stack>
    );
  };

  return (
    <>
      <TableRow>
        <TableCell colSpan={2} sx={{ borderBottom: "none", pt: 2 }}>
          <Typography
            variant="overline"
            color="text.secondary"
            sx={{ display: "block", lineHeight: 1.6 }}
          >
            {t("role_customization")}
          </Typography>
          <Typography
            variant="caption"
            color={allowed ? "text.secondary" : "warning.main"}
            sx={{ display: "block" }}
          >
            {allowed
              ? t("role_customization_hint")
              : t("role_customization_champion")}
          </Typography>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell sx={{ verticalAlign: "middle" }}>
          <Typography variant="body2">{altLabel}</Typography>
        </TableCell>
        <TableCell align="right" sx={{ verticalAlign: "middle" }}>
          {renderAlternative()}
        </TableCell>
      </TableRow>
      {options.map((option) => {
        const selected = pick?.kind === "option" && pick.key === option.key;
        return (
          <TableRow key={option.key}>
            <TableCell sx={{ verticalAlign: "middle" }}>
              <Typography variant="body2">
                {scaffoldName(option)}
                <ScaffoldReference scaffold={option} />
              </Typography>
            </TableCell>
            <TableCell align="right" sx={{ verticalAlign: "middle" }}>
              <SelectButton
                selected={selected}
                t={t}
                onClick={() =>
                  selected ? handlers.clear() : handlers.pickOption(option)
                }
              />
            </TableCell>
          </TableRow>
        );
      })}
    </>
  );
}

function ScaffoldReference({ scaffold }) {
  const reference = scaffold ? scaffoldReference(scaffold) : "";
  if (!reference) return null;
  return (
    <Typography component="span" variant="caption" color="text.secondary">
      {" - "}
      {reference}
    </Typography>
  );
}

function SelectButton({ selected, t, onClick }) {
  return (
    <Button
      size="small"
      variant={selected ? "contained" : "outlined"}
      color={selected ? "success" : "primary"}
      startIcon={selected ? <Check /> : undefined}
      onClick={onClick}
    >
      {selected ? t("role_species_selected") : t("role_species_select")}
    </Button>
  );
}

// Dropdown calls `onPick` with the viewer type to open: "special" or "actions".
const ATTR_SHORT = {
  dexterity: "DEX",
  insight: "INS",
  might: "MIG",
  willpower: "WLP",
};

function basicAttackSummary(template, attack, t) {
  if (attack) {
    const rangeLabel = t(attack.range === "ranged" ? "Ranged" : "Melee");
    const a1 = ATTR_SHORT[attack.accuracy?.attr1 ?? template.attr1];
    const a2 = ATTR_SHORT[attack.accuracy?.attr2 ?? template.attr2];
    const dmgType = t(capitalize(attack.damage?.type ?? "physical"));
    return `${rangeLabel} · ${a1} + ${a2} · HR + ${template.damage} · ${dmgType}`;
  }
  const pairs = (template.accuracyOptions ?? [[template.attr1, template.attr2]])
    .map(([a1, a2]) => `${ATTR_SHORT[a1]} + ${ATTR_SHORT[a2]}`)
    .join(" / ");
  return `${pairs} · HR + ${template.damage}`;
}

const PICKER_SELECT_SX = {
  "& .MuiSelect-select": {
    minHeight: "unset !important",
    py: 0.75,
    display: "flex",
    alignItems: "center",
    gap: 0.75,
  },
};

const pickerItemSx = { display: "flex", alignItems: "center", gap: 1 };

const capitalize = (value) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1) : value;

function DamageTypeChip({ type, t, suffix, ...chipProps }) {
  const name = t(capitalize(type));
  return (
    <Chip
      size="small"
      icon={
        <Box component="span" sx={{ display: "flex", pl: 0.5 }}>
          <TypeIcon type={type} disabled={false} size="1.1em" />
        </Box>
      }
      label={suffix ? `${name} (${suffix})` : name}
      {...chipProps}
    />
  );
}

function RangeIcon({ range }) {
  return range === "ranged" ? <DistanceIcon /> : <MeleeIcon />;
}

function DamageTypeLabel({ type, t }) {
  return (
    <>
      <TypeIcon type={type} disabled={false} />
      <span>{t(capitalize(type))}</span>
    </>
  );
}

function BasicAttackPickers({
  template,
  attack,
  matchedEffect,
  slot,
  onChange,
  t,
}) {
  const ranges = template.ranges ?? ["melee"];
  const accuracyOptions = template.accuracyOptions ?? [
    [template.attr1, template.attr2],
  ];
  const effectOptions = template.effectOptions ?? [];
  const currentRange = attack.range ?? ranges[0];
  const currentAccuracy = `${attack.accuracy?.attr1 ?? template.attr1}+${attack.accuracy?.attr2 ?? template.attr2}`;
  const hasCustomAccuracy = !accuracyOptions.some(
    ([a1, a2]) => `${a1}+${a2}` === currentAccuracy,
  );
  const currentDamageType = attack.damage?.type ?? "physical";
  const damageTypes = DAMAGE_TYPES.includes(currentDamageType)
    ? DAMAGE_TYPES
    : [currentDamageType, ...DAMAGE_TYPES];
  const accuracyLabel = (a1, a2) =>
    `${ATTR_SHORT[a1] ?? a1} + ${ATTR_SHORT[a2] ?? a2}`;
  const rangeOptions = ranges.includes(currentRange)
    ? ranges
    : [currentRange, ...ranges];

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          md: "112px 120px 150px minmax(200px, 1fr)",
        },
        gap: 0.75,
      }}
    >
      <FormControl size="small" fullWidth>
        <Select
          aria-label={t("role_basic_range")}
          value={currentRange}
          disabled={ranges.length < 2}
          sx={PICKER_SELECT_SX}
          renderValue={(value) => (
            <>
              <RangeIcon range={value} />
              <span>{t(value === "ranged" ? "Ranged" : "Melee")}</span>
            </>
          )}
          onChange={(e) => onChange(slot, { range: e.target.value })}
        >
          {rangeOptions.map((r) => (
            <MenuItem key={r} value={r} sx={pickerItemSx}>
              <RangeIcon range={r} />
              {t(r === "ranged" ? "Ranged" : "Melee")}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl size="small" fullWidth>
        <Select
          aria-label={t("role_basic_accuracy")}
          value={currentAccuracy}
          disabled={accuracyOptions.length < 2 && !hasCustomAccuracy}
          sx={PICKER_SELECT_SX}
          onChange={(e) =>
            onChange(slot, { accuracy: e.target.value.split("+") })
          }
        >
          {hasCustomAccuracy && (
            <MenuItem value={currentAccuracy}>
              {accuracyLabel(attack.accuracy?.attr1, attack.accuracy?.attr2)}
            </MenuItem>
          )}
          {accuracyOptions.map(([a1, a2]) => (
            <MenuItem key={`${a1}+${a2}`} value={`${a1}+${a2}`}>
              {accuracyLabel(a1, a2)}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl size="small" fullWidth>
        <Select
          aria-label={t("role_basic_damage_type")}
          value={currentDamageType}
          sx={PICKER_SELECT_SX}
          renderValue={(value) => <DamageTypeLabel type={value} t={t} />}
          onChange={(e) => onChange(slot, { damageType: e.target.value })}
        >
          {damageTypes.map((type) => (
            <MenuItem key={type} value={type} sx={pickerItemSx}>
              <DamageTypeLabel type={type} t={t} />
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {effectOptions.length > 0 && (
        <FormControl size="small" fullWidth>
          <Select
            aria-label={t("role_basic_effect")}
            displayEmpty
            value={matchedEffect?.key ?? ""}
            sx={PICKER_SELECT_SX}
            renderValue={(selected) => {
              if (!selected) {
                return attack.effect &&
                  attack.effect !== basicAttackDefaultEffect(template, t)
                  ? attack.effect
                  : t("role_basic_choose_effect");
              }
              const opt = effectOptions.find((o) => o.key === selected);
              return opt ? formatBasicAttackEffect(opt, t) : selected;
            }}
            onChange={(e) => {
              const opt = effectOptions.find((o) => o.key === e.target.value);
              if (opt) {
                onChange(slot, { effect: formatBasicAttackEffect(opt, t) });
              }
            }}
          >
            {effectOptions.map((opt) => {
              const text = formatBasicAttackEffect(opt, t);
              return (
                <MenuItem key={opt.key} value={opt.key}>
                  {opt.extraVuln
                    ? `${text} (${t("role_basic_extra_vuln_tag")})`
                    : text}
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>
      )}
    </Box>
  );
}

function AddSkillButton({ t, onPick, label }) {
  const [anchor, setAnchor] = React.useState(null);
  const pick = (type) => {
    setAnchor(null);
    onPick(type);
  };
  return (
    <>
      <Button
        size="small"
        variant="outlined"
        endIcon={<ArrowDropDown />}
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        {label ?? t("role_grant_add_skill")}
      </Button>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        <MenuItem onClick={() => pick("special")}>
          {t("role_grant_add_special_rule")}
        </MenuItem>
        <MenuItem onClick={() => pick("actions")}>
          {t("role_grant_add_other_action")}
        </MenuItem>
      </Menu>
    </>
  );
}

function QaReferenceChip({ reference, t, onClick, onDelete }) {
  const name = reference.name || t("role_grant_roleSkill");
  return (
    <Tooltip title={t("role_qa_ref_jump", [name])}>
      <Chip
        size="small"
        color="primary"
        variant="filled"
        label={name}
        onClick={onClick}
        onDelete={onDelete}
        deleteIcon={<Delete fontSize="small" />}
        sx={{ maxWidth: 180 }}
      />
    </Tooltip>
  );
}

function speciesGrantLabel(grant, t, countOverride) {
  const base = t(`role_species_${grant.kind}`);
  const effectiveCount = countOverride ?? grant.count;
  const count = effectiveCount > 1 ? ` (${effectiveCount})` : "";
  const mpBonus = grant.mpBonus ? ` (+${grant.mpBonus} ${t("MP")})` : "";
  const maxPicks =
    grant.maxPicks > 1 ? ` (${t("role_species_up_to", [grant.maxPicks])})` : "";
  const noteKey = grant.note ? SPECIES_NOTE_KEYS[grant.note] : null;
  return { base: `${base}${count}${mpBonus}${maxPicks}`, noteKey };
}

const SPECIES_NOTE_KEYS = {
  "other than physical": "role_grant_note_not_physical",
  "another type": "role_species_note_another_type",
  thorns: "role_species_note_thorns",
  flying: "role_species_note_flying",
  opposed_instinct: "role_species_note_opposed_instinct",
  opposed_design: "role_species_note_opposed_design",
  opposed_background: "role_species_note_opposed_background",
};

// `applied` tints the card with a left accent.
function SpeciesOptionCard({ applied, ...rowProps }) {
  return (
    <Card
      variant="outlined"
      sx={{
        borderLeft: 3,
        borderLeftColor: applied ? "success.main" : "transparent",
        bgcolor: applied ? "action.hover" : "transparent",
        transition: "border-color 120ms, background-color 120ms",
      }}
    >
      <CardContent sx={{ py: 1, px: 1.5, "&:last-child": { pb: 1 } }}>
        <SpeciesGrantRow {...rowProps} />
      </CardContent>
    </Card>
  );
}

// `fixed` marks an always-applied grant (a chip, not a choice).
function SpeciesGrantRow({
  grant,
  fixed,
  npc,
  t,
  onToggleAffinity,
  onToggleReplaceAffinity,
  onToggleStatusImmunity,
  onToggleSpell,
  onToggleHpBonus,
  onOpenCompendium,
  onAddFlying,
  onAddThorns,
  onToggleSelection,
  selected,
  slotId,
  qaSpecials,
  onRemoveReference,
  onScrollTo,
  statusImmunityOpts,
  upgradedAffinityTypes,
}) {
  const countOverride =
    grant.kind === "statusImmunity" ? statusImmunityOpts?.max : undefined;
  const { base, noteKey } = speciesGrantLabel(grant, t, countOverride);

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 1,
        justifyContent: "space-between",
      }}
    >
      <Typography variant="body2" sx={{ flex: "1 1 200px" }}>
        {fixed && (
          <Chip
            size="small"
            label={t("role_species_fixed")}
            sx={{ mr: 0.5, height: 18 }}
          />
        )}
        {base}
        {noteKey && (
          <Typography component="span" variant="caption" color="text.secondary">
            {" - "}
            {t(noteKey)}
          </Typography>
        )}
        <ScaffoldReference scaffold={QA_SPECIES_SCAFFOLDS[grant.note]} />
      </Typography>
      <Box sx={{ flex: "0 0 auto" }}>
        <SpeciesGrantFiller
          grant={grant}
          npc={npc}
          t={t}
          onToggleAffinity={onToggleAffinity}
          onToggleReplaceAffinity={onToggleReplaceAffinity}
          onToggleStatusImmunity={onToggleStatusImmunity}
          onToggleSpell={onToggleSpell}
          onToggleHpBonus={onToggleHpBonus}
          onOpenCompendium={onOpenCompendium}
          onAddFlying={onAddFlying}
          onAddThorns={onAddThorns}
          onToggleSelection={onToggleSelection}
          selected={selected}
          slotId={slotId}
          qaSpecials={qaSpecials}
          statusImmunityOpts={statusImmunityOpts}
          onRemoveReference={onRemoveReference}
          onScrollTo={onScrollTo}
          upgradedAffinityTypes={upgradedAffinityTypes}
        />
      </Box>
    </Box>
  );
}

function SpeciesGrantFiller({
  grant,
  npc,
  t,
  slotId,
  qaSpecials,
  onRemoveReference,
  onScrollTo,
  onToggleAffinity,
  onToggleReplaceAffinity,
  onToggleStatusImmunity,
  onToggleSpell,
  onToggleHpBonus,
  onOpenCompendium,
  onAddFlying,
  onAddThorns,
  onToggleSelection,
  selected,
  statusImmunityOpts,
  upgradedAffinityTypes,
}) {
  switch (grant.kind) {
    case "affinity": {
      // Fixed type -> one chip; else the options (or all types), minus physical when restricted.
      const all =
        grant.note === "other than physical"
          ? DAMAGE_TYPES.filter((type) => type !== "physical")
          : DAMAGE_TYPES;
      const types = grant.type ? [grant.type] : (grant.options ?? all);
      return (
        <Stack
          direction="row"
          spacing={0.5}
          sx={{ flexWrap: "wrap", gap: 0.5, justifyContent: "flex-end" }}
        >
          {types.map((type) => {
            const upgraded = upgradedAffinityTypes?.has(type);
            const on = npc.affinities?.[type] === grant.value || upgraded;
            return (
              <DamageTypeChip
                key={type}
                type={type}
                t={t}
                suffix={upgraded ? t("Absorption") : null}
                color={on ? "primary" : "default"}
                variant={on ? "filled" : "outlined"}
                disabled={upgraded}
                onClick={() => onToggleAffinity(type, grant.value)}
              />
            );
          })}
        </Stack>
      );
    }

    case "statusImmunity": {
      const exclude = statusImmunityOpts?.exclude ?? [];
      const options = (grant.options ?? STATUS_EFFECTS).filter(
        (status) => !exclude.includes(status),
      );
      const max = statusImmunityOpts?.max ?? grant.count ?? 1;
      const pickedCount = options.filter(
        (status) => npc.immunities?.[status],
      ).length;
      return (
        <Stack
          direction="row"
          spacing={0.5}
          sx={{ flexWrap: "wrap", gap: 0.5 }}
        >
          {options.map((status) => {
            const on = !!npc.immunities?.[status];
            return (
              <Chip
                key={status}
                size="small"
                label={t(capitalize(status))}
                color={on ? "primary" : "default"}
                variant={on ? "filled" : "outlined"}
                disabled={!on && pickedCount >= max}
                onClick={() => onToggleStatusImmunity(status)}
              />
            );
          })}
        </Stack>
      );
    }

    case "hp": {
      const amount = grant.amount ?? 10;
      const done = !!findQaEffect(npc, QA_SPECIES_HP_ORIGIN);
      return (
        <ApplyButton
          done={done}
          t={t}
          label={`+${amount} HP`}
          onClick={() => onToggleHpBonus(amount, done)}
        />
      );
    }

    case "spell": {
      const options = resolveSpellOptions(grant.fuids);
      return (
        <Stack
          direction="row"
          spacing={0.5}
          sx={{ flexWrap: "wrap", gap: 0.5, justifyContent: "flex-end" }}
        >
          {options.map((opt) => {
            const on = npcHasSpell(npc, opt.fuid);
            return (
              <Chip
                key={opt.fuid}
                size="small"
                label={opt.name}
                color={on ? "primary" : "default"}
                variant={on ? "filled" : "outlined"}
                onClick={() => onToggleSpell(opt.fuid, grant.mpBonus)}
              />
            );
          })}
        </Stack>
      );
    }

    case "roleSkill":
      if (grant.note === "thorns") {
        return (
          <Stack
            direction="row"
            spacing={0.5}
            sx={{
              flexWrap: "wrap",
              alignItems: "center",
              gap: 0.5,
              justifyContent: "flex-end",
            }}
          >
            {(qaSpecials ?? []).map((ref) => (
              <QaReferenceChip
                key={ref.id ?? ref.index}
                reference={ref}
                t={t}
                onClick={() => onScrollTo(ref.list)}
                onDelete={() => onRemoveReference(ref)}
              />
            ))}
            {(qaSpecials ?? []).length < (grant.count ?? 1) && (
              <Button
                size="small"
                variant="outlined"
                onClick={() => onAddThorns(slotId)}
              >
                {t("role_grant_add_skill")}
              </Button>
            )}
          </Stack>
        );
      }
      return (
        <Stack
          direction="row"
          spacing={0.5}
          sx={{
            flexWrap: "wrap",
            alignItems: "center",
            gap: 0.5,
            justifyContent: "flex-end",
          }}
        >
          {(qaSpecials ?? []).map((ref) => (
            <QaReferenceChip
              key={ref.id ?? ref.index}
              reference={ref}
              t={t}
              onClick={() => onScrollTo(ref.list)}
              onDelete={() => onRemoveReference(ref)}
            />
          ))}
          {(qaSpecials ?? []).length < (grant.maxPicks ?? 1) && (
            <AddSkillButton
              t={t}
              onPick={(type) =>
                onOpenCompendium(
                  type,
                  slotId,
                  "roleSkill",
                  (grant.maxPicks ?? 1) - (qaSpecials ?? []).length,
                )
              }
            />
          )}
        </Stack>
      );

    case "reminder":
      // Flying slots a special rule; other reminders use the manual Select flag.
      if (grant.note === "flying") {
        return (
          <Stack
            direction="row"
            spacing={0.5}
            sx={{
              flexWrap: "wrap",
              alignItems: "center",
              gap: 0.5,
              justifyContent: "flex-end",
            }}
          >
            {(qaSpecials ?? []).map((ref) => (
              <QaReferenceChip
                key={ref.id ?? ref.index}
                reference={ref}
                t={t}
                onClick={() => onScrollTo(ref.list)}
                onDelete={() => onRemoveReference(ref)}
              />
            ))}
            <Button
              size="small"
              variant="outlined"
              onClick={() => onAddFlying(slotId)}
            >
              {t("role_grant_add_skill")}
            </Button>
          </Stack>
        );
      }
      return (
        <SelectButton
          selected={selected}
          t={t}
          onClick={() => onToggleSelection(slotId)}
        />
      );

    case "replaceAffinity": {
      const types = grant.type
        ? [grant.type]
        : DAMAGE_TYPES.filter((type) =>
            [grant.from, grant.to].includes(npc.affinities?.[type]),
          );
      return (
        <Stack
          direction="row"
          spacing={0.5}
          sx={{ flexWrap: "wrap", gap: 0.5, justifyContent: "flex-end" }}
        >
          {types.map((type) => {
            const on = npc.affinities?.[type] === grant.to;
            return (
              <DamageTypeChip
                key={type}
                type={type}
                t={t}
                color={on ? "primary" : "default"}
                variant={on ? "filled" : "outlined"}
                onClick={() => onToggleReplaceAffinity(type, grant)}
              />
            );
          })}
        </Stack>
      );
    }

    default:
      return null;
  }
}
