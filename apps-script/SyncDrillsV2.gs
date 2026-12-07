/**
 * Optional Helper Script for Lax_DrillsV2 (1MDRZW09MCcReGr96vGWjCHnLELKNGpifGeZ7mUmrkf8)
 *
 * Install in Lax_DrillsV2 -> Extensions -> Apps Script:
 *   - Auto-fills blank "Drill ID" cells when you add or edit a drill in any category tab.
 *   - Provides a custom menu "Lax Drills v2 -> Rebuild All_Drills" to consolidate all category tabs into All_Drills.
 */

const ALL_DRILLS_TAB = 'All_Drills';
const IGNORED_TABS = new Set(['All_Drills', 'Draft']);

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Lax Drills v2')
    .addItem('Rebuild All_Drills from Category Tabs', 'rebuildAllDrills')
    .toUi();
}

function slugifyId(tabName, drillText) {
  const clean = (s) =>
    String(s || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40);
  return `${clean(tabName)}_${clean(drillText)}`;
}

function findHeaderColumns(sheet) {
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map((h) => String(h || '').trim().toLowerCase());
  const findCol = (names, fallbackIdx) => {
    for (let i = 0; i < names.length; i++) {
      const idx = headers.indexOf(names[i]);
      if (idx !== -1) return idx;
    }
    return fallbackIdx;
  };
  return {
    lastCol,
    idIdx: findCol(['drill id', 'id'], 0),
    blockIdx: findCol(['block / section', 'block', 'section'], 3),
    drillIdx: findCol(['exercise / drill', 'drill', 'exercise'], 4),
  };
}

function onEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  const tabName = sheet.getName();
  if (IGNORED_TABS.has(tabName)) return;

  const row = e.range.getRow();
  if (row < 2) return;

  const cols = findHeaderColumns(sheet);
  const idCell = sheet.getRange(row, cols.idIdx + 1);
  const drillText = String(sheet.getRange(row, cols.drillIdx + 1).getValue() || '').trim();
  if (drillText && !String(idCell.getValue() || '').trim()) {
    idCell.setValue(slugifyId(tabName, drillText));
  }
}

function rebuildAllDrills() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const allSheet = ss.getSheetByName(ALL_DRILLS_TAB);
  if (!allSheet) return;

  const allCols = Math.max(allSheet.getLastColumn(), 10);
  const consolidated = [];
  ss.getSheets().forEach((sheet) => {
    const name = sheet.getName();
    if (IGNORED_TABS.has(name)) return;
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) return;

    const cols = findHeaderColumns(sheet);
    const width = Math.min(cols.lastCol, allCols);
    const rows = sheet.getRange(2, 1, lastRow - 1, width).getValues();
    rows.forEach((r, idx) => {
      const drillText = String(r[cols.drillIdx] || '').trim();
      if (!drillText) return;
      if (!String(r[cols.idIdx] || '').trim()) {
        const newId = slugifyId(name, drillText);
        r[cols.idIdx] = newId;
        sheet.getRange(idx + 2, cols.idIdx + 1).setValue(newId);
      }
      if (!String(r[cols.blockIdx] || '').trim()) {
        r[cols.blockIdx] = name;
      }
      while (r.length < allCols) r.push('');
      consolidated.push(r.slice(0, allCols));
    });
  });

  if (allSheet.getLastRow() > 1) {
    allSheet.getRange(2, 1, allSheet.getLastRow() - 1, allCols).clearContent();
  }
  if (consolidated.length > 0) {
    allSheet.getRange(2, 1, consolidated.length, allCols).setValues(consolidated);
  }
}
