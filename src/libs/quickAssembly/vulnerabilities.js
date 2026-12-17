import { QA_ROLE_VULNERABILITIES } from "./roles";
import { getSpeciesStep } from "./species";
import { basicAttackExtraVulns } from "./basics";
import { t } from "../../translation/translate";

const isVulnerable = (npc, type) => npc?.affinities?.[type] === "vu";

export function requiredRoleVulnerabilities(npc) {
  return (
    (QA_ROLE_VULNERABILITIES[npc?.role] ?? 0) + basicAttackExtraVulns(npc, t)
  );
}

export function speciesFixedVulnerabilityTypes(species) {
  return (getSpeciesStep(species)?.fixed ?? [])
    .filter((g) => g.kind === "affinity" && g.value === "vu" && g.type)
    .map((g) => g.type);
}

export function speciesFixedVulnerabilityCount(npc) {
  let count = 0;
  for (const grant of getSpeciesStep(npc?.species)?.fixed ?? []) {
    if (grant.kind !== "affinity" || grant.value !== "vu") continue;
    if (grant.type) {
      count += isVulnerable(npc, grant.type) ? 1 : 0;
    } else {
      const picked = (grant.options ?? []).filter((type) =>
        isVulnerable(npc, type),
      ).length;
      count += Math.min(grant.count ?? 1, picked);
    }
  }
  return count;
}

export function roleVulnerabilitiesApplied(npc) {
  const total = Object.values(npc?.affinities ?? {}).filter(
    (value) => value === "vu",
  ).length;
  const free = Math.max(0, total - speciesFixedVulnerabilityCount(npc));
  return Math.min(requiredRoleVulnerabilities(npc), free);
}

export function roleVulnerabilitiesDone(npc) {
  return roleVulnerabilitiesApplied(npc) >= requiredRoleVulnerabilities(npc);
}
