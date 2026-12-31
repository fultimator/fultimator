import { Typography } from "@mui/material";
import {
  BoltIcon,
  DarkIcon,
  EarthIcon,
  FireIcon,
  IceIcon,
  LightIcon,
  PhysicalIcon,
  PoisonIcon,
  AirIcon,
  UntypedIcon,
} from "./icons";
import { useTranslate } from "../translation/translate";

export function TypeName({ type }) {
  const { t } = useTranslate();
  return (
    <>
      {type === "physical" && t("Physical")}
      {type === "air" && t("Air")}
      {type === "bolt" && t("Bolt")}
      {type === "dark" && t("Dark")}
      {type === "earth" && t("Earth")}
      {type === "fire" && t("Fire")}
      {type === "ice" && t("Ice")}
      {type === "light" && t("Light")}
      {type === "poison" && t("Poison")}
      {type === "untyped" && t("Untyped")}
    </>
  );
}

export function TypeIcon({ type, disabled, size = undefined }) {
  return (
    <>
      {type === "physical" && <PhysicalIcon disabled={disabled} size={size} />}
      {type === "air" && <AirIcon disabled={disabled} size={size} />}
      {type === "bolt" && <BoltIcon disabled={disabled} size={size} />}
      {type === "dark" && <DarkIcon disabled={disabled} size={size} />}
      {type === "earth" && <EarthIcon disabled={disabled} size={size} />}
      {type === "fire" && <FireIcon disabled={disabled} size={size} />}
      {type === "ice" && <IceIcon disabled={disabled} size={size} />}
      {type === "light" && <LightIcon disabled={disabled} size={size} />}
      {type === "poison" && <PoisonIcon disabled={disabled} size={size} />}
      {type === "untyped" && <UntypedIcon disabled={disabled} />}
    </>
  );
}

export function TypeAffinity({ type, affinity }) {
  if (!affinity || affinity === "no") {
    affinity = "";
  }
  const disabled = affinity === "";

  return (
    <Typography
      sx={{
        fontSize: "inherit",
        color: (theme) =>
          theme.palette.mode === "dark"
            ? theme.palette.error.main
            : theme.palette.red.main,
        fontWeight: "bold",
        fontFamily: "inherit",
        textAlign: "center",
        textTransform: "uppercase",
        px: 0,
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        lineHeight: 1,
      }}
    >
      {/* Type */}
      <TypeIcon type={type} disabled={disabled} />
      {/* Affinity */} {affinity}
    </Typography>
  );
}
