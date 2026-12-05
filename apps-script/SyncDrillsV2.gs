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

function onEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  const tabName = sheet.getName();
  if (IGNORED_TABS.has(tabName)) return;

  const row = e.range.getRow();
  if (row < 2) return;

  const idCell = sheet.getRange(row, 1);
  const drillText = String(sheet.getRange(row, 8).getValue() || '').trim();
  if (drillText && !String(idCell.getValue() || '').trim()) {
    idCell.setValue(slugifyId(tabName, drillText));
  }
}

function rebuildAllDrills() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const allSheet = ss.getSheetByName(ALL_DRILLS_TAB);
  if (!allSheet) return;

  const consolidated = [];
  ss.getSheets().forEach((sheet) => {
    const name = sheet.getName();
    if (IGNORED_TABS.has(name)) return;
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) return;

    const rows = sheet.getRange(2, 1, lastRow - 1, 13).getValues();
    rows.forEach((r, idx) => {
      const drillText = String(r[7] || '').trim();
      if (!drillText) return;
      if (!String(r[0] || '').trim()) {
        const newId = slugifyId(name, drillText);
        r[0] = newId;
        sheet.getRange(idx + 2, 1).setValue(newId);
      }
      if (!String(r[6] || '').trim()) {
        r[6] = name;
      }
      consolidated.push(r);
    });
  });

  if (allSheet.getLastRow() > 1) {
    allSheet.getRange(2, 1, allSheet.getLastRow() - 1, 13).clearContent();
  }
  if (consolidated.length > 0) {
    allSheet.getRange(2, 1, consolidated.length, 13).setValues(consolidated);
  }
}
