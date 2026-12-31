interface ArcanumLike {
  domain?: unknown;
  domainDesc?: unknown;
  description?: unknown;
}

export function isLegacyArcanumDomainKey(
  item: ArcanumLike | null | undefined,
): boolean {
  return (
    !item?.domain &&
    typeof item?.domainDesc === "string" &&
    item.domainDesc.endsWith("_domains")
  );
}

export function resolveArcanumFields(
  item: ArcanumLike | null | undefined,
  translate: (value: string) => string = (v) => v,
): { domain: string; description: string; domainDesc: string } {
  const legacyKey = isLegacyArcanumDomainKey(item);
  const domain = item?.domain
    ? translate(String(item.domain))
    : legacyKey
      ? translate(String(item!.domainDesc))
      : "";
  const domainDesc =
    !legacyKey && item?.domainDesc ? translate(String(item.domainDesc)) : "";
  const itemDesc = item?.description ? translate(String(item.description)) : "";
  const description =
    itemDesc && domainDesc
      ? `${itemDesc}\n\n${domainDesc}`
      : itemDesc || domainDesc;

  return { domain, description, domainDesc };
}
