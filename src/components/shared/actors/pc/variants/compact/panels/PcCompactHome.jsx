import { useState } from "react";
import {
  Box,
  Button,
  ButtonBase,
  Dialog,
  DialogActions,
  DialogContent,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from "@mui/material";
import { Casino, Message, Star } from "@mui/icons-material";
import ItemRowCard from "/src/components/shared/common/ItemRowCard";
import CompactSectionHeader from "/src/components/shared/actors/pc/variants/compact/CompactSectionHeader";
import {
  SharedSkillCard,
  SharedHeroicCard,
} from "/src/components/shared/items/class/SharedClassCards";
import { SharedPlayerSpellCard } from "/src/components/shared/items/spells/SharedSpellCards";
import { rollPcSpell } from "/src/components/shared/actors/pc/spells/rollPcSpell";
import { sendDisplayMessage } from "/src/hooks/useRollToChat";
import { useTranslate } from "/src/translation/translate";

const ROW_LIMIT = 6;
const BOND_SENTIMENTS = [
  "admiration",
  "loyality",
  "affection",
  "inferiority",
  "mistrust",
  "hatred",
];
const TABS = { classes: 1, features: 2, notes: 4 };

function HomeRow({ name, meta, action, onOpen }) {
  return (
    <ItemRowCard
      compact
      minHeight={32}
      onCardClick={onOpen}
      label={
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography
            noWrap
            sx={{
              flex: 1,
              minWidth: 0,
              fontFamily: "Antonio",
              fontWeight: 800,
              fontSize: "0.9rem",
              textTransform: "uppercase",
              lineHeight: 1.3,
            }}
          >
            {name}
          </Typography>
          {meta && (
            <Typography
              sx={{
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                gap: "2px",
                lineHeight: 1,
                fontFamily: "Antonio",
                fontSize: "0.8rem",
                color: "text.secondary",
              }}
            >
              {meta}
            </Typography>
          )}
        </Box>
      }
      actions={action}
    />
  );
}

function RowAction({ title, Icon, onClick }) {
  return (
    <Tooltip title={title} arrow>
      <IconButton size="small" aria-label={title} onClick={onClick}>
        <Icon />
      </IconButton>
    </Tooltip>
  );
}

function HomeGroup({ label, rows, limit, onMore }) {
  if (rows.length === 0) return null;
  const visible = limit ? rows.slice(0, limit) : rows;
  const hidden = rows.length - visible.length;
  return (
    <Box sx={{ p: "5px", "& + &": { pt: 0 } }}>
      {label && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: "2px",
            pb: "3px",
            fontFamily: "Antonio",
            fontSize: "0.75rem",
            color: "text.secondary",
            lineHeight: 1.2,
          }}
        >
          <Box
            component="span"
            sx={{ textTransform: "uppercase", letterSpacing: "0.06em" }}
          >
            {label}
          </Box>
          {hidden > 0 && (
            <ButtonBase
              onClick={onMore}
              sx={{ font: "inherit", color: "inherit", px: "6px" }}
            >
              +{hidden} →
            </ButtonBase>
          )}
        </Box>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: "4px",
          "@container (min-width: 400px)": {
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          },
        }}
      >
        {visible}
      </Box>
    </Box>
  );
}

function HomeSection({ title, meta, children }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <Paper
      sx={{ mb: 1, overflow: "hidden", containerType: "inline-size" }}
      elevation={0}
      variant="outlined"
    >
      <CompactSectionHeader
        title={title}
        isCollapsed={collapsed}
        onToggle={() => setCollapsed((v) => !v)}
      >
        {meta && (
          <Typography
            sx={{
              color: "#fff",
              fontFamily: "Antonio",
              fontSize: "0.8rem",
              textTransform: "uppercase",
              opacity: 0.8,
            }}
          >
            {meta}
          </Typography>
        )}
      </CompactSectionHeader>
      {!collapsed && children}
    </Paper>
  );
}

