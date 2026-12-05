import { formatDay } from "@/lib/format";
import { namesFromField } from "@/lib/words";

export function csvEscape(value: string | number | boolean | null | undefined) {
  const text = value == null ? "" : String(value);
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCsv(rows: Array<Array<string | number | boolean | null | undefined>>) {
  return rows.map((row) => row.map((cell) => csvEscape(cell)).join(",")).join("\r\n");
}

export function ticketsToCsv(rows: Array<{ pinnedOn: Date; typedWord: string; namesFiled: string }>) {
  const lines = [
    ["date", "word", "names"],
    ...rows.map((row) => [formatDay(row.pinnedOn), row.typedWord, namesFromField(row.namesFiled).join(" | ")]),
  ];
  return `\uFEFF${toCsv(lines)}`;
}
