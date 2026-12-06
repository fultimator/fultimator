import React from "react";
import { Box, Chip, Divider, Grid, Typography } from "@mui/material";
import ReactMarkdown from "/src/components/common/Markdown";
import remarkBreaks from "remark-breaks";
import { styled } from "@mui/system";

import { Martial } from "/src/components/icons";
import { SLOT_TIERS } from "/src/libs/player/slotTiers";
import { getMnemosphereCost } from "/src/libs/mnemospheres";
import { OpenBracket, CloseBracket } from "/src/components/Bracket";
import Diamond from "/src/components/Diamond";
import attributes from "/src/libs/attributes";
import types from "/src/libs/types";
import {
  CARD_DEFAULTS,
  useCardSetup,
  isImageMode,
  headerBoxSx,
  nameRowSx,
} from "/src/components/shared/items/core-utils";
import {
  CardContentWrapper,
  HeaderSpacer,
  RowsWithOptionalImage,
} from "/src/components/shared/items/core";

const ROW_MIN_HEIGHT = "38px";
const ROW_MIN_HEIGHT_NO_IMAGE = "40px";

function rowTextSx(scale, extra = {}) {
  return {
    fontSize: scale.body,
    lineHeight: 1.25,
    margin: 0,
    ...extra,
  };
}

function rowHeadingSx(scale, extra = {}) {
  return rowTextSx(scale, { fontWeight: 600, ...extra });
}

const StyledMarkdownBase = styled(ReactMarkdown)({
  "& ul, & ol": {
    paddingLeft: "1.5em",
    margin: 0,
    marginTop: "0.5em",
    marginBottom: "0.5em",
  },
  "& p": {
    margin: 0,
    marginTop: "0.5em",
    marginBottom: "0.5em",
    lineHeight: 1.5,
  },
  "& ul": { listStyle: "disc", lineHeight: 1.6 },
  "& ol": { listStyle: "decimal", lineHeight: 1.6 },
  "& li": { display: "list-item", lineHeight: 1.6 },
  "& strong": { fontWeight: 600 },
  "& em": { fontStyle: "italic" },
  display: "inline",
});

const defaultMarkdownComponents = {
  p: ({ _node, ...props }) => (
    <span
      {...props}
      style={{ display: "block", margin: "0.5em 0", lineHeight: 1.5 }}
    />
  ),
  ul: ({ _node, ...props }) => (
    <span
      {...props}
      style={{ display: "block", paddingLeft: "1.5em", margin: "0.5em 0" }}
    />
  ),
  ol: ({ _node, ...props }) => (
    <span
      {...props}
      style={{ display: "block", paddingLeft: "1.5em", margin: "0.5em 0" }}
    />
  ),
  li: ({ _node, ...props }) => (
    <span {...props} style={{ display: "list-item", lineHeight: 1.6 }} />
  ),
};

const StyledMarkdown = ({ children, ...props }) => (
  <StyledMarkdownBase
    remarkPlugins={[remarkBreaks]}
    components={{
      ...defaultMarkdownComponents,
      ...(props.components || {}),
    }}
    {...props}
  >
    {typeof children === "string" ? children.replace(/\\n/g, "\n") : children}
  </StyledMarkdownBase>
);

const QUALITY_MARKDOWN_COMPONENTS = {
  p: ({ _node, ...props }) => <p style={{ margin: 0 }} {...props} />,
};

function DescriptionRow({ item, customTheme, imageMode }) {
  if (!item.description) return null;
  return (
    <Box sx={qualityRowSx(customTheme, imageMode)}>
      <Typography variant="body2" sx={{ lineHeight: 1.35 }} component="div">
        <StyledMarkdown
          allowedElements={["strong", "em"]}
          unwrapDisallowed
          components={QUALITY_MARKDOWN_COMPONENTS}
        >
          {item.description}
        </StyledMarkdown>
      </Typography>
    </Box>
  );
}

function rowMinHeight(imageMode) {
  return isImageMode(imageMode) ? ROW_MIN_HEIGHT : ROW_MIN_HEIGHT_NO_IMAGE;
}

function rowPl(imageMode) {
  return isImageMode(imageMode) ? 1.5 : 2;
}

function headerSx(customTheme, scale, onHeaderClick, imageMode) {
  return {
    alignItems: "center",
    minHeight: "36px",
    py: isImageMode(imageMode) ? 0 : 1,
    background: customTheme.primary,
    color: "#ffffff",
    cursor: onHeaderClick ? "pointer" : "default",
    "& .MuiTypography-root": {
      color: "inherit",
      textTransform: "uppercase",
      fontWeight:
        Number.parseFloat(scale?.header ?? "0.95") >= 1.05 ? 700 : 600,
      fontSize: scale.header,
      fontFamily: "Antonio",
      letterSpacing: "0.5px",
      lineHeight: 1.4,
    },
  };
}

function dataRowSx(customTheme, imageMode, background, extraSx = {}) {
  return {
    alignItems: "center",
    minHeight: rowMinHeight(imageMode),
    flexGrow: 1,
    py: isImageMode(imageMode) ? 0.25 : 0.5,
    pl: rowPl(imageMode),
    width: "100%",
    ...extraSx,
    ...(background ? { background } : {}),
  };
}

