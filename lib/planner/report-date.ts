export type ReportDate = {
  dateTime: string;
  label: string;
};

export function formatReportDate(date: Date, timeZone: string): ReportDate {
  const label = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    timeZone,
    year: "numeric",
  }).format(date);
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "2-digit",
    timeZone,
    year: "numeric",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return {
    dateTime: `${value("year")}-${value("month")}-${value("day")}`,
    label,
  };
}
