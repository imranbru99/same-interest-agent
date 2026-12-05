export const HELLO_SENTENCE = "Saved in this app. No message was sent.";

export function singleInterestWord(raw: string) {
  const typed = raw.trim();
  if (!/^[A-Za-z]+$/.test(typed) || typed.length < 2 || typed.length > 32) return null;
  return { typed, normalized: typed.toLowerCase() };
}

export function namesFromField(value: string) {
  return value
    .split("\n")
    .map((name) => name.trim())
    .filter(Boolean);
}

export function fileNames(names: string[]) {
  return [...names].sort((left, right) => left.localeCompare(right, "en")).join("\n");
}

export function otherMemberNames(
  ticket: { id: string; normalizedWord: string },
  roster: Array<{ id: string; normalizedWord: string; name: string }>,
) {
  const names = roster
    .filter((row) => row.id !== ticket.id && row.normalizedWord === ticket.normalizedWord)
    .map((row) => row.name.trim())
    .filter(Boolean);
  return fileNames(names);
}

export function statusLabel(status: string) {
  if (status === "filed") return "Filed";
  return "Waiting";
}
