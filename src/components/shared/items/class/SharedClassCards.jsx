import React, { useState } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  Stack,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

import attributes from "/src/libs/attributes";
import { spellsByClass } from "/src/libs/classes";
import {
  getSpellTypeItemCount,
  INVOCATION_WELLSPRING_GROUPS,
  PILOT_MODULE_GROUPS,
  SPELL_TYPE_DESC_KEYS,
  SPELL_TYPE_ITEMS,
  TINKERER_SPELL_TYPES,
} from "./spellTypeAccordionData";
import {
  useCardSetup,
  headerBoxSx,
  nameRowSx,
  CARD_DEFAULTS,
} from "/src/components/shared/items/core-utils";
import { StyledMarkdown, md } from "/src/components/shared/items/markdown";
import {
  CardContentWrapper,
  RowsWithOptionalImage,
} from "/src/components/shared/items/core";

function SpellTypeItemRow({ entry, customTheme, t }) {
  const [open, setOpen] = useState(false);
  const hasDetails = entry.details?.length > 0;
  return (
    <Accordion
      disableGutters
      elevation={0}
      square
      expanded={open}
      onChange={(_, v) => hasDetails && setOpen(v)}
      sx={{
        borderTop: `1px solid ${customTheme.secondary}`,
        "&:before": { display: "none" },
      }}
    >
      <AccordionSummary
        expandIcon={hasDetails ? <ExpandMoreIcon /> : null}
        sx={{
          minHeight: 36,
          px: 2,
          cursor: hasDetails ? "pointer" : "default",
          "& .MuiAccordionSummary-content": {
            my: 0.5,
            alignItems: "center",
            gap: 1,
          },
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: "bold" }}>
          {t(entry.name)}
        </Typography>
        {entry.subtype && (
          <Chip
            label={t(entry.subtype)}
            size="small"
            sx={{
              fontSize: "0.6rem",
              height: 16,
              backgroundColor: `color-mix(in srgb, ${customTheme.primary} 13%, transparent)`,
              color: customTheme.primary,
              fontWeight: "bold",
            }}
          />
        )}
      </AccordionSummary>
      {hasDetails && (
        <AccordionDetails sx={{ p: 0 }}>
          {entry.details.map((d, i) => (
            <Box
              key={i}
              sx={{
                px: 2,
                py: 0.5,
                borderTop: `1px solid ${customTheme.secondary}`,
                display: "flex",
                gap: 1,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  fontWeight: "bold",
                  color: "text.primary",
                  minWidth: 72,
                  flexShrink: 0,
                  pt: "2px",
                  textTransform: "uppercase",
                  fontSize: "0.65rem",
                  letterSpacing: "0.3px",
                }}
              >
                {t(d.label)}
              </Typography>
              <Typography
                variant="body2"
                component="div"
                sx={{
                  color: "text.secondary",
                  lineHeight: 1.5,
                  flex: 1,
                  minWidth: 0,
                }}
              >
                {md(d.rawValue ? d.value : t(d.value))}
              </Typography>
            </Box>
          ))}
        </AccordionDetails>
      )}
    </Accordion>
  );
}

function SpellTypeGroupAccordion({ label, descKeys, items, customTheme, t }) {
  const [open, setOpen] = useState(false);

  return (
    <Accordion
      disableGutters
      elevation={0}
      square
      expanded={open}
      onChange={(_, v) => setOpen(v)}
      sx={{
        borderTop: `1px solid ${customTheme.secondary}`,
        "&:before": { display: "none" },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          minHeight: 36,
          px: 2,
          pl: 3,
          "& .MuiAccordionSummary-content": { my: 0.5 },
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: "bold" }}>
          {t(label)}
          {items.length > 0 && (
            <Typography
              component="span"
              variant="caption"
              sx={{ color: "text.secondary", ml: 1 }}
            >
              ({items.length})
            </Typography>
          )}
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ p: 0 }}>
        {descKeys.length > 0 && (
          <Box
            sx={{
              borderTop: `1px solid ${customTheme.secondary}`,
              px: 2,
              py: 1,
            }}
          >
            {descKeys.map((key) => (
              <Typography
                key={key}
                variant="body2"
                component="div"
                sx={{ color: "text.secondary", mb: 0.5 }}
              >
                {md(t(key))}
              </Typography>
            ))}
          </Box>
        )}
        {items.map((entry) => (
          <SpellTypeItemRow
            key={entry.name}
            entry={entry}
            customTheme={customTheme}
            t={t}
          />
        ))}
      </AccordionDetails>
    </Accordion>
  );
}