function qualityRowSx(customTheme, imageMode) {
  return {
    pl: rowPl(imageMode),
    pr: rowPl(imageMode),
    py: 0.75,
    borderBottom: `1px solid ${customTheme.secondary}`,
    display: "flex",
    alignItems: "center",
    flexGrow: 1,
    minHeight: rowMinHeight(imageMode),
  };
}

function getWeaponRangeLabel(item, t) {
  if (item.ranged) return t("Ranged");
  return t("Melee");
}

function getArmorCategory(item) {
  return item.category || item.base?.category || "Armor";
}

function getArmorDef(item, category, t) {
  const value = parseInt(item.def || 0) + parseInt(item.defModifier || 0);
  if (category === "Shield") return `+${value}`;
  if (item.martial) return value;
  return value === 0 ? t("DEX die") : `${t("DEX die")} + ${value}`;
}

function getArmorMDef(item, category, t) {
  const value =
    parseInt(item.mdef ?? item.mDef ?? 0) + parseInt(item.mDefModifier || 0);
  if (category === "Shield") return `+${value}`;
  return value === 0 ? t("INS die") : `${t("INS die")} + ${value}`;
}

function getArmorInit(item) {
  const value = parseInt(item.init || 0) + parseInt(item.initModifier || 0);
  if (value === 0) return "-";
  return `${value > 0 ? "+" : ""}${value}`;
}

function isCustomWeaponMartial(item) {
  if (item.martial) return true;
  if (
    (item.customizations || []).some((c) =>
      [
        "weapon_customization_quick",
        "weapon_customization_magicdefenseboost",
        "weapon_customization_powerful",
      ].includes(c.name),
    )
  ) {
    return true;
  }
  return (item.damage?.value ?? 0) >= 10;
}

function getCustomWeaponRangeLabel(item, t) {
  return item.range === "weapon_range_ranged" || item.range === "ranged"
    ? t("Ranged")
    : t("Melee");
}

function QualityRow({ item, customTheme, imageMode }) {
  if (!item.quality) return null;
  return (
    <Box sx={qualityRowSx(customTheme, imageMode)}>
      <Typography variant="body2" sx={{ lineHeight: 1.35 }} component="div">
        <StyledMarkdown
          allowedElements={["strong", "em"]}
          unwrapDisallowed
          components={QUALITY_MARKDOWN_COMPONENTS}
        >
          {item.quality}
        </StyledMarkdown>
      </Typography>
    </Box>
  );
}

export const SharedWeaponCard = React.memo(function SharedWeaponCard({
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

  const attr1 = attributes[item.accuracy?.attr1 ?? item.att1];
  const attr2 = attributes[item.accuracy?.attr2 ?? item.att2];
  const dmgType = types[item.damage?.type ?? item.type];
  const withImage = isImageMode(imageMode);
  const cols = withImage
    ? { name: 3, cost: 1, accuracy: 4, damage: 4, hands: 4, range: 3 }
    : { name: 4, cost: 2, accuracy: 3, damage: 3, hands: 3, range: 3 };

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
            <Grid
              container
              onClick={onHeaderClick}
              sx={headerSx(customTheme, scale, onHeaderClick, imageMode)}
            >
              <Grid
                container
                sx={{ flex: 1, pl: rowPl(imageMode), pr: rowPl(imageMode) }}
              >
                <Grid size={cols.name}>
                  <Typography>{t("Weapon")}</Typography>
                </Grid>
                <Grid size={cols.cost}>
                  <Typography sx={{ textAlign: "center" }}>
                    {t("Cost")}
                  </Typography>
                </Grid>
                <Grid size={cols.accuracy}>
                  <Typography sx={{ textAlign: "center" }}>
                    {t("Accuracy")}
                  </Typography>
                </Grid>
                <Grid size={cols.damage}>
                  <Typography sx={{ textAlign: "center" }}>
                    {t("Damage")}
                  </Typography>
                </Grid>
              </Grid>
            </Grid>
          )
        }
        imageMode={imageMode}
        imageSize={imageSize}
        imageVisible={imageVisible}
        imageSlot={imageSlot}
        customTheme={customTheme}
      >
        <Grid
          container
          sx={dataRowSx(customTheme, imageMode, background, {
            borderBottom: `1px solid ${customTheme.secondary}`,
          })}
        >
          <Grid sx={{ display: "flex", alignItems: "center" }} size={cols.name}>
            <Typography
              sx={rowHeadingSx(scale, { fontSize: scale.headingRow })}
            >
              {t(item.name)}
            </Typography>
            {item.martial && <Martial />}
          </Grid>
          <Grid size={cols.cost}>
            <Typography sx={rowTextSx(scale, { textAlign: "center" })}>
              {item.cost}z
            </Typography>
          </Grid>
          <Grid size={cols.accuracy}>
            <Typography sx={rowHeadingSx(scale, { textAlign: "center" })}>
              <OpenBracket />
              {attr1?.shortcaps} + {attr2?.shortcaps}
              <CloseBracket />
              {(item.accuracy?.value ?? item.prec ?? 0) > 0
                ? `+${item.accuracy?.value ?? item.prec}`
                : (item.accuracy?.value ?? item.prec ?? 0) < 0
                  ? `${item.accuracy?.value ?? item.prec}`
                  : ""}
            </Typography>
          </Grid>
          <Grid size={cols.damage}>
            <Typography sx={rowHeadingSx(scale, { textAlign: "center" })}>
              <OpenBracket />
              {item.damage?.hrZero
                ? (() => {
                    const val = item.damage?.value ?? item.damage;
                    return val === 0
                      ? "HR0"
                      : `HR0 ${val > 0 ? "+" : ""} ${val}`;
                  })()
                : (() => {
                    const val = item.damage?.value ?? item.damage;
                    return `${t("HR")} + ${val}`;
                  })()}
              <CloseBracket />
              {dmgType?.long}
            </Typography>
          </Grid>
        </Grid>

        <Grid
          container
          sx={dataRowSx(customTheme, imageMode, null, {
            borderBottom: `1px solid ${customTheme.secondary}`,
          })}
        >
          <Grid size={cols.name}>
            <Typography
              sx={rowHeadingSx(scale, { fontSize: scale.headingRow })}
            >
              {t(item.category)}
            </Typography>
          </Grid>
          <Grid
            size={1}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Diamond color={customTheme.primary} />
          </Grid>
          <Grid size={cols.hands}>
            <Typography sx={rowTextSx(scale, { textAlign: "center" })}>
              {item.hands === 1 ? t("One-handed") : t("Two-handed")}
            </Typography>
          </Grid>
          <Grid
            size={1}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Diamond color={customTheme.primary} />
          </Grid>
          <Grid size={cols.range}>
            <Typography sx={rowTextSx(scale, { textAlign: "center" })}>
              {getWeaponRangeLabel(item, t)}
            </Typography>
          </Grid>
        </Grid>
      </RowsWithOptionalImage>

      <QualityRow item={item} customTheme={customTheme} imageMode={imageMode} />
      <DescriptionRow
        item={item}
        customTheme={customTheme}
        imageMode={imageMode}
      />
    </CardContentWrapper>
  );
});

