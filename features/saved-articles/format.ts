const TIME_ZONE = "Asia/Seoul";

const PARTS = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hourCycle: "h23",
});

function partsOf(date: Date) {
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(PARTS.formatToParts(date).find((part) => part.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour"), minute: get("minute") };
}

/** 저장 시각을 한국 시간으로 적는다. 오늘이면 "오늘", 올해가 아니면 연도를 붙인다. */
export function formatSavedAt(iso: string, now: Date = new Date()): string {
  const at = partsOf(new Date(iso));
  const today = partsOf(now);

  const time = `${at.hour < 12 ? "오전" : "오후"} ${at.hour % 12 || 12}:${String(at.minute).padStart(2, "0")}`;
  if (at.year === today.year && at.month === today.month && at.day === today.day) return `오늘 ${time}`;
  const year = at.year === today.year ? "" : `${at.year}년 `;
  return `${year}${at.month}월 ${at.day}일 ${time}`;
}