function ClassSpellRow({ spell, customTheme, t }) {
  const [open, setOpen] = useState(false);

  return (
    <Accordion
      disableGutters
      elevation={0}
      square
      expanded={open}
      onChange={(_, v) => setOpen(v)}
      sx={{
        borderTop: `1px solid ${customTheme.secondary}`,
        "&:before": { display: "none" },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          minHeight: 36,
          px: 2,
          "& .MuiAccordionSummary-content": {
            alignItems: "center",
            gap: 0.75,
            my: 0.5,
          },
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: "bold" }}>
          {t(spell.name)}
        </Typography>
        {spell.spellType !== "gamble" && (
          <Chip
            label={spell.isOffensive ? t("Offensive") : t("Support")}
            size="small"
            color={spell.isOffensive ? "error" : "success"}
            variant="outlined"
            sx={{ fontSize: "0.6rem", height: 16 }}
          />
        )}
        <Typography
          variant="caption"
          sx={{ color: "text.secondary", ml: "auto" }}
        >
          {spell.cost?.amount} MP
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ px: 2, py: 0.75 }}>
        <Box sx={{ display: "flex", gap: 1, mb: 0.25 }}>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {spell.targetDescription}
          </Typography>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            ·
          </Typography>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {spell.duration}
          </Typography>
          {spell.accuracy?.attr1 && spell.accuracy?.attr2 && (
            <>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                ·
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                {attributes[spell.accuracy.attr1]?.shortcaps} +{" "}
                {attributes[spell.accuracy.attr2]?.shortcaps}
              </Typography>
            </>
          )}
        </Box>
        {spell.spellType === "gamble" ? (
          <>
            <Typography
              variant="body2"
              component="div"
              sx={{ color: "text.secondary", mb: 0.5 }}
            >
              {md(t("GambleSpell_desc"))}
            </Typography>
            {spell.targets?.map((target, j) => (
              <Box key={j} sx={{ display: "flex", gap: 1, mb: 0.25 }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: "bold",
                    color: "text.secondary",
                    minWidth: 32,
                    flexShrink: 0,
                    pt: "1px",
                  }}
                >
                  {target.rangeFrom === target.rangeTo
                    ? target.rangeFrom
                    : `${target.rangeFrom}–${target.rangeTo}`}
                </Typography>
                <Typography
                  variant="body2"
                  component="div"
                  sx={{ color: "text.secondary" }}
                >
                  {md(target.effect)}
                </Typography>
              </Box>
            ))}
          </>
        ) : (
          <Typography
            variant="body2"
            component="div"
            sx={{ color: "text.secondary" }}
          >
            <StyledMarkdown allowedElements={["strong", "em"]} unwrapDisallowed>
              {t(spell.description)}
            </StyledMarkdown>
          </Typography>
        )}
      </AccordionDetails>
    </Accordion>
  );
}

function InvocationWellspringAccordion({ group, customTheme, t }) {
  const [open, setOpen] = useState(false);

  return (
    <Accordion
      disableGutters
      elevation={0}
      square
      expanded={open}
      onChange={(_, v) => setOpen(v)}
      sx={{
        borderTop: `1px solid ${customTheme.secondary}`,
        "&:before": { display: "none" },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          minHeight: 36,
          px: 2,
          pl: 3,
          "& .MuiAccordionSummary-content": { my: 0.5 },
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: "bold" }}>
          {group.label}
          <Typography
            component="span"
            variant="caption"
            sx={{ color: "text.secondary", ml: 1 }}
          >
            ({group.items.length})
          </Typography>
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ p: 0 }}>
        {group.items.map((entry) => (
          <SpellTypeItemRow
            key={entry.name}
            entry={entry}
            customTheme={customTheme}
            t={t}
          />
        ))}
      </AccordionDetails>
    </Accordion>
  );
}