function SharedArmorLikeCard({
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
  forceCategory,
  sphereData = null,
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

  const category = forceCategory || getArmorCategory(item);
  const hasInitColumn = !item.rework;
  const cols = hasInitColumn
    ? { name: 3, cost: 2, def: 2, mdef: 2, init: 3 } // sums to 12
    : { name: 6, cost: 2, def: 2, mdef: 2 }; // sums to 12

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
            <Grid
              container
              onClick={onHeaderClick}
              sx={headerSx(customTheme, scale, onHeaderClick, imageMode)}
            >
              <Grid
                container
                sx={{ flex: 1, pl: rowPl(imageMode), pr: rowPl(imageMode) }}
              >
                <Grid size={cols.name}>
                  <Typography>{t(category)}</Typography>
                </Grid>
                <Grid size={cols.cost}>
                  <Typography sx={{ textAlign: "center" }}>
                    {t("Cost")}
                  </Typography>
                </Grid>
                <Grid size={cols.def}>
                  <Typography sx={{ textAlign: "center" }}>
                    {t("DEF")}
                  </Typography>
                </Grid>
                <Grid size={cols.mdef}>
                  <Typography sx={{ textAlign: "center" }}>
                    {t("MDEF")}
                  </Typography>
                </Grid>
                {hasInitColumn && (
                  <Grid size={cols.init}>
                    <Typography sx={{ textAlign: "center" }}>
                      {t("INIT")}
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </Grid>
          )
        }
        imageMode={imageMode}
        imageSize={imageSize}
        imageVisible={imageVisible}
        imageSlot={imageSlot}
        customTheme={customTheme}
      >
        <Grid
          container
          sx={dataRowSx(customTheme, imageMode, background, {
            borderBottom: `1px solid ${customTheme.secondary}`,
          })}
        >
          <Grid sx={{ display: "flex", alignItems: "center" }} size={cols.name}>
            <Typography
              sx={rowHeadingSx(scale, { fontSize: scale.headingRow })}
            >
              {t(item.name)}
            </Typography>
            {item.martial && <Martial />}
          </Grid>
          <Grid size={cols.cost}>
            <Typography sx={rowTextSx(scale, { textAlign: "center" })}>
              {item.cost}z
            </Typography>
          </Grid>
          <Grid size={cols.def}>
            <Typography sx={rowHeadingSx(scale, { textAlign: "center" })}>
              {getArmorDef(item, category, t)}
            </Typography>
          </Grid>
          <Grid size={cols.mdef}>
            <Typography sx={rowHeadingSx(scale, { textAlign: "center" })}>
              {getArmorMDef(item, category, t)}
            </Typography>
          </Grid>
          {hasInitColumn && (
            <Grid size={cols.init}>
              <Typography sx={rowHeadingSx(scale, { textAlign: "center" })}>
                {getArmorInit(item)}
              </Typography>
            </Grid>
          )}
        </Grid>

        {sphereData ? (
          <SphereDataRow
            sphereData={sphereData}
            customTheme={customTheme}
            imageMode={imageMode}
            t={t}
          />
        ) : (
          <QualityRow
            item={item}
            customTheme={customTheme}
            imageMode={imageMode}
          />
        )}
      </RowsWithOptionalImage>
      <DescriptionRow
        item={item}
        customTheme={customTheme}
        imageMode={imageMode}
      />
    </CardContentWrapper>
  );
}

