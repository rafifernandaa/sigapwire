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