export default function PcCompactHome({
  player,
  searchQuery = "",
  onNavigate,
}) {
  const { t } = useTranslate();
  const [preview, setPreview] = useState(null);
  const query = searchQuery.trim().toLowerCase();
  const matches = (name) => !query || name.toLowerCase().includes(query);
  const limit = query ? null : ROW_LIMIT;
  const speaker = player?.info?.name || player?.name || "";
  const classes = player?.classes ?? [];

  const chatAction = (type, name, description) => (
    <RowAction
      title={t("Send to Chat")}
      Icon={Message}
      onClick={() =>
        sendDisplayMessage(type, name, {
          speaker,
          description: description ? t(description) : undefined,
        })
      }
    />
  );

  const skillRowsFor = (cls, ci) => {
    const rows = (cls.skills ?? [])
      .map((skill, si) => ({ skill, si, name: t(skill.skillName || "") }))
      .filter(({ skill, name }) => skill.currentLvl > 0 && matches(name))
      .map(({ skill, si, name }) => (
        <HomeRow
          key={`skill-${ci}-${si}`}
          name={name}
          meta={`${skill.currentLvl}/${skill.maxLvl}`}
          onOpen={() =>
            setPreview({
              type: "skill",
              item: { ...skill, className: cls.name },
            })
          }
          action={chatAction("skill", name, skill.description)}
        />
      ));
    const heroicName = cls.heroic?.name ? t(cls.heroic.name) : "";
    if (heroicName && matches(heroicName)) {
      rows.push(
        <HomeRow
          key={`heroic-${ci}`}
          name={heroicName}
          meta={<Star sx={{ fontSize: "0.95rem" }} />}
          onOpen={() => setPreview({ type: "heroic", item: cls.heroic })}
          action={chatAction(
            "heroic skill",
            heroicName,
            cls.heroic.description,
          )}
        />,
      );
    }
    return rows;
  };

  const spellRowsFor = (cls, ci) =>
    (cls.spells ?? [])
      .map((spell, si) => ({ spell, si, name: t(spell.name || "") }))
      .filter(
        ({ spell, name }) =>
          (!spell.spellType || spell.spellType === "default") &&
          name &&
          matches(name),
      )
      .map(({ spell, si, name }) => (
        <HomeRow
          key={`spell-${ci}-${si}`}
          name={name}
          meta={spell.mp ? `${spell.mp} ${t("MP")}` : null}
          onOpen={() => setPreview({ type: "spell", item: spell })}
          action={
            spell.isOffensive ? (
              <RowAction
                title={t("Roll")}
                Icon={Casino}
                onClick={() => rollPcSpell(player, spell)}
              />
            ) : (
              chatAction("spell", name, spell.description)
            )
          }
        />
      ));

  const classSections = classes
    .map((cls, ci) => ({
      cls,
      ci,
      skills: skillRowsFor(cls, ci),
      spells: spellRowsFor(cls, ci),
    }))
    .filter(({ skills, spells }) => skills.length + spells.length > 0);

  const bondRows = (player?.info?.bonds ?? [])
    .map((bond, i) => ({ bond, i }))
    .filter(({ bond }) => bond.name && matches(bond.name))
    .map(({ bond, i }) => {
      const strength = BOND_SENTIMENTS.filter((s) => bond[s]).length;
      return (
        <HomeRow
          key={`bond-${i}`}
          name={bond.name}
          meta={
            strength > 0 ? (
              <>
                <Star sx={{ fontSize: "0.95rem" }} />
                {strength}
              </>
            ) : null
          }
          onOpen={() => onNavigate?.(TABS.notes)}
        />
      );
    });

  return (
    <>
      {classSections.map(({ cls, ci, skills, spells }) => (
        <HomeSection
          key={`class-${ci}`}
          title={t(cls.name || "")}
          meta={cls.lvl ? `${t("Lvl")} ${cls.lvl}` : null}
        >
          <HomeGroup
            label={t("Skills")}
            rows={skills}
            limit={limit}
            onMore={() => onNavigate?.(TABS.classes)}
          />
          <HomeGroup
            label={t("Spells")}
            rows={spells}
            limit={limit}
            onMore={() => onNavigate?.(TABS.features)}
          />
        </HomeSection>
      ))}
      {bondRows.length > 0 && (
        <HomeSection title={t("Bonds")}>
          <HomeGroup rows={bondRows} />
        </HomeSection>
      )}
      <Dialog
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogContent sx={{ p: 0 }}>
          {preview?.type === "skill" && <SharedSkillCard item={preview.item} />}
          {preview?.type === "heroic" && (
            <SharedHeroicCard item={preview.item} />
          )}
          {preview?.type === "spell" && (
            <SharedPlayerSpellCard item={preview.item} />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreview(null)} variant="contained">
            {t("Close")}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
