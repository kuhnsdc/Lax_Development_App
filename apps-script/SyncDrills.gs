/**
 * Two-Way Sync for Lax Performance Hub Drills Database
 *
 * Install in your Google Sheet:
 *   1. Open Extensions -> Apps Script
 *   2. Replace any code in Code.gs with this file and Save
 *   3. Reload the Google Sheet (no extra OAuth setup needed for onEdit)
 *
 * Behavior:
 *   - Adding/editing a drill on any Block/Section sheet automatically syncs it to "All Drills"
 *     (and auto-fills Block/Section and the acronym Drill ID if blank).
 *   - Adding/editing a drill on "All Drills" automatically syncs it to the matching
 *     Block/Section sheet (creating the sheet if it does not exist yet).
 */

const ALL_DRILLS_SHEET = 'All Drills';
const IGNORED_SHEETS = new Set(['Warm-Up & Cool-Down', 'Athletic Movement']);
const HEADERS = [
  'Drill ID',
  'Plan / Track',
  'Position',
  'Day',
  'Theme',
  'Intensity / Badge',
  'Block / Section',
  'Exercise / Drill',
  'Sets',
  'Reps',
  'Duration',
  'Rest (sec)',
  'Coaching Note',
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Lax Drills DB')
    .addItem('Sync All Drills -> Section Sheets', 'syncAllDrillsToSectionSheets')
    .addToUi();
}

function getBlockAcronym(block) {
  const name = String(block || '').trim();
  if (name === 'Stick Work & 8M Power Shooting') return 'SW8MPSH';
  if (name === 'Stick Work & 8M Power Sweep') return 'SW8MPSW';

  const stopWords = new Set(['of', 'to', 'and', 'on', 'the', 'in']);
  const words = name
    .replace(/&/g, ' ')
    .replace(/-/g, ' ')
    .split(/\s+/)
    .filter((w) => w && !stopWords.has(w.toLowerCase()));

  return words
    .map((w) => {
      const numMatch = w.match(/^(\d+[a-zA-Z]?)/);
      return numMatch ? numMatch[1].toUpperCase() : w.charAt(0).toUpperCase();
    })
    .join('');
}

function generateNextDrillId(allSheet, block) {
  const acr = getBlockAcronym(block) || 'DRILL';
  const lastRow = allSheet.getLastRow();
  let maxNum = 0;

  if (lastRow >= 2) {
    const ids = allSheet.getRange(2, 1, lastRow - 1, 1).getValues();
    const prefix = acr + '_';
    for (let i = 0; i < ids.length; i++) {
      const val = String(ids[i][0] || '').trim();
      if (val.startsWith(prefix)) {
        const n = parseInt(val.slice(prefix.length), 10);
        if (!isNaN(n) && n > maxNum) maxNum = n;
      }
    }
  }

  return `${acr}_${maxNum + 1}`;
}

function findRowByDrillId(sheet, drillId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2 || !drillId) return -1;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  const target = String(drillId).trim();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || '').trim() === target) {
      return i + 2;
    }
  }
  return -1;
}

function ensureSectionSheet(ss, blockName) {
  let sheet = ss.getSheetByName(blockName);
  if (!sheet) {
    sheet = ss.insertSheet(blockName);
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
  } else if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function upsertRowByDrillId(targetSheet, rowValues) {
  const drillId = rowValues[0];
  const existingRow = findRowByDrillId(targetSheet, drillId);
  if (existingRow !== -1) {
    targetSheet.getRange(existingRow, 1, 1, HEADERS.length).setValues([rowValues]);
  } else {
    targetSheet.appendRow(rowValues);
  }
}

function onEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  const sheetName = sheet.getName();
  const rowIdx = e.range.getRow();

  if (rowIdx <= 1 || IGNORED_SHEETS.has(sheetName)) return;

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;

  try {
    const ss = e.source;
    const allSheet = ss.getSheetByName(ALL_DRILLS_SHEET);
    if (!allSheet) return;

    const rowValues = sheet.getRange(rowIdx, 1, 1, HEADERS.length).getValues()[0];
    const drillText = String(rowValues[7] || '').trim();

    if (sheetName === ALL_DRILLS_SHEET) {
      const block = String(rowValues[6] || '').trim();
      if (!block || !drillText) return;

      if (!String(rowValues[0] || '').trim()) {
        rowValues[0] = generateNextDrillId(allSheet, block);
        allSheet.getRange(rowIdx, 1).setValue(rowValues[0]);
      }

      const targetSheet = ensureSectionSheet(ss, block);
      upsertRowByDrillId(targetSheet, rowValues);
    } else {
      // Edited a Block / Section sheet
      if (!String(rowValues[6] || '').trim()) {
        rowValues[6] = sheetName;
        sheet.getRange(rowIdx, 7).setValue(sheetName);
      }
      if (!drillText) return;

      const block = String(rowValues[6]).trim();
      if (!String(rowValues[0] || '').trim()) {
        rowValues[0] = generateNextDrillId(allSheet, block);
        sheet.getRange(rowIdx, 1).setValue(rowValues[0]);
      }

      upsertRowByDrillId(allSheet, rowValues);
    }
  } finally {
    lock.releaseLock();
  }
}

function syncAllDrillsToSectionSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const allSheet = ss.getSheetByName(ALL_DRILLS_SHEET);
  if (!allSheet || allSheet.getLastRow() < 2) return;

  const rows = allSheet.getRange(2, 1, allSheet.getLastRow() - 1, HEADERS.length).getValues();
  rows.forEach((row, idx) => {
    const block = String(row[6] || '').trim();
    const drillText = String(row[7] || '').trim();
    if (!block || !drillText) return;

    if (!String(row[0] || '').trim()) {
      row[0] = generateNextDrillId(allSheet, block);
      allSheet.getRange(idx + 2, 1).setValue(row[0]);
    }
    const targetSheet = ensureSectionSheet(ss, block);
    upsertRowByDrillId(targetSheet, row);
  });

  SpreadsheetApp.getUi().alert('All Drills synced to Block / Section sheets.');
}