export const SharedArmorCard = React.memo(function SharedArmorCard(props) {
  return <SharedArmorLikeCard {...props} />;
});

export const SharedShieldCard = React.memo(function SharedShieldCard(props) {
  return <SharedArmorLikeCard {...props} forceCategory="Shield" />;
});

function CustomWeaponRows({
  item,
  customTheme,
  scale,
  background,
  imageMode,
  imageSize,
  imageVisible,
  imageSlot,
  cols,
  t,
}) {
  const precision = item.accuracy?.value ?? 0;
  const damage = item.damage?.value ?? 0;
  const attr1 = attributes[item.accuracy?.attr1 ?? "dexterity"];
  const attr2 = attributes[item.accuracy?.attr2 ?? "might"];
  const damageType = types[item.damage?.type ?? "physical"];
  const martial = isCustomWeaponMartial(item);

  return (
    <RowsWithOptionalImage
      imageMode={imageMode}
      imageSize={imageSize}
      imageVisible={imageVisible}
      imageSlot={imageSlot}
      customTheme={customTheme}
    >
      <Grid
        container
        sx={dataRowSx(customTheme, imageMode, background, {
          borderBottom: `1px solid ${customTheme.secondary}`,
        })}
      >
        <Grid sx={{ display: "flex", alignItems: "center" }} size={cols.name}>
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: scale.headingRow,
              lineHeight: 1,
              margin: 0,
            }}
          >
            {item.name || t("Custom Weapon")}
          </Typography>
          {martial && <Martial />}
        </Grid>
        <Grid size={cols.cost}>
          <Typography
            sx={{
              textAlign: "center",
              fontSize: scale.body,
              lineHeight: 1,
              margin: 0,
            }}
          >
            {item.cost || 300}z
          </Typography>
        </Grid>
        <Grid size={cols.accuracy}>
          <Typography
            sx={{
              textAlign: "center",
              fontWeight: 600,
              fontSize: scale.body,
              lineHeight: 1,
              margin: 0,
            }}
          >
            <OpenBracket />
            {attr1?.shortcaps} + {attr2?.shortcaps}
            <CloseBracket />
            {precision > 0
              ? `+${precision}`
              : precision < 0
                ? `${precision}`
                : ""}
          </Typography>
        </Grid>
        <Grid size={cols.damage}>
          <Typography
            sx={{
              textAlign: "center",
              fontWeight: 600,
              fontSize: scale.body,
              lineHeight: 1,
              margin: 0,
            }}
          >
            <OpenBracket />
            {item.damage?.hrZero
              ? damage === 0
                ? "HR0"
                : `HR0 ${damage > 0 ? "+" : ""} ${damage}`
              : `${t("HR")} + ${damage}`}
            <CloseBracket />
            {damageType?.long}
          </Typography>
        </Grid>
      </Grid>

      <Grid
        container
        sx={dataRowSx(customTheme, imageMode, null, {
          borderBottom: `1px solid ${customTheme.secondary}`,
        })}
      >
        <Grid size={cols.name}>
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: scale.headingRow,
              lineHeight: 1,
              margin: 0,
            }}
          >
            {t(item.category)}
          </Typography>
        </Grid>
        <Grid
          size={1}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Diamond color={customTheme.primary} />
        </Grid>
        <Grid size={cols.hands}>
          <Typography
            sx={{
              textAlign: "center",
              fontSize: scale.body,
              lineHeight: 1,
              margin: 0,
            }}
          >
            {item.hands === 1 ? t("One-handed") : t("Two-handed")}
          </Typography>
        </Grid>
        <Grid
          size={1}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Diamond color={customTheme.primary} />
        </Grid>
        <Grid size={cols.range}>
          <Typography
            sx={{
              textAlign: "center",
              fontSize: scale.body,
              lineHeight: 1,
              margin: 0,
            }}
          >
            {getCustomWeaponRangeLabel(item, t)}
          </Typography>
        </Grid>
      </Grid>
    </RowsWithOptionalImage>
  );
}

function CustomizationsAndQualityRow({ item, customTheme, imageMode, t }) {
  const customizations = item.customizations || [];
  if (customizations.length === 0 && !item.quality) return null;
  return (
    <Box sx={qualityRowSx(customTheme, imageMode)}>
      <Typography
        variant="body2"
        sx={{
          lineHeight: 1.35,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "4px",
        }}
        component="div"
      >
        {customizations.map((c, i) => (
          <React.Fragment key={i}>
            <span>{t(c.name)}</span>
            {(i < customizations.length - 1 || item.quality) && (
              <Diamond color={customTheme.primary} />
            )}
          </React.Fragment>
        ))}
        {item.quality && (
          <StyledMarkdown
            allowedElements={["strong", "em"]}
            unwrapDisallowed
            components={QUALITY_MARKDOWN_COMPONENTS}
          >
            {item.quality}
          </StyledMarkdown>
        )}
      </Typography>
    </Box>
  );
}