function InvocationWellsprings({ customTheme, t }) {
  return (
    <>
      {INVOCATION_WELLSPRING_GROUPS.map((group) => (
        <InvocationWellspringAccordion
          key={group.key}
          group={group}
          customTheme={customTheme}
          t={t}
        />
      ))}
    </>
  );
}

function PilotModuleGroupAccordion({ group, customTheme, t }) {
  const [open, setOpen] = useState(false);

  return (
    <Accordion
      disableGutters
      elevation={0}
      square
      expanded={open}
      onChange={(_, v) => setOpen(v)}
      sx={{
        borderTop: `1px solid ${customTheme.secondary}`,
        "&:before": { display: "none" },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          minHeight: 36,
          px: 2,
          pl: 3,
          "& .MuiAccordionSummary-content": { my: 0.5 },
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: "bold" }}>
          {t(group.label)}
          <Typography
            component="span"
            variant="caption"
            sx={{ color: "text.secondary", ml: 1 }}
          >
            ({group.items.length})
          </Typography>
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ p: 0 }}>
        {group.items.map((entry) => (
          <SpellTypeItemRow
            key={entry.name}
            entry={entry}
            customTheme={customTheme}
            t={t}
          />
        ))}
      </AccordionDetails>
    </Accordion>
  );
}

function PilotModulesAccordion({ customTheme, t }) {
  const [open, setOpen] = useState(false);
  const count = PILOT_MODULE_GROUPS.reduce(
    (sum, group) => sum + group.items.length,
    0,
  );

  return (
    <Accordion
      disableGutters
      elevation={0}
      square
      expanded={open}
      onChange={(_, v) => setOpen(v)}
      sx={{
        borderTop: `1px solid ${customTheme.secondary}`,
        "&:before": { display: "none" },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          minHeight: 38,
          px: 2,
          backgroundColor: `color-mix(in srgb, ${customTheme.primary} 6%, transparent)`,
          "& .MuiAccordionSummary-content": { my: 0.5 },
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: "bold" }}>
          {t("pilot_modules")}
          <Typography
            component="span"
            variant="caption"
            sx={{ color: "text.secondary", ml: 1 }}
          >
            ({count})
          </Typography>
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ p: 0 }}>
        {PILOT_MODULE_GROUPS.map((group) => (
          <PilotModuleGroupAccordion
            key={group.key}
            group={group}
            customTheme={customTheme}
            t={t}
          />
        ))}
      </AccordionDetails>
    </Accordion>
  );
}

