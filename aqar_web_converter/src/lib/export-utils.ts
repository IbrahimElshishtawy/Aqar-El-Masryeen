import * as XLSX from 'xlsx';

export interface ExportColumn {
  header: string;
  key: string;
}

/** Export tabular data to Excel (.xlsx) with RTL sheet direction */
export function exportToExcel(
  filename: string,
  sheetName: string,
  columns: ExportColumn[],
  rows: Record<string, string | number>[]
): void {
  const formattedRows = rows.map((row) => {
    const obj: Record<string, string | number> = {};
    for (const col of columns) {
      obj[col.header] = row[col.key] ?? '';
    }
    return obj;
  });

  const worksheet = XLSX.utils.json_to_sheet(formattedRows);
  worksheet['!views'] = [{ RTL: true }];
  worksheet['!cols'] = columns.map((c) => ({ wch: Math.max(c.header.length + 6, 18) }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

/**
 * Export Arabic RTL report to clean printable PDF via dedicated RTL print window
 * (Native browser PDF rendering preserves full Arabic shaping, ligatures, and RTL tables cleanly)
 */
export function exportToPrintablePdf(params: {
  title: string;
  subtitle?: string;
  summaryItems?: Array<{ label: string; value: string }>;
  columns: ExportColumn[];
  rows: Record<string, string | number>[];
}): void {
  const win = window.open('', '_blank', 'width=1024,height=768');
  if (!win) {
    window.print();
    return;
  }

  const summaryHtml = params.summaryItems?.length
    ? `<div class="summary-grid">
        ${params.summaryItems
          .map(
            (item) =>
              `<div class="summary-card"><div class="label">${escapeHtml(item.label)}</div><div class="val">${escapeHtml(item.value)}</div></div>`
          )
          .join('')}
      </div>`
    : '';

  const headersHtml = params.columns.map((c) => `<th>${escapeHtml(c.header)}</th>`).join('');
  const bodyHtml = params.rows
    .map(
      (row) =>
        `<tr>${params.columns.map((c) => `<td>${escapeHtml(String(row[c.key] ?? '-'))}</td>`).join('')}</tr>`
    )
    .join('');

  win.document.write(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(params.title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
    body { font-family: 'Cairo', sans-serif; color: #0F1D3A; padding: 28px; margin: 0; background: #fff; }
    .header { border-bottom: 3px solid #C5A059; padding-bottom: 14px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
    .brand { font-size: 20px; font-weight: 800; color: #0F1D3A; }
    .sub { font-size: 12px; color: #64748B; margin-top: 4px; }
    .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
    .summary-card { border: 1px solid #E2E8F0; border-radius: 10px; padding: 10px 12px; background: #F8FAFC; }
    .summary-card .label { font-size: 11px; color: #64748B; }
    .summary-card .val { font-size: 15px; font-weight: 800; color: #0F1D3A; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th { background: #0F1D3A; color: #FFFFFF; padding: 9px 8px; text-align: right; font-weight: 700; }
    td { border-bottom: 1px solid #E2E8F0; padding: 8px; text-align: right; }
    tr:nth-child(even) td { background: #F8FAFC; }
    .footer { margin-top: 24px; font-size: 11px; color: #64748B; text-align: center; border-top: 1px solid #E2E8F0; padding-top: 10px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">إعمار المصريين للتسويق العقاري</div>
      <div class="sub">${escapeHtml(params.title)}${params.subtitle ? ` — ${escapeHtml(params.subtitle)}` : ''}</div>
    </div>
    <div class="sub">تاريخ الطباعة: ${new Date().toLocaleDateString('ar-EG')}</div>
  </div>
  ${summaryHtml}
  <table>
    <thead><tr>${headersHtml}</tr></thead>
    <tbody>${bodyHtml || `<tr><td colspan="${params.columns.length}" style="text-align:center;">لا توجد بيانات للعرض</td></tr>`}</tbody>
  </table>
  <div class="footer">تقرير رسمي صادر من النظام المحاسبي لشركة إعمار المصريين للتسويق العقاري</div>
  <script>window.onload = () => { setTimeout(() => { window.print(); }, 400); };</script>
</body>
</html>`);
  win.document.close();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