function SphereDataRow({ sphereData, customTheme, imageMode, t }) {
  const slottedSpheres = sphereData?.slottedSpheres ?? [];
  if (slottedSpheres.length === 0) return null;

  const seen = new Set();
  const uniqueSpheres = slottedSpheres.filter((sphere) => {
    const key = sphere.coagKey ?? `${sphere.type}:${sphere.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return (
    <Box sx={qualityRowSx(customTheme, imageMode)}>
      <Typography
        variant="body2"
        component="div"
        sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}
      >
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
          <Chip
            label={`${t("Slot Tier")}: ${SLOT_TIERS.find((t) => t.value === (sphereData.slotTier ?? "alpha"))?.label ?? "slot alpha"}`}
            size="small"
            variant="outlined"
          />
          {uniqueSpheres.map((sphere) => (
            <Chip
              key={`${sphere.type}-${sphere.id}`}
              label={
                sphere.type === "hoplosphere" && sphere.coagCount > 1
                  ? `${sphere.name} (Coag x${sphere.coagCount})`
                  : sphere.name
              }
              size="small"
              color={sphere.type === "mnemosphere" ? "primary" : "default"}
              variant={sphere.type === "mnemosphere" ? "filled" : "outlined"}
            />
          ))}
        </Box>
        {uniqueSpheres.map((sphere) => (
          <Box key={`${sphere.type}-detail-${sphere.id}`}>
            <Typography component="span" sx={{ fontWeight: 700 }}>
              {sphere.name}
            </Typography>
            {sphere.description && (
              <Typography component="span"> - {sphere.description}</Typography>
            )}
            {sphere.coagEffects &&
              Object.entries(sphere.coagEffects)
                .sort(([a], [b]) => Number(a) - Number(b))
                .filter(([threshold]) => sphere.coagCount >= Number(threshold))
                .map(([threshold, effect]) => (
                  <Typography
                    key={threshold}
                    component="div"
                    sx={{ pl: 1.5, color: "text.secondary" }}
                  >
                    Coag x{threshold}: {effect}
                  </Typography>
                ))}
          </Box>
        ))}
      </Typography>
    </Box>
  );
}

function buildSecondWeaponItem(item) {
  const secondaryCustomizations =
    item.secondCurrentCustomizations ?? item.secondCustomizations ?? [];
  return {
    name: item.secondName || item.secondWeaponName || item.name,
    category:
      item.secondCategory || item.secondSelectedCategory || item.category,
    range: item.secondRange || item.secondSelectedRange || item.range,
    accuracy: item.overrideAccuracyAttributes
      ? item.accuracy
      : item.secondAccuracy || item.accuracy,
    damage: item.secondDamage || item.damage,
    customizations: secondaryCustomizations,
    quality: item.quality,
    qualityCost: item.qualityCost,
    cost: item.cost,
    rareAccuracyBonus: item.rareAccuracyBonus || false,
    rareDamageBonus: item.rareDamageBonus || false,
    defModifier: item.secondDefModifier || 0,
    mDefModifier: item.secondMDefModifier || 0,
    overrideDamageType: item.secondOverrideDamageType || false,
  };
}

export const SharedCustomWeaponCard = React.memo(
  function SharedCustomWeaponCard({
    item,
    id = CARD_DEFAULTS.id,
    onHeaderClick = CARD_DEFAULTS.onHeaderClick,
    showHeader = CARD_DEFAULTS.showHeader,
    showCard = CARD_DEFAULTS.showCard,
    variant = CARD_DEFAULTS.variant,
    imageMode = CARD_DEFAULTS.imageMode,
    imageSize = 80,
    imageSlot = CARD_DEFAULTS.imageSlot,
    showImageToggle = CARD_DEFAULTS.showImageToggle,
    showImage = CARD_DEFAULTS.showImage,
    onShowImageChange = CARD_DEFAULTS.onShowImageChange,
    showImageTempInfo = CARD_DEFAULTS.showImageTempInfo,
    imageTempInfoTextKey = CARD_DEFAULTS.imageTempInfoTextKey,
    actionContent = CARD_DEFAULTS.actionContent,
    defaultImageVisible = CARD_DEFAULTS.defaultImageVisible,
    activeForm = null,
    cardRef = null,
    sphereData = null,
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

    const withImage = isImageMode(imageMode);
    const cols = withImage
      ? { name: 3, cost: 1, accuracy: 4, damage: 4, hands: 3, range: 4 }
      : { name: 4, cost: 2, accuracy: 3, damage: 3, hands: 3, range: 3 };

    const hasStoredSecondForm =
      (item.secondName != null ||
        item.secondWeaponName != null ||
        item.secondCurrentCustomizations != null ||
        item.secondCustomizations != null) &&
      Array.isArray(item.customizations) &&
      item.customizations.some(
        (c) => c.name === "weapon_customization_transforming",
      );
    const secondItem = hasStoredSecondForm ? buildSecondWeaponItem(item) : null;

    const rowProps = {
      customTheme,
      scale,
      background,
      imageMode,
      imageSize,
      imageVisible,
      imageSlot,
      cols,
      t,
    };

    return (
      <CardContentWrapper
        showCard={showCard}
        id={id}
        cardRef={cardRef}
        showImageToggle={showImageToggle}
        imageMode={imageMode}
        imageVisible={imageVisible}
        setImageVisible={setImageVisible}
        showImageTempInfo={showImageTempInfo}
        imageTempInfoText={imageTempInfoText}
        actionContent={actionContent}
      >
        {showHeader && (
          <Grid
            container
            onClick={onHeaderClick}
            sx={headerSx(customTheme, scale, onHeaderClick, imageMode)}
          >
            <HeaderSpacer
              imageMode={imageMode}
              imageSize={imageSize}
              imageVisible={imageVisible}
            />
            <Grid
              container
              sx={{ flex: 1, pl: rowPl(imageMode), pr: rowPl(imageMode) }}
            >
              <Grid size={cols.name}>
                <Typography>{t("Custom Weapon")}</Typography>
              </Grid>
              <Grid size={cols.cost}>
                <Typography sx={{ textAlign: "center" }}>
                  {t("Cost")}
                </Typography>
              </Grid>
              <Grid size={cols.accuracy}>
                <Typography sx={{ textAlign: "center" }}>
                  {t("Accuracy")}
                </Typography>
              </Grid>
              <Grid size={cols.damage}>
                <Typography sx={{ textAlign: "center" }}>
                  {t("Damage")}
                </Typography>
              </Grid>
            </Grid>
          </Grid>
        )}

        {secondItem && (
          <Box
            sx={{
              px: 1,
              pt: 0.5,
              pb: 0.25,
              background: customTheme.secondary + "33",
            }}
          >
            <Typography
              sx={{
                fontSize: "0.7rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                opacity: 0.7,
              }}
            >
              {t("Primary Form")}
            </Typography>
          </Box>
        )}
        <RowsWithOptionalImage
          // Custom Weapon keeps its own header image slot layout.
          // Prevent RowsWithOptionalImage from rendering a second image column.
          imageMode="none"
          imageSize={imageSize}
          imageVisible={imageVisible}
          imageSlot={imageSlot}
          customTheme={customTheme}
        >
          <Box sx={{ opacity: activeForm === "secondary" ? 0.5 : 1 }}>
            <CustomWeaponRows item={item} {...rowProps} />
            {sphereData ? (
              <SphereDataRow
                sphereData={sphereData}
                customTheme={customTheme}
                imageMode={imageMode}
                t={t}
              />
            ) : (
              <CustomizationsAndQualityRow
                item={item}
                customTheme={customTheme}
                imageMode={imageMode}
                t={t}
              />
            )}
          </Box>

          {secondItem && (
            <>
              <Box
                sx={{
                  px: 1,
                  pt: 0.5,
                  pb: 0.25,
                  background: customTheme.secondary + "33",
                  borderTop: `1px solid ${customTheme.secondary}`,
                }}
              >
                <Typography
                  sx={{
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    opacity: 0.7,
                  }}
                >
                  {t("Transforming Form")}
                </Typography>
              </Box>
              <Box sx={{ opacity: activeForm === "primary" ? 0.5 : 1 }}>
                <CustomWeaponRows item={secondItem} {...rowProps} />
                <CustomizationsAndQualityRow
                  item={secondItem}
                  customTheme={customTheme}
                  imageMode={imageMode}
                  t={t}
                />
              </Box>
            </>
          )}
        </RowsWithOptionalImage>
        <DescriptionRow
          item={item}
          customTheme={customTheme}
          imageMode={imageMode}
        />
      </CardContentWrapper>
    );
  },
);

export const SharedAccessoryCard = React.memo(function SharedAccessoryCard({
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

  const withImage = isImageMode(imageMode);
  const cols = withImage ? { name: 8, cost: 4 } : { name: 9, cost: 3 };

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
            <Grid
              container
              onClick={onHeaderClick}
              sx={headerSx(customTheme, scale, onHeaderClick, imageMode)}
            >
              <Grid
                container
                sx={{ flex: 1, pl: rowPl(imageMode), pr: rowPl(imageMode) }}
              >
                <Grid size={cols.name}>
                  <Typography>{t("Accessory")}</Typography>
                </Grid>
                <Grid size={cols.cost}>
                  <Typography sx={{ textAlign: "center" }}>
                    {t("Cost")}
                  </Typography>
                </Grid>
              </Grid>
            </Grid>
          )
        }
        imageMode={imageMode}
        imageSize={imageSize}
        imageVisible={imageVisible}
        imageSlot={imageSlot}
        customTheme={customTheme}
      >
        <Grid
          container
          sx={dataRowSx(customTheme, imageMode, background, {
            borderBottom: `1px solid ${customTheme.secondary}`,
          })}
        >
          <Grid size={cols.name}>
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: scale.headingRow,
                lineHeight: 1,
                margin: 0,
              }}
            >
              {item.name}
            </Typography>
          </Grid>
          <Grid size={cols.cost}>
            <Typography
              sx={{
                textAlign: "center",
                fontSize: scale.body,
                lineHeight: 1,
                margin: 0,
              }}
            >
              {item.cost}z
            </Typography>
          </Grid>
        </Grid>

        <QualityRow
          item={item}
          customTheme={customTheme}
          imageMode={imageMode}
        />
        <DescriptionRow
          item={item}
          customTheme={customTheme}
          imageMode={imageMode}
        />
      </RowsWithOptionalImage>
    </CardContentWrapper>
  );
});

export const SharedConsumableCard = React.memo(function SharedConsumableCard({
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

  const withImage = isImageMode(imageMode);
  const cols = withImage ? { name: 8, cost: 4 } : { name: 9, cost: 3 };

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
            <Grid
              container
              onClick={onHeaderClick}
              sx={headerSx(customTheme, scale, onHeaderClick, imageMode)}
            >
              <Grid
                container
                sx={{ flex: 1, pl: rowPl(imageMode), pr: rowPl(imageMode) }}
              >
                <Grid size={cols.name}>
                  <Typography>{t("Consumable")}</Typography>
                </Grid>
                <Grid size={cols.cost}>
                  <Typography sx={{ textAlign: "center" }}>
                    {t("IP")}
                  </Typography>
                </Grid>
              </Grid>
            </Grid>
          )
        }
        imageMode={imageMode}
        imageSize={imageSize}
        imageVisible={imageVisible}
        imageSlot={imageSlot}
        customTheme={customTheme}
      >
        <Grid
          container
          sx={dataRowSx(customTheme, imageMode, background, {
            pr: rowPl(imageMode),
            borderBottom: `1px solid ${customTheme.secondary}`,
          })}
        >
          <Grid size={cols.name}>
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: scale.headingRow,
                lineHeight: 1,
                margin: 0,
              }}
            >
              {t(item.name)}
            </Typography>
          </Grid>
          <Grid size={cols.cost}>
            <Typography
              sx={{
                textAlign: "center",
                fontSize: scale.body,
                lineHeight: 1,
                margin: 0,
              }}
            >
              {item.ipCost ?? 0}
            </Typography>
          </Grid>
        </Grid>

        <DescriptionRow
          item={{
            ...item,
            description: item.description && t(item.description),
          }}
          customTheme={customTheme}
          imageMode={imageMode}
        />
      </RowsWithOptionalImage>
    </CardContentWrapper>
  );
});

export const SharedMnemosphereCard = React.memo(function SharedMnemosphereCard({
  item,
  id = CARD_DEFAULTS.id,
  onHeaderClick = CARD_DEFAULTS.onHeaderClick,
  showCard = CARD_DEFAULTS.showCard,
  variant = CARD_DEFAULTS.variant,
  actionContent = CARD_DEFAULTS.actionContent,
}) {
  const { t, customTheme, scale } = useCardSetup({ variant });
  const cost = getMnemosphereCost(item.lvl ?? 1);
  const skills = item.skills ?? [];
  const heroic = item.heroic ?? [];
  const spells = item.spells ?? [];

  return (
    <CardContentWrapper
      showCard={showCard}
      id={id}
      actionContent={actionContent}
    >
      <RowsWithOptionalImage
        header={
          <Box
            onClick={onHeaderClick}
            sx={headerBoxSx(customTheme, scale, onHeaderClick)}
          >
            <Typography>{item.name || `${item.class} Mnemosphere`}</Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
              <Chip
                label={t(item.class)}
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
              <Chip
                label={`Lv. ${item.lvl ?? 1}`}
                size="small"
                sx={{
                  backgroundColor: "rgba(255,255,255,0.2)",
                  color: "#ffffff",
                  fontWeight: "bold",
                  fontSize: "0.7rem",
                  flexShrink: 0,
                }}
              />
              <Chip
                label={`${cost}z`}
                size="small"
                sx={{
                  backgroundColor: "rgba(255,255,255,0.15)",
                  color: "#ffffff",
                  fontSize: "0.7rem",
                  flexShrink: 0,
                }}
              />
            </Box>
          </Box>
        }
        customTheme={customTheme}
      >
        <Divider />

        {skills.map((sk, i) => (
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
                {t(sk.skillName ?? sk.name)}
              </Typography>
              <Chip
                label={`Max ${sk.maxLvl}`}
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
            {sk.description && (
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
                    {t(sk.description)}
                  </StyledMarkdown>
                </Typography>
              </Box>
            )}
          </Box>
        ))}

        {heroic.length > 0 && (
          <>
            <Box
              sx={{
                borderTop: `1px solid ${customTheme.secondary}`,
                px: 2,
                pt: 0.75,
                pb: 0.25,
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontWeight: "bold",
                  textTransform: "uppercase",
                  fontSize: "0.7rem",
                  letterSpacing: "0.05em",
                  color: "text.secondary",
                }}
              >
                {t("Heroic Skills")}
              </Typography>
            </Box>
            {heroic.map((h, i) => (
              <Box key={i} sx={nameRowSx(customTheme)}>
                <Box>
                  <Typography sx={{ fontWeight: "bold", fontSize: scale.body }}>
                    {t(h.name)}
                  </Typography>
                  {h.description && (
                    <Typography
                      variant="body2"
                      component="div"
                      sx={{ color: "text.secondary" }}
                    >
                      <StyledMarkdown
                        allowedElements={["strong", "em"]}
                        unwrapDisallowed
                      >
                        {t(h.description)}
                      </StyledMarkdown>
                    </Typography>
                  )}
                </Box>
              </Box>
            ))}
          </>
        )}

        {spells.length > 0 && (
          <>
            <Box
              sx={{
                borderTop: `1px solid ${customTheme.secondary}`,
                px: 2,
                pt: 0.75,
                pb: 0.25,
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontWeight: "bold",
                  textTransform: "uppercase",
                  fontSize: "0.7rem",
                  letterSpacing: "0.05em",
                  color: "text.secondary",
                }}
              >
                {t("Spells")}
              </Typography>
            </Box>
            {spells.map((sp, i) => (
              <Box
                key={i}
                sx={{
                  borderTop: `1px solid ${customTheme.secondary}`,
                  px: 2,
                  py: 0.75,
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                  {t(sp.name)}
                </Typography>
                {sp.description && (
                  <Typography
                    variant="body2"
                    component="div"
                    sx={{ color: "text.secondary" }}
                  >
                    <StyledMarkdown
                      allowedElements={["strong", "em"]}
                      unwrapDisallowed
                    >
                      {t(sp.description)}
                    </StyledMarkdown>
                  </Typography>
                )}
              </Box>
            ))}
          </>
        )}
      </RowsWithOptionalImage>
    </CardContentWrapper>
  );
});

export const SharedHoplosphereCard = React.memo(function SharedHoplosphereCard({
  item,
  coagCount = 1,
  id = CARD_DEFAULTS.id,
  onHeaderClick = CARD_DEFAULTS.onHeaderClick,
  showCard = CARD_DEFAULTS.showCard,
  variant = CARD_DEFAULTS.variant,
  actionContent = CARD_DEFAULTS.actionContent,
}) {
  const { t, customTheme, scale } = useCardSetup({ variant });

  return (
    <CardContentWrapper
      showCard={showCard}
      id={id}
      actionContent={actionContent}
    >
      <Box
        onClick={onHeaderClick}
        sx={headerBoxSx(customTheme, scale, onHeaderClick)}
      >
        <Typography>{item.name}</Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
          <Chip
            label={`${item.requiredSlots} slot${item.requiredSlots > 1 ? "s" : ""}`}
            size="small"
            sx={{
              backgroundColor: "rgba(255,255,255,0.2)",
              color: "#ffffff",
              fontWeight: "bold",
              fontSize: "0.7rem",
            }}
          />
          {item.socketable === "weapon" && (
            <Chip
              label={t("Weapon only")}
              size="small"
              sx={{
                backgroundColor: "rgba(255,165,0,0.35)",
                color: "#ffffff",
                fontWeight: "bold",
                fontSize: "0.65rem",
              }}
            />
          )}
          {coagCount > 1 && (
            <Chip
              label={`Coag x${coagCount}`}
              size="small"
              sx={{
                backgroundColor: customTheme.secondary,
                color: "#ffffff",
                fontWeight: "bold",
                fontSize: "0.65rem",
              }}
            />
          )}
          <Chip
            label={`${item.cost}z`}
            size="small"
            sx={{
              backgroundColor: "rgba(255,255,255,0.15)",
              color: "#ffffff",
              fontSize: "0.7rem",
            }}
          />
        </Box>
      </Box>

      {item.description && (
        <Box sx={nameRowSx(customTheme)}>
          <Typography variant="body2">{item.description}</Typography>
        </Box>
      )}

      {item.coagEffects && Object.keys(item.coagEffects).length > 0 && (
        <Box
          sx={{
            px: 2,
            py: 0.75,
            borderTop: `1px solid ${customTheme.secondary}`,
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontWeight: "bold",
              textTransform: "uppercase",
              fontSize: "0.7rem",
              letterSpacing: "0.05em",
              color: "text.secondary",
              mb: 0.5,
            }}
          >
            {t("Coagulation")}
          </Typography>
          {Object.entries(item.coagEffects)
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([threshold, effect]) => {
              const active = coagCount >= Number(threshold);
              return (
                <Box
                  key={threshold}
                  sx={{
                    display: "flex",
                    gap: 1,
                    alignItems: "baseline",
                    opacity: active ? 1 : 0.4,
                    py: 0.25,
                  }}
                >
                  <Chip
                    label={`x${threshold}`}
                    size="small"
                    variant={active ? "filled" : "outlined"}
                    sx={{
                      fontSize: "0.6rem",
                      height: 16,
                      flexShrink: 0,
                      ...(active && {
                        backgroundColor: customTheme.secondary,
                        color: "#ffffff",
                      }),
                    }}
                  />
                  <Typography variant="body2">{effect}</Typography>
                </Box>
              );
            })}
        </Box>
      )}
    </CardContentWrapper>
  );
});
