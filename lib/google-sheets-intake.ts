import type { InquiryReceipt } from './inquiry-store';
import { neutralizeSpreadsheetFormula } from './security';

export const LINKED_INTAKE_SPREADSHEET_ID =
  '1b65JaldUsGtWFcuLJEB-uZW9hT6NiSV87Fs6DDZiNMs';

export const LINKED_INTAKE_SPREADSHEET_URL = `https://docs.google.com/spreadsheets/d/${LINKED_INTAKE_SPREADSHEET_ID}/edit`;

export const INTAKE_SHEET_HEADERS = [
  'Reference ID',
  'Submitted At',
  'Intake Type',
  'Target Domain',
  'Mandate / Split',
  'Budget / Offer (USD)',
  'Status',
  'Contact Name',
  'Corporate Email',
  'Organization',
  'Notes',
] as const;

export interface SheetTabSummary {
  sheetId: number;
  title: string;
  index: number;
  rowCount: number;
  columnCount: number;
}

export interface SheetMetadataSnapshot {
  spreadsheetId: string;
  spreadsheetTitle: string;
  spreadsheetUrl: string;
  activeTab: string;
  tabs: SheetTabSummary[];
  headers: string[];
  isBlankSheet: boolean;
  previewRows: string[][];
}

const SPREADSHEET_ID_PATTERN = /^[a-zA-Z0-9-_]{10,120}$/;

/**
 * Extracts a Google Spreadsheet ID from either a full Google Sheets URL
 * or a raw spreadsheet ID string. Returns null if invalid.
 */
export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]{10,120})/);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }

  if (SPREADSHEET_ID_PATTERN.test(trimmed)) {
    return trimmed;
  }

  return null;
}

/**
 * Wraps a sheet tab name in single quotes for safe A1 range notation,
 * escaping any embedded single quotes per Google Sheets syntax.
 */
export function quoteSheetTabName(tabName: string): string {
  const clean = tabName.trim();
  const escaped = clean.replace(/'/g, "''");
  return `'${escaped}'`;
}

/**
 * Detects whether row 1 of a sheet contains no non-empty cell values.
 */
export function isHeaderRowEmpty(firstRow?: unknown[]): boolean {
  if (!Array.isArray(firstRow) || firstRow.length === 0) {
    return true;
  }
  return firstRow.every((cell) => String(cell ?? '').trim().length === 0);
}

function deriveEscrowSplitLabel(
  breakdown?: InquiryReceipt['escrowBreakdown']
): string {
  if (!breakdown) return 'split';
  if (breakdown.buyerFeeUsd > 0 && breakdown.sellerFeeUsd === 0) return 'buyer';
  if (breakdown.sellerFeeUsd > 0 && breakdown.buyerFeeUsd === 0) return 'seller';
  return 'split';
}

/**
 * Maps an InquiryReceipt (either an acquisition mandate or a direct domain offer)
 * into a deterministic 11-column row matching INTAKE_SHEET_HEADERS.
 */
export function inquiryReceiptToSheetRow(receipt: InquiryReceipt): string[] {
  const intakeTypeLabel =
    receipt.type === 'offer' ? 'Direct Offer' : 'Mandate Brief';

  const pillarOrSplit =
    receipt.type === 'offer'
      ? deriveEscrowSplitLabel(receipt.escrowBreakdown)
      : receipt.mandateType ?? 'procurement';

  const amountOrBudget =
    receipt.type === 'offer'
      ? receipt.offerAmountUsd != null
        ? String(receipt.offerAmountUsd)
        : ''
      : receipt.budgetRange ?? '';

  return [
    neutralizeSpreadsheetFormula(receipt.referenceId),
    neutralizeSpreadsheetFormula(receipt.createdAt),
    neutralizeSpreadsheetFormula(intakeTypeLabel),
    neutralizeSpreadsheetFormula(receipt.domainName),
    neutralizeSpreadsheetFormula(pillarOrSplit),
    neutralizeSpreadsheetFormula(amountOrBudget),
    neutralizeSpreadsheetFormula(receipt.status),
    neutralizeSpreadsheetFormula(receipt.contactName),
    neutralizeSpreadsheetFormula(receipt.contactEmail),
    neutralizeSpreadsheetFormula(receipt.organization ?? ''),
    neutralizeSpreadsheetFormula(receipt.notes ?? ''),
  ];
}
