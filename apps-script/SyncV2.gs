/**
 * Lax Performance Hub v2 — Development History Two-Way Sync Web App
 *
 * Install in the "Development History" Google Sheet (1cdjYLvLziC1EPjka_Rr6ceEzIP8Nu-cCkdKLdjKzpFw):
 *   1. Open Extensions -> Apps Script
 *   2. Paste this file into Code.gs and Save
 *   3. Click Deploy -> New deployment -> Web app
 *      - Execute as: Me
 *      - Who has access: Anyone
 *   4. Copy the Web App URL into v2 Coach Mode -> Archive & Sync -> Apps Script Web App URL
 */

const TABS = {
  athletes: {
    name: 'Athletes',
    headers: ['AthleteID', 'Name', 'Position', 'Color', 'PIN', 'AthleticDays', 'XP', 'Streak', 'BestStreak', 'LastWorkoutDate', 'BadgesJSON'],
  },
  plans: {
    name: 'PlanAssignments',
    headers: ['Target', 'DayID', 'DrillIDsJSON', 'UpdatedAt'],
  },
  logs: {
    name: 'WorkoutLogs',
    headers: ['Timestamp', 'AthleteID', 'AthleteName', 'DateKey', 'DayID', 'DrillID', 'Completed', 'XPDelta', 'TotalXP'],
  },
  checkins: {
    name: 'Checkins',
    headers: ['Timestamp', 'AthleteID', 'AthleteName', 'DateKey', 'KneeSoreness', 'Energy', 'RPE', 'Note'],
  },
  archive: {
    name: 'WeekArchive',
    headers: ['ArchiveID', 'ArchivedAt', 'Label', 'SummaryJSON'],
  },
};

