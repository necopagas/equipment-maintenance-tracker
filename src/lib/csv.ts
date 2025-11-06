type Row = Record<string, unknown>;

function toCSVValue(value: unknown) {
  if (value === null || value === undefined) {
    return "";
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  const stringValue = String(value);
  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

function buildCSV(rows: Row[]) {
  if (rows.length === 0) {
    return "";
  }

  const headers = Array.from(
    rows.reduce((fields, row) => {
      Object.keys(row).forEach((key) => fields.add(key));
      return fields;
    }, new Set<string>())
  );

  const headerLine = headers.join(",");
  const lines = rows.map((row) => headers.map((header) => toCSVValue(row[header])).join(","));

  return [headerLine, ...lines].join("\r\n");
}

export function exportToCSV<T extends Row>(data: T[], filename: string) {
  const csvContent = buildCSV(data);
  const normalizedFilename = filename.endsWith(".csv") ? filename : `${filename}.csv`;

  if (typeof window === "undefined") {
    return csvContent;
  }

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", normalizedFilename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return csvContent;
}
