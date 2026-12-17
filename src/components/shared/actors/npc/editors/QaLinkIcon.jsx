import { Box, Tooltip } from "@mui/material";
import LinkIcon from "@mui/icons-material/Link";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import { useTranslate } from "/src/translation/translate";
import { getQaLinkState, QA_LINKED } from "/src/libs/quickAssembly/linkState";

export default function QaLinkIcon({ npc, item }) {
  const { t } = useTranslate();
  const state = getQaLinkState(npc, item);
  if (!state) return null;
  const linked = state === QA_LINKED;
  const Icon = linked ? LinkIcon : LinkOffIcon;
  return (
    <Tooltip
      title={t(linked ? "role_qa_link_granted" : "role_qa_link_orphaned")}
    >
      <Box
        component="span"
        sx={{
          display: "inline-flex",
          alignItems: "center",
          flexShrink: 0,
          color: linked ? "text.secondary" : "warning.main",
        }}
      >
        <Icon sx={{ fontSize: "1rem" }} />
      </Box>
    </Tooltip>
  );
}

export function QaNamedLabel({ npc, item, children }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, minWidth: 0 }}>
      <Box
        component="span"
        sx={{
          fontFamily: "Antonio",
          fontWeight: 800,
          fontSize: "1rem",
          textTransform: "uppercase",
          lineHeight: 1.3,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {children}
      </Box>
      <QaLinkIcon npc={npc} item={item} />
    </Box>
  );
}
