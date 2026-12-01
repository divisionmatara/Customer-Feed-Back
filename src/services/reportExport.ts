import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import * as XLSX from 'xlsx';
import { RATING_LABELS } from '../constants/gasCode';
import {
  BRANCH_TRANSLATIONS,
  RATING_TRANSLATIONS,
  translateTaskValue,
  translateValue,
  UI_TRANSLATIONS,
  VISIT_COUNT_TRANSLATIONS,
} from '../i18n/translations';
import { FeedbackRecord, LanguageCode } from '../types/feedback';

export interface ExportSummaryPayload {
  lang: LanguageCode;
  periodLabel: string;
  total: number;
  averageQuality: number;
  averageStaff: number;
  satisfactionRate: number;
  branchCount: number;
  branchRanking: Array<{
    branch: string;
    quality: number;
    staff: number;
    count: number;
  }>;
  lowRatingReasons: Array<[string, number]>;
  records: FeedbackRecord[];
  filenameSuffix: string;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportDashboardToExcel(payload: ExportSummaryPayload): void {
  const { lang, periodLabel, records, branchRanking, lowRatingReasons } = payload;
  const t = UI_TRANSLATIONS[lang];

  const wb = XLSX.utils.book_new();

  // Sheet 1: Summary & Rating Distribution
  const summaryRows: Array<Array<string | number>> = [
    [t.brandTitle],
    [t.dashTitle],
    ['Period', periodLabel],
    ['Generated At', new Date().toLocaleString()],
    [],
    [t.dashKpiTotal, payload.total],
    [t.dashKpiAvgQuality, Number(payload.averageQuality.toFixed(2))],
    [t.dashKpiAvgStaff, Number(payload.averageStaff.toFixed(2))],
    [t.dashKpiSatisfactionRate, `${payload.satisfactionRate.toFixed(1)}%`],
    [t.dashKpiBranches, payload.branchCount],
    [],
    ['Rating Tier', t.dashQualityLabel, t.dashStaffLabel],
    ...RATING_LABELS.map((label) => {
      const qCount = records.filter((r) => r.quality === label).length;
      const sCount = records.filter((r) => r.staff === label).length;
      return [translateValue(label, RATING_TRANSLATIONS, lang), qCount, sCount];
    }),
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

  // Sheet 2: Branch Ranking
  const rankingRows: Array<Array<string | number>> = [
    [t.colIndex, t.colBranch, t.colAvgQuality, t.colAvgStaff, t.colCount],
    ...branchRanking.map((item, idx) => [
      idx + 1,
      translateValue(item.branch, BRANCH_TRANSLATIONS, lang),
      Number(item.quality.toFixed(2)),
      Number(item.staff.toFixed(2)),
      item.count,
    ]),
  ];
  const wsRanking = XLSX.utils.aoa_to_sheet(rankingRows);
  XLSX.utils.book_append_sheet(wb, wsRanking, 'Branch Ranking');

  // Sheet 3: Low Rating Reasons
  const reasonRows: Array<Array<string | number>> = [
    [t.colReason, t.colCount],
    ...(lowRatingReasons.length ? lowRatingReasons : [[t.dashNoLowReasons, 0]]),
  ];
  const wsReasons = XLSX.utils.aoa_to_sheet(reasonRows);
  XLSX.utils.book_append_sheet(wb, wsReasons, 'Low Rating Reasons');

  // Sheet 4: Full Feedback Records
  const recordRows: Array<Array<string | number>> = [
    [
      t.colIndex,
      t.colTimestamp,
      t.colBranch,
      t.colTask,
      t.colVisits,
      t.colQuality,
      t.colReason,
      t.colStaff,
      t.colSuggestions,
      t.colName,
      t.colPhone,
    ],
    ...records.map((rec, idx) => [
      idx + 1,
      rec.timestamp,
      translateValue(rec.branch, BRANCH_TRANSLATIONS, lang),
      translateTaskValue(rec.task, lang),
      translateValue(rec.visitCount, VISIT_COUNT_TRANSLATIONS, lang),
      translateValue(rec.quality, RATING_TRANSLATIONS, lang),
      rec.reason,
      translateValue(rec.staff, RATING_TRANSLATIONS, lang),
      rec.suggestions,
      rec.customerName,
      rec.contactNumber,
    ]),
  ];
  const wsRecords = XLSX.utils.aoa_to_sheet(recordRows);
  XLSX.utils.book_append_sheet(wb, wsRecords, 'Feedback Records');

  const arrayBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([arrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerBlobDownload(blob, `matara-feedback-${payload.filenameSuffix}.xlsx`);
}

function makeHeaderCell(text: string): TableCell {
  return new TableCell({
    shading: { fill: 'E2E8F0' },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
      left: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
      right: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
    },
    children: [
      new Paragraph({
        children: [new TextRun({ text, bold: true, size: 18 })],
      }),
    ],
  });
}

function makeBodyCell(text: string, alignRight = false): TableCell {
  return new TableCell({
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
      left: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
      right: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
    },
    children: [
      new Paragraph({
        alignment: alignRight ? AlignmentType.RIGHT : AlignmentType.LEFT,
        children: [new TextRun({ text: text || '—', size: 18 })],
      }),
    ],
  });
}

export async function exportDashboardToWord(
  payload: ExportSummaryPayload
): Promise<void> {
  const { lang, periodLabel, records, branchRanking, lowRatingReasons } = payload;
  const t = UI_TRANSLATIONS[lang];

  const kpiTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          makeHeaderCell(t.dashKpiTotal),
          makeHeaderCell(t.dashKpiAvgQuality),
          makeHeaderCell(t.dashKpiAvgStaff),
          makeHeaderCell(t.dashKpiSatisfactionRate),
          makeHeaderCell(t.dashKpiBranches),
        ],
      }),
      new TableRow({
        children: [
          makeBodyCell(payload.total.toLocaleString('en-US')),
          makeBodyCell(`${payload.averageQuality.toFixed(2)} / 5.0`),
          makeBodyCell(`${payload.averageStaff.toFixed(2)} / 5.0`),
          makeBodyCell(`${payload.satisfactionRate.toFixed(1)}%`),
          makeBodyCell(payload.branchCount.toLocaleString('en-US')),
        ],
      }),
    ],
  });

  const rankingTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          makeHeaderCell(t.colIndex),
          makeHeaderCell(t.colBranch),
          makeHeaderCell(t.colAvgQuality),
          makeHeaderCell(t.colAvgStaff),
          makeHeaderCell(t.colCount),
        ],
      }),
      ...branchRanking.map(
        (item, idx) =>
          new TableRow({
            children: [
              makeBodyCell(String(idx + 1)),
              makeBodyCell(translateValue(item.branch, BRANCH_TRANSLATIONS, lang)),
              makeBodyCell(`${item.quality.toFixed(2)} / 5`, true),
              makeBodyCell(`${item.staff.toFixed(2)} / 5`, true),
              makeBodyCell(String(item.count), true),
            ],
          })
      ),
    ],
  });

  const reasonTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [makeHeaderCell(t.colReason), makeHeaderCell(t.colCount)],
      }),
      ...(lowRatingReasons.length
        ? lowRatingReasons.map(
            ([reasonText, cnt]) =>
              new TableRow({
                children: [makeBodyCell(reasonText), makeBodyCell(String(cnt), true)],
              })
          )
        : [
            new TableRow({
              children: [makeBodyCell(t.dashNoLowReasons), makeBodyCell('0', true)],
            }),
          ]),
    ],
  });

  const detailTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          makeHeaderCell(t.colIndex),
          makeHeaderCell(t.colTimestamp),
          makeHeaderCell(t.colBranch),
          makeHeaderCell(t.colTask),
          makeHeaderCell(t.colQuality),
          makeHeaderCell(t.colStaff),
          makeHeaderCell(t.colName),
        ],
      }),
      ...records.slice(0, 200).map(
        (rec, idx) =>
          new TableRow({
            children: [
              makeBodyCell(String(idx + 1)),
              makeBodyCell(rec.timestamp),
              makeBodyCell(translateValue(rec.branch, BRANCH_TRANSLATIONS, lang)),
              makeBodyCell(translateTaskValue(rec.task, lang)),
              makeBodyCell(translateValue(rec.quality, RATING_TRANSLATIONS, lang)),
              makeBodyCell(translateValue(rec.staff, RATING_TRANSLATIONS, lang)),
              makeBodyCell(rec.customerName),
            ],
          })
      ),
    ],
  });

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            children: [new TextRun({ text: t.brandTitle, bold: true })],
          }),
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            children: [new TextRun({ text: t.dashTitle })],
          }),
          new Paragraph({
            spacing: { after: 240 },
            children: [
              new TextRun({
                text: `${periodLabel} · ${new Date().toLocaleString()}`,
                size: 20,
                color: '475569',
              }),
            ],
          }),
          kpiTable,
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 320, after: 140 },
            children: [new TextRun({ text: t.dashRankingTitle })],
          }),
          rankingTable,
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 320, after: 140 },
            children: [new TextRun({ text: t.dashLowReasonsTitle })],
          }),
          reasonTable,
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 320, after: 140 },
            children: [new TextRun({ text: t.dashTableTitle })],
          }),
          detailTable,
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  triggerBlobDownload(blob, `matara-feedback-${payload.filenameSuffix}.docx`);
}