export const SharedClassCard = React.memo(function SharedClassCard({
  item,
  id = CARD_DEFAULTS.id,
  onHeaderClick = CARD_DEFAULTS.onHeaderClick,
  showHeader = CARD_DEFAULTS.showHeader,
  showCard = CARD_DEFAULTS.showCard,
  variant = CARD_DEFAULTS.variant,
  imageMode = CARD_DEFAULTS.imageMode,
  imageSize = CARD_DEFAULTS.imageSize,
  imageSlot = CARD_DEFAULTS.imageSlot,
  showImageToggle = CARD_DEFAULTS.showImageToggle,
  showImage = CARD_DEFAULTS.showImage,
  onShowImageChange = CARD_DEFAULTS.onShowImageChange,
  showImageTempInfo = CARD_DEFAULTS.showImageTempInfo,
  imageTempInfoTextKey = CARD_DEFAULTS.imageTempInfoTextKey,
  actionContent = CARD_DEFAULTS.actionContent,
  defaultImageVisible = CARD_DEFAULTS.defaultImageVisible,
}) {
  const {
    t,
    customTheme,
    scale,
    background,
    imageVisible,
    setImageVisible,
    imageTempInfoText,
  } = useCardSetup({
    variant,
    showImage,
    onShowImageChange,
    defaultImageVisible,
    imageTempInfoTextKey,
  });
  const [expandedSpells, setExpandedSpells] = useState(false);

  const benefits = item.benefits;
  const benefitLines = [];
  if (benefits) {
    if (benefits.hpplus > 0)
      benefitLines.push(
        t("Permanently increase your maximum Hit Points by") +
          ` ${benefits.hpplus}.`,
      );
    if (benefits.mpplus > 0)
      benefitLines.push(
        t("Permanently increase your maximum Mind Points by") +
          ` ${benefits.mpplus}.`,
      );
    if (benefits.ipplus > 0)
      benefitLines.push(
        t("Permanently increase your maximum Inventory Points by") +
          ` ${benefits.ipplus}.`,
      );
    if (benefits.martials?.armor)
      benefitLines.push(t("Gain the ability to equip martial armor."));
    if (benefits.martials?.melee)
      benefitLines.push(t("Gain the ability to equip martial melee weapons."));
    if (benefits.martials?.ranged)
      benefitLines.push(t("Gain the ability to equip martial ranged weapons."));
    if (benefits.martials?.shields)
      benefitLines.push(t("Gain the ability to equip martial shields."));
    if (benefits.rituals?.ritualism)
      benefitLines.push(
        t(
          "You may perform Rituals whose effects fall within the Ritualism discipline.",
        ),
      );
    if (benefits.custom?.length > 0) benefitLines.push(...benefits.custom);
  }

  const classSpells = spellsByClass[item.name] || [];
  const book = item.meta?.book;
  const hasCustomSpells =
    item.benefits?.spellClasses?.length > 0 && classSpells.length === 0;
  const hasSpells =
    item.benefits?.spellClasses?.length > 0 || classSpells.length > 0;

  return (
    <CardContentWrapper
      showCard={showCard}
      id={id}
      showImageToggle={showImageToggle}
      imageMode={imageMode}
      imageVisible={imageVisible}
      setImageVisible={setImageVisible}
      showImageTempInfo={showImageTempInfo}
      imageTempInfoText={imageTempInfoText}
      actionContent={actionContent}
    >
      <RowsWithOptionalImage
        header={
          showHeader && (
            <Box
              onClick={onHeaderClick}
              sx={headerBoxSx(customTheme, scale, onHeaderClick)}
            >
              <Typography>{item.name ? t(item.name) : t("Class")}</Typography>
              {book && (
                <Chip
                  label={t(book)}
                  size="small"
                  sx={{
                    textTransform: "capitalize",
                    backgroundColor: "rgba(255,255,255,0.2)",
                    color: "#ffffff",
                    fontWeight: "bold",
                    fontSize: "0.7rem",
                    flexShrink: 0,
                  }}
                />
              )}
            </Box>
          )
        }
        imageMode={imageMode}
        imageSize={imageSize}
        imageVisible={imageVisible}
        imageSlot={imageSlot}
        customTheme={customTheme}
      >
        {item.also?.trim() && (
          <Box
            sx={{
              background,
              px: 2,
              py: 1,
              borderBottom: `1px solid ${customTheme.secondary}`,
            }}
          >
            <Typography variant="body2">
              <Box
                component="span"
                sx={{
                  fontWeight: "bold",
                  textTransform: "uppercase",
                  fontSize: "0.75rem",
                  letterSpacing: "0.05em",
                }}
              >
                {t("Also")}:
              </Box>{" "}
              {item.also}
            </Typography>
          </Box>
        )}

        {item.description?.trim() && (
          <Box
            sx={{
              background,
              px: 2,
              py: 1,
              borderBottom: `1px solid ${customTheme.secondary}`,
            }}
          >
            <Typography
              variant="body2"
              component="div"
              sx={{ color: "text.secondary" }}
            >
              <StyledMarkdown
                allowedElements={["p", "strong", "em", "ul", "ol", "li", "br"]}
                unwrapDisallowed
              >
                {item.isHomebrew ? item.description : t(item.description)}
              </StyledMarkdown>
            </Typography>
          </Box>
        )}

        <Box
          sx={{
            background,
            px: 2,
            py: 1,
            borderBottom:
              hasSpells || item.skills?.length > 0
                ? `1px solid ${customTheme.secondary}`
                : undefined,
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontWeight: "bold",
              mb: benefitLines.length > 0 ? 0.5 : 0,
              textTransform: "uppercase",
              fontSize: "0.75rem",
              letterSpacing: "0.05em",
            }}
          >
            {t("Free Benefits")}
          </Typography>
          {benefitLines.length > 0 && (
            <Stack spacing={0.25}>
              {benefitLines.map((line, i) => (
                <Typography key={i} variant="body2">
                  •{" "}
                  <StyledMarkdown
                    allowedElements={["strong", "em"]}
                    unwrapDisallowed
                  >
                    {line}
                  </StyledMarkdown>
                </Typography>
              ))}
            </Stack>
          )}
        </Box>

        {hasSpells && (
          <Accordion
            disableGutters
            elevation={0}
            square
            expanded={expandedSpells}
            onChange={(_, v) => setExpandedSpells(v)}
            sx={{
              borderTop: `1px solid ${customTheme.secondary}`,
              borderRadius: "0 !important",
              "&:before": { display: "none" },
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{
                minHeight: 40,
                "& .MuiAccordionSummary-content": { my: 0.5 },
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                {t("Spells")}
                {(() => {
                  const count = hasCustomSpells
                    ? (item.benefits?.spellClasses ?? []).reduce(
                        (sum, sc) => sum + getSpellTypeItemCount(sc),
                        0,
                      )
                    : classSpells.length;
                  return count > 0 ? (
                    <Typography
                      component="span"
                      variant="caption"
                      sx={{ color: "text.secondary", ml: 1 }}
                    >
                      ({count})
                    </Typography>
                  ) : null;
                })()}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ p: 0 }}>
              {expandedSpells &&
                (hasCustomSpells
                  ? item.benefits.spellClasses.map((sc) => {
                      const descKeys = SPELL_TYPE_DESC_KEYS[sc] ?? [];
                      const items = SPELL_TYPE_ITEMS[sc] ?? [];
                      if (TINKERER_SPELL_TYPES.has(sc)) {
                        return (
                          <SpellTypeGroupAccordion
                            key={sc}
                            label={descKeys[0] ?? sc}
                            descKeys={descKeys.slice(1)}
                            items={items}
                            customTheme={customTheme}
                            t={t}
                          />
                        );
                      }
                      return (
                        <Box key={sc}>
                          {descKeys.length > 0 && (
                            <Box
                              sx={{
                                borderTop: `1px solid ${customTheme.secondary}`,
                                px: 2,
                                py: 1,
                              }}
                            >
                              {descKeys.map((key) => (
                                <Typography
                                  key={key}
                                  variant="body2"
                                  component="div"
                                  sx={{ color: "text.secondary", mb: 0.5 }}
                                >
                                  {md(t(key))}
                                </Typography>
                              ))}
                            </Box>
                          )}
                          {items.map((entry, i) => (
                            <SpellTypeItemRow
                              key={i}
                              entry={entry}
                              customTheme={customTheme}
                              t={t}
                            />
                          ))}
                          {sc === "invocation" && (
                            <InvocationWellsprings
                              customTheme={customTheme}
                              t={t}
                            />
                          )}
                          {sc === "pilot-vehicle" && (
                            <PilotModulesAccordion
                              customTheme={customTheme}
                              t={t}
                            />
                          )}
                          {items.length === 0 &&
                            descKeys.length === 0 &&
                            sc !== "pilot-vehicle" &&
                            !(item.name === "Tinkerer" && sc === "default") && (
                              <Box
                                sx={{
                                  borderTop: `1px solid ${customTheme.secondary}`,
                                  px: 2,
                                  py: 1,
                                }}
                              >
                                <Typography
                                  variant="caption"
                                  sx={{
                                    color: "text.secondary",
                                    fontStyle: "italic",
                                  }}
                                >
                                  {t("Defined per character")}
                                </Typography>
                              </Box>
                            )}
                        </Box>
                      );
                    })
                  : classSpells.map((spell) => (
                      <ClassSpellRow
                        key={spell.name}
                        spell={spell}
                        customTheme={customTheme}
                        t={t}
                      />
                    )))}
            </AccordionDetails>
          </Accordion>
        )}

        {item.skills?.map((skill, i) => (
          <Box key={i}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 1,
                px: 2,
                py: 0.5,
                background: customTheme.primary,
                color: "#ffffff",
                borderTop: `1px solid ${customTheme.secondary}`,
              }}
            >
              <Typography
                sx={{
                  color: "inherit",
                  fontFamily: "Antonio",
                  fontWeight: "bold",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  fontSize: scale.body,
                  lineHeight: 1.4,
                }}
              >
                {t(skill.skillName ?? skill.name)}
              </Typography>
              <Chip
                label={`Max ${skill.maxLvl}`}
                size="small"
                sx={{
                  fontSize: "0.65rem",
                  height: 18,
                  flexShrink: 0,
                  backgroundColor: "rgba(255,255,255,0.2)",
                  color: "#ffffff",
                  fontWeight: "bold",
                }}
              />
            </Box>
            <Box sx={{ px: 2, py: 0.75 }}>
              <Typography
                variant="body2"
                component="div"
                sx={{ color: "text.secondary" }}
              >
                <StyledMarkdown
                  allowedElements={["strong", "em"]}
                  unwrapDisallowed
                >
                  {t(skill.description)}
                </StyledMarkdown>
              </Typography>
            </Box>
          </Box>
        ))}
      </RowsWithOptionalImage>
    </CardContentWrapper>
  );
});