function ensureTab(ss, def) {
  let sheet = ss.getSheetByName(def.name);
  if (!sheet) {
    sheet = ss.insertSheet(def.name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, def.headers.length).setValues([def.headers]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const athSheet = ensureTab(ss, TABS.athletes);
    const planSheet = ensureTab(ss, TABS.plans);
    const chkSheet = ensureTab(ss, TABS.checkins);
    const arcSheet = ensureTab(ss, TABS.archive);

    const athletes = readRows(athSheet).map((r) => ({
      id: String(r[0] || ''),
      name: String(r[1] || ''),
      position: String(r[2] || 'Attack'),
      color: String(r[3] || 'emerald'),
      pin: String(r[4] || ''),
      athleticDays: Number(r[5]) || 0,
      xp: Number(r[6]) || 0,
      streak: Number(r[7]) || 0,
      bestStreak: Number(r[8]) || 0,
      lastWorkoutDate: String(r[9] || ''),
      badges: safeJsonParse(r[10], []),
    })).filter((a) => a.id && a.name);

    const planAssignments = { default: {}, byPosition: {}, byAthlete: {} };
    readRows(planSheet).forEach((r) => {
      const target = String(r[0] || '');
      const dayId = String(r[1] || '');
      const ids = safeJsonParse(r[2], []);
      if (!target || !dayId) return;
      if (target === 'default') planAssignments.default[dayId] = ids;
      else if (target.startsWith('pos:')) {
        const pos = target.slice(4);
        planAssignments.byPosition[pos] = planAssignments.byPosition[pos] || {};
        planAssignments.byPosition[pos][dayId] = ids;
      } else if (target.startsWith('ath:')) {
        const athId = target.slice(4);
        planAssignments.byAthlete[athId] = planAssignments.byAthlete[athId] || {};
        planAssignments.byAthlete[athId][dayId] = ids;
      }
    });

    const checkins = {};
    readRows(chkSheet).forEach((r) => {
      const athId = String(r[1] || '');
      const dateKey = String(r[3] || '');
      if (!athId || !dateKey) return;
      checkins[athId] = checkins[athId] || {};
      checkins[athId][dateKey] = {
        kneeSoreness: Number(r[4]) || 1,
        energy: Number(r[5]) || 4,
        rpe: Number(r[6]) || 6,
        note: String(r[7] || ''),
        updatedAt: String(r[0] || ''),
      };
    });

    const weekHistory = readRows(arcSheet).map((r) => ({
      id: String(r[0] || ''),
      archivedAt: String(r[1] || ''),
      label: String(r[2] || ''),
      summary: safeJsonParse(r[3], []),
    })).filter((w) => w.id);

    return jsonOut({ ok: true, athletes, planAssignments, checkins, weekHistory });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const mutations = body.action === 'batch' && Array.isArray(body.mutations)
      ? body.mutations
      : [{ action: body.action, payload: body.payload }];

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const athSheet = ensureTab(ss, TABS.athletes);
    const planSheet = ensureTab(ss, TABS.plans);
    const logSheet = ensureTab(ss, TABS.logs);
    const chkSheet = ensureTab(ss, TABS.checkins);
    const arcSheet = ensureTab(ss, TABS.archive);

    mutations.forEach((m) => {
      const p = m.payload || {};
      if (m.action === 'logDrill') {
        logSheet.appendRow([
          new Date().toISOString(),
          p.athleteId || '',
          p.athleteName || '',
          p.dateKey || '',
          p.dayId || '',
          p.drillId || '',
          Boolean(p.completed),
          Number(p.xpDelta) || 0,
          Number(p.totalXp) || 0,
        ]);
        updateAthleteStats(athSheet, p);
      } else if (m.action === 'saveCheckin') {
        chkSheet.appendRow([
          new Date().toISOString(),
          p.athleteId || '',
          p.athleteName || '',
          p.dateKey || '',
          Number(p.kneeSoreness) || 1,
          Number(p.energy) || 4,
          Number(p.rpe) || 6,
          p.note || '',
        ]);
        updateAthleteStats(athSheet, p);
      } else if (m.action === 'upsertAthlete') {
        upsertRowByKey(athSheet, 0, p.id, [
          p.id,
          p.name || '',
          p.position || 'Attack',
          p.color || 'emerald',
          p.pin || '',
          Number(p.athleticDays) || 0,
          Number(p.xp) || 0,
          Number(p.streak) || 0,
          Number(p.bestStreak) || 0,
          p.lastWorkoutDate || '',
          JSON.stringify(p.badges || []),
        ]);
      } else if (m.action === 'savePlanAssignment') {
        upsertPlanRow(planSheet, p.target, p.dayId, JSON.stringify(p.drillIds || []));
      } else if (m.action === 'archiveWeek') {
        arcSheet.appendRow([
          p.id || '',
          p.archivedAt || new Date().toISOString(),
          p.label || '',
          JSON.stringify(p.summary || []),
        ]);
      }
    });

    return jsonOut({ ok: true, processed: mutations.length });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function readRows(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
}

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function updateAthleteStats(athSheet, p) {
  if (!p.athleteId) return;
  const rows = readRows(athSheet);
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === String(p.athleteId)) {
      const rowNum = i + 2;
      if (p.totalXp !== undefined) athSheet.getRange(rowNum, 7).setValue(Number(p.totalXp));
      if (p.streak !== undefined) athSheet.getRange(rowNum, 8).setValue(Number(p.streak));
      if (p.badges !== undefined) athSheet.getRange(rowNum, 11).setValue(JSON.stringify(p.badges));
      if (p.dateKey) athSheet.getRange(rowNum, 10).setValue(String(p.dateKey));
      return;
    }
  }
}

function upsertRowByKey(sheet, keyColIdx, keyVal, rowValues) {
  const rows = readRows(sheet);
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][keyColIdx]) === String(keyVal)) {
      sheet.getRange(i + 2, 1, 1, rowValues.length).setValues([rowValues]);
      return;
    }
  }
  sheet.appendRow(rowValues);
}

function upsertPlanRow(sheet, target, dayId, jsonIds) {
  const rows = readRows(sheet);
  const now = new Date().toISOString();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === String(target) && String(rows[i][1]) === String(dayId)) {
      sheet.getRange(i + 2, 1, 1, 4).setValues([[target, dayId, jsonIds, now]]);
      return;
    }
  }
  sheet.appendRow([target, dayId, jsonIds, now]);
}
