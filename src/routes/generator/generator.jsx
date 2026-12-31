import { useCallback, useMemo } from "react";
import { useLocation, useSearchParams } from "react-router";
import Layout from "../../components/Layout";
import { QuickCreateWorkspace } from "../../components/compendium/QuickCreateModal";

const LEGACY_HASH_MAP = {
  "#section-rituals": { tab: "ritual" },
  "#section-projects": { tab: "project" },
  "#section-weapons": { tab: "weapon" },
  "#section-custom-weapons": { tab: "custom-weapon" },
  "#section-armor": { tab: "armor" },
  "#section-shield": { tab: "shield" },
  "#section-accessories": { tab: "accessory" },
  "#section-arcana": { tab: "player-spell", subtype: "arcanist" },
  "#section-spells": { tab: "player-spell" },
  "#section-qualities": { tab: "quality" },
};

export default function Generator() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const { initialTabKey, initialSubtype } = useMemo(() => {
    const tabParam = searchParams.get("tab");
    const subtypeParam = searchParams.get("subtype");
    const legacy = LEGACY_HASH_MAP[location.hash];
    return {
      initialTabKey: tabParam || legacy?.tab || undefined,
      initialSubtype: subtypeParam || legacy?.subtype || undefined,
    };
  }, [searchParams, location.hash]);

  const handleTabKeyChange = useCallback(
    (nextKey) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set("tab", nextKey);
          if (nextKey !== "player-spell") next.delete("subtype");
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return (
    <Layout spacing>
      <QuickCreateWorkspace
        mode="page"
        initialTabKey={initialTabKey}
        initialSubtype={initialSubtype}
        onTabKeyChange={handleTabKeyChange}
      />
    </Layout>
  );
}