export const SharedSkillCard = React.memo(function SharedSkillCard({
  item,
  id = CARD_DEFAULTS.id,
  onHeaderClick = CARD_DEFAULTS.onHeaderClick,
  showHeader = CARD_DEFAULTS.showHeader,
  showCard = CARD_DEFAULTS.showCard,
  variant = CARD_DEFAULTS.variant,
  imageMode = CARD_DEFAULTS.imageMode,
  imageSize = CARD_DEFAULTS.imageSize,
  imageSlot = CARD_DEFAULTS.imageSlot,
  showImageToggle = CARD_DEFAULTS.showImageToggle,
  showImage = CARD_DEFAULTS.showImage,
  onShowImageChange = CARD_DEFAULTS.onShowImageChange,
  showImageTempInfo = CARD_DEFAULTS.showImageTempInfo,
  imageTempInfoTextKey = CARD_DEFAULTS.imageTempInfoTextKey,
  actionContent = CARD_DEFAULTS.actionContent,
  defaultImageVisible = CARD_DEFAULTS.defaultImageVisible,
}) {
  const {
    t,
    customTheme,
    scale,
    imageVisible,
    setImageVisible,
    imageTempInfoText,
  } = useCardSetup({
    variant,
    showImage,
    onShowImageChange,
    defaultImageVisible,
    imageTempInfoTextKey,
  });

  return (
    <CardContentWrapper
      showCard={showCard}
      id={id}
      showImageToggle={showImageToggle}
      imageMode={imageMode}
      imageVisible={imageVisible}
      setImageVisible={setImageVisible}
      showImageTempInfo={showImageTempInfo}
      imageTempInfoText={imageTempInfoText}
      actionContent={actionContent}
    >
      <RowsWithOptionalImage
        header={
          showHeader && (
            <Box
              onClick={onHeaderClick}
              sx={headerBoxSx(customTheme, scale, onHeaderClick)}
            >
              <Typography sx={{ fontSize: "1rem !important" }}>
                {t(item.className)}
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Chip
                  label={`SL ${item.currentLvl}`}
                  size="small"
                  sx={{
                    backgroundColor: "rgba(255,255,255,0.2)",
                    color: "#ffffff",
                    fontWeight: "bold",
                    fontSize: "0.7rem",
                  }}
                />
                {item.isHomebrew && (
                  <Chip
                    label="Homebrew"
                    size="small"
                    sx={{
                      backgroundColor: "rgba(255,165,0,0.3)",
                      color: "#ffffff",
                      fontWeight: "bold",
                      fontSize: "0.65rem",
                    }}
                  />
                )}
              </Box>
            </Box>
          )
        }
        imageMode={imageMode}
        imageSize={imageSize}
        imageVisible={imageVisible}
        imageSlot={imageSlot}
        customTheme={customTheme}
      >
        <Box sx={nameRowSx(customTheme)}>
          <Typography sx={{ fontWeight: "bold", fontSize: scale.body }}>
            {item.isHomebrew ? item.skillName : t(item.skillName)}
          </Typography>
        </Box>
        {item.description && (
          <Box sx={{ px: 2, py: 1, fontSize: "0.875rem" }}>
            <StyledMarkdown
              allowedElements={["p", "strong", "em", "ul", "ol", "li", "br"]}
              unwrapDisallowed
            >
              {item.isHomebrew ? item.description : t(item.description)}
            </StyledMarkdown>
          </Box>
        )}
      </RowsWithOptionalImage>
    </CardContentWrapper>
  );
});

