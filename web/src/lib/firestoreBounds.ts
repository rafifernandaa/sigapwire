/**
 * Pure list-bounding helper matching Firestore security rules' `isValidStringList`
 * constraint (`arr.size() <= maxItems && arr.join(' ').size() <= maxTotalChars`).
 */
export function clampStringListToBudget(
  arr: readonly unknown[] | undefined,
  maxItems: number,
  maxTotalChars: number,
): string[] {
  if (!arr || maxItems <= 0 || maxTotalChars <= 0) {
    return [];
  }

  const result: string[] = [];
  let totalChars = 0;

  for (const raw of arr) {
    if (result.length >= maxItems) {
      break;
    }

    const item = String(raw ?? "").trim();
    if (!item) {
      continue;
    }

    const sep = result.length > 0 ? 1 : 0;
    const nextTotal = totalChars + sep + item.length;

    if (nextTotal <= maxTotalChars) {
      result.push(item);
      totalChars = nextTotal;
      continue;
    }

    const room = maxTotalChars - totalChars - sep;
    if (room >= 40) {
      result.push(item.slice(0, room - 3) + "...");
    }
    break;
  }

  return result;
}

/**
 * Client-side mirror of `isValidDispatch` in `firestore.rules` so any
 * schema/length/regex mismatch is surfaced explicitly instead of an opaque
 * `Missing or insufficient permissions.` error.
 */
export function diagnoseDispatchRuleViolations(payload: {
  incidentId: unknown;
  dispatchNumber: unknown;
  severity: unknown;
  sourceIntakeIds: unknown;
  inferenceSource: unknown;
  communityAlertId: Record<string, unknown>;
  mediaPressReleaseId: Record<string, unknown>;
  globalSitrepEn: Record<string, unknown>;
  debunkCard: Record<string, unknown>;
  groundingSearchHtml?: unknown;
  manifestSha256?: unknown;
  provenanceCode?: unknown;
  publishedBy: unknown;
}): string[] {
  const errs: string[] = [];
  const checkStr = (name: string, val: unknown, min: number, max: number) => {
    if (typeof val !== "string") {
      errs.push(`${name}:not_string`);
    } else if (val.length < min || val.length > max) {
      errs.push(`${name}:len_${val.length}_not_${min}..${max}`);
    }
  };
  const checkList = (name: string, val: unknown, maxItems: number, maxChars: number) => {
    if (!Array.isArray(val)) {
      errs.push(`${name}:not_list`);
      return;
    }
    if (val.length > maxItems) {
      errs.push(`${name}:items_${val.length}_gt_${maxItems}`);
    }
    const joined = val.join(" ");
    if (joined.length > maxChars) {
      errs.push(`${name}:chars_${joined.length}_gt_${maxChars}`);
    }
  };

  if (typeof payload.incidentId !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(payload.incidentId)) {
    errs.push("incidentId:invalid");
  }
  if (
    typeof payload.dispatchNumber !== "number" ||
    !Number.isInteger(payload.dispatchNumber) ||
    payload.dispatchNumber < 1 ||
    payload.dispatchNumber > 100000
  ) {
    errs.push(`dispatchNumber:invalid(${String(payload.dispatchNumber)})`);
  }
  if (!["CRITICAL", "HIGH", "MEDIUM", "LOW"].includes(String(payload.severity))) {
    errs.push(`severity:invalid(${String(payload.severity)})`);
  }
  if (!Array.isArray(payload.sourceIntakeIds) || payload.sourceIntakeIds.length < 1 || payload.sourceIntakeIds.length > 30) {
    errs.push("sourceIntakeIds:count");
  } else if (!/^[a-zA-Z0-9_-]+(,[a-zA-Z0-9_-]+)*$/.test(payload.sourceIntakeIds.join(","))) {
    errs.push("sourceIntakeIds:regex");
  }
  if (!["ON_DEVICE", "IN_CLOUD"].includes(String(payload.inferenceSource))) {
    errs.push(`inferenceSource:invalid(${String(payload.inferenceSource)})`);
  }

  const ca = payload.communityAlertId;
  checkStr("communityAlertId.title", ca?.title, 1, 300);
  checkStr("communityAlertId.whatHappened", ca?.whatHappened, 1, 3000);
  checkList("communityAlertId.doNow", ca?.doNow, 20, 4000);
  checkList("communityAlertId.avoid", ca?.avoid, 20, 4000);
  checkStr("communityAlertId.whatsappShortText", ca?.whatsappShortText, 1, 2000);

  const pr = payload.mediaPressReleaseId;
  checkStr("mediaPressReleaseId.headline", pr?.headline, 1, 300);
  checkStr("mediaPressReleaseId.dateline", pr?.dateline, 1, 200);
  checkStr("mediaPressReleaseId.body", pr?.body, 1, 10000);
  checkList("mediaPressReleaseId.keyMetrics", pr?.keyMetrics, 20, 4000);

  const gs = payload.globalSitrepEn;
  checkStr("globalSitrepEn.headline", gs?.headline, 1, 300);
  checkStr("globalSitrepEn.executiveSummary", gs?.executiveSummary, 1, 5000);
  checkList("globalSitrepEn.impactOverview", gs?.impactOverview, 20, 5000);
  checkList("globalSitrepEn.priorityNeeds", gs?.priorityNeeds, 20, 4000);
  checkList("globalSitrepEn.informationGaps", gs?.informationGaps, 20, 4000);

  const dc = payload.debunkCard;
  if (typeof dc?.hasRumorAlert !== "boolean") {
    errs.push("debunkCard.hasRumorAlert:not_bool");
  } else if (dc.hasRumorAlert) {
    if (!["MISLEADING", "UNVERIFIED_DEVELOPING", "VERIFIED"].includes(String(dc.verdict))) {
      errs.push(`debunkCard.verdict:invalid(${String(dc.verdict)})`);
    }
    checkStr("debunkCard.claim", dc.claim, 1, 1000);
    checkStr("debunkCard.factId", dc.factId, 1, 2000);
    checkStr("debunkCard.factEn", dc.factEn, 1, 2000);
  } else {
    if (!["MISLEADING", "UNVERIFIED_DEVELOPING", "VERIFIED", "NOT_APPLICABLE"].includes(String(dc.verdict))) {
      errs.push(`debunkCard.verdict:invalid(${String(dc.verdict)})`);
    }
    checkStr("debunkCard.claim", dc.claim, 0, 1000);
    checkStr("debunkCard.factId", dc.factId, 0, 2000);
    checkStr("debunkCard.factEn", dc.factEn, 0, 2000);
  }

  if (payload.groundingSearchHtml != null && (typeof payload.groundingSearchHtml !== "string" || payload.groundingSearchHtml.length > 32768)) {
    errs.push("groundingSearchHtml:invalid");
  }
  if (payload.manifestSha256 != null && (typeof payload.manifestSha256 !== "string" || !/^[a-f0-9]{64}$/.test(payload.manifestSha256))) {
    errs.push("manifestSha256:invalid");
  }
  if (
    payload.provenanceCode != null &&
    (typeof payload.provenanceCode !== "string" ||
      payload.provenanceCode.length < 14 ||
      payload.provenanceCode.length > 32 ||
      !/^SIGAP-D[0-9]{1,6}-[A-F0-9]{6}$/.test(payload.provenanceCode))
  ) {
    errs.push(`provenanceCode:invalid(${String(payload.provenanceCode)})`);
  }
  checkStr("publishedBy", payload.publishedBy, 1, 128);

  return errs;
}