export const SharedHeroicCard = React.memo(function SharedHeroicCard({
  item,
  id = CARD_DEFAULTS.id,
  onHeaderClick = CARD_DEFAULTS.onHeaderClick,
  showHeader = CARD_DEFAULTS.showHeader,
  showCard = CARD_DEFAULTS.showCard,
  variant = CARD_DEFAULTS.variant,
  imageMode = CARD_DEFAULTS.imageMode,
  imageSize = CARD_DEFAULTS.imageSize,
  imageSlot = CARD_DEFAULTS.imageSlot,
  showImageToggle = CARD_DEFAULTS.showImageToggle,
  showImage = CARD_DEFAULTS.showImage,
  onShowImageChange = CARD_DEFAULTS.onShowImageChange,
  showImageTempInfo = CARD_DEFAULTS.showImageTempInfo,
  imageTempInfoTextKey = CARD_DEFAULTS.imageTempInfoTextKey,
  actionContent = CARD_DEFAULTS.actionContent,
  defaultImageVisible = CARD_DEFAULTS.defaultImageVisible,
}) {
  const {
    t,
    customTheme,
    scale,
    imageVisible,
    setImageVisible,
    imageTempInfoText,
  } = useCardSetup({
    variant,
    showImage,
    onShowImageChange,
    defaultImageVisible,
    imageTempInfoTextKey,
  });

  return (
    <CardContentWrapper
      showCard={showCard}
      id={id}
      showImageToggle={showImageToggle}
      imageMode={imageMode}
      imageVisible={imageVisible}
      setImageVisible={setImageVisible}
      showImageTempInfo={showImageTempInfo}
      imageTempInfoText={imageTempInfoText}
      actionContent={actionContent}
    >
      <RowsWithOptionalImage
        header={
          showHeader && (
            <Box
              onClick={onHeaderClick}
              sx={headerBoxSx(customTheme, scale, onHeaderClick)}
            >
              <Typography>{t("Heroic Skill")}</Typography>
              <Box
                sx={{
                  display: "flex",
                  gap: 0.5,
                  flexWrap: "wrap",
                  alignItems: "center",
                }}
              >
                {item.book && (
                  <Chip
                    label={t(item.book)}
                    size="small"
                    sx={{
                      textTransform: "capitalize",
                      backgroundColor: "rgba(255,255,255,0.2)",
                      color: "#ffffff",
                      fontWeight: "bold",
                      fontSize: "0.7rem",
                    }}
                  />
                )}
                {item.applicableTo?.map((cls) => (
                  <Chip
                    key={cls}
                    label={t(cls)}
                    size="small"
                    sx={{
                      textTransform: "capitalize",
                      backgroundColor: "rgba(255,255,255,0.15)",
                      color: "#ffffff",
                      fontSize: "0.7rem",
                    }}
                  />
                ))}
              </Box>
            </Box>
          )
        }
        imageMode={imageMode}
        imageSize={imageSize}
        imageVisible={imageVisible}
        imageSlot={imageSlot}
        customTheme={customTheme}
      >
        <Box
          sx={{
            ...nameRowSx(customTheme),
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Typography sx={{ fontWeight: "bold", fontSize: scale.body }}>
            {t(item.name)}
          </Typography>
          {item.quote && (
            <Typography
              variant="body2"
              sx={{
                fontStyle: "italic",
                color: "text.secondary",
                textAlign: "right",
              }}
            >
              {t(item.quote)}
            </Typography>
          )}
        </Box>
        <Box sx={{ px: 2, py: 0.25, fontSize: "0.875rem" }}>
          <StyledMarkdown
            allowedElements={["p", "strong", "em", "ul", "ol", "li", "br"]}
            unwrapDisallowed
          >
            {t(item.description)}
          </StyledMarkdown>
        </Box>
      </RowsWithOptionalImage>
    </CardContentWrapper>
  );
});
