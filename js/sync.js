// Google Sheets Sync: Multi-Tab gviz Reader (Lax_DrillsV2) + Apps Script Web App Sync (Development History)

import {
    DRILLS_SHEET_ID,
    DRILL_CATEGORY_TABS,
    ALL_DRILLS_TAB,
    DRILLS_CACHE_KEY,
} from './config.js';
import {
    buildDeterministicDrillId,
    FALLBACK_DRILLS,
    syncLockedWarmupCooldownInPlans,
} from './templates.js';
import { getState, setState } from './state.js';

function parseGvizJson(rawText) {
    const start = rawText.indexOf('{');
    const end = rawText.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) {
        throw new Error('Unexpected Google Sheets gviz response format.');
    }
    return JSON.parse(rawText.slice(start, end + 1));
}

function cellValue(cell) {
    if (!cell) return '';
    if (cell.f !== undefined && cell.f !== null && String(cell.f).trim() !== '') {
        return String(cell.f).trim();
    }
    if (cell.v !== undefined && cell.v !== null) {
        return String(cell.v).trim();
    }
    return '';
}

function mapRowToDrill(cells, colIndex, tabName, lastBlock) {
    const get = (key) => {
        const idx = colIndex[key];
        return idx !== undefined ? cellValue(cells[idx]) : '';
    };

    const text = get('exercise / drill') || get('drill') || get('exercise');
    if (!text) return { drill: null, block: lastBlock };

    const rawBlock = get('block / section') || get('block') || get('section');
    const block = rawBlock || lastBlock || tabName;
    const rawId = get('drill id') || get('id');
    const id = rawId || buildDeterministicDrillId(tabName, text, block);

    return {
        block,
        drill: {
            id,
            category: tabName,
            plan: get('plan / track') || get('plan'),
            position: get('position'),
            day: get('day'),
            theme: get('theme'),
            badge: get('intensity / badge') || get('badge'),
            block: block.replace(/\s+/g, ' ').trim(),
            text,
            sets: get('sets'),
            reps: get('reps'),
            duration: get('duration'),
            restSec: get('rest (sec)') || get('rest'),
            note: get('coaching note') || get('note'),
        },
    };
}

async function fetchSheetTabViaGviz(sheetId, tabName) {
    const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(tabName)}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) {
        throw new Error(`HTTP ${res.status} loading tab "${tabName}"`);
    }
    const text = await res.text();
    const json = parseGvizJson(text);
    const table = json.table;
    if (!table || !Array.isArray(table.cols) || !Array.isArray(table.rows)) {
        return [];
    }

    const colIndex = {};
    table.cols.forEach((c, idx) => {
        const label = String(c.label || '').toLowerCase().trim();
        if (label) colIndex[label] = idx;
    });

    // Some sheets have headers in row 0 when gviz doesn't detect them
    let startRow = 0;
    if (Object.keys(colIndex).length === 0 && table.rows.length > 0) {
        const firstCells = table.rows[0].c || [];
        firstCells.forEach((c, idx) => {
            const label = cellValue(c).toLowerCase();
            if (label) colIndex[label] = idx;
        });
        startRow = 1;
    }

    const drills = [];
    let lastBlock = '';
    for (let i = startRow; i < table.rows.length; i++) {
        const row = table.rows[i];
        if (!row || !Array.isArray(row.c)) continue;
        const { drill, block } = mapRowToDrill(row.c, colIndex, tabName, lastBlock);
        lastBlock = block;
        if (drill) drills.push(drill);
    }
    return drills;
}

export async function syncDrillsFromSheet() {
    const allCollected = [];
    const seenIds = new Set();

    // 1. Read all category tabs from Lax_DrillsV2
    const results = await Promise.allSettled(
        DRILL_CATEGORY_TABS.map((tab) => fetchSheetTabViaGviz(DRILLS_SHEET_ID, tab))
    );

    results.forEach((res) => {
        if (res.status === 'fulfilled') {
            res.value.forEach((drill) => {
                if (!seenIds.has(drill.id)) {
                    seenIds.add(drill.id);
                    allCollected.push(drill);
                }
            });
        }
    });

    // 2. Also check All_Drills if coach populated extra drills there
    try {
        const allDrillsRows = await fetchSheetTabViaGviz(DRILLS_SHEET_ID, ALL_DRILLS_TAB);
        allDrillsRows.forEach((drill) => {
            if (!seenIds.has(drill.id)) {
                seenIds.add(drill.id);
                allCollected.push(drill);
            }
        });
    } catch {
        // Ignore if All_Drills is empty or unreachable
    }

    if (allCollected.length === 0) {
        setState((prev) => ({
            ...prev,
            drills: prev.drills.length > 0 ? prev.drills : [...FALLBACK_DRILLS],
            drillsMeta: {
                ...prev.drillsMeta,
                source: 'builtin',
                lastError: 'No drills found in sheet or offline; using built-in drills.',
            },
        }));
        return { count: getState().drills.length, source: 'builtin' };
    }

    try {
        localStorage.setItem(DRILLS_CACHE_KEY, JSON.stringify(allCollected));
    } catch {
        // Ignore quota errors
    }

    const now = new Date().toISOString();
    setState((prev) => {
        const synced = syncLockedWarmupCooldownInPlans(prev.planSections, prev.planAssignments, allCollected);
        return {
            ...prev,
            drills: allCollected,
            planSections: synced.planSections,
            planAssignments: synced.planAssignments,
            drillsMeta: {
                source: 'google_sheets',
                lastSyncedAt: now,
                lastError: null,
            },
        };
    });

    return { count: allCollected.length, source: 'google_sheets' };
}

export async function pullTeamHistoryFromAppsScript() {
    const { settings } = getState();
    const url = (settings.appsScriptUrl || '').trim();
    if (!url) return { skipped: true };

    const res = await fetch(`${url}?action=getTeamState`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Apps Script HTTP ${res.status}`);
    const data = await res.json();
    if (!data || data.ok === false) {
        throw new Error(data?.error || 'Failed to pull team state');
    }

    setState((prev) => ({
        ...prev,
        athletes: Array.isArray(data.athletes) && data.athletes.length > 0 ? data.athletes : prev.athletes,
        planAssignments: data.planAssignments ? { ...prev.planAssignments, ...data.planAssignments } : prev.planAssignments,
        checkins: data.checkins ? { ...prev.checkins, ...data.checkins } : prev.checkins,
        weekHistory: Array.isArray(data.weekHistory) ? data.weekHistory : prev.weekHistory,
    }));

    return { ok: true };
}

export async function flushPendingMutations() {
    const state = getState();
    const url = (state.settings.appsScriptUrl || '').trim();
    if (!url || state.pendingMutations.length === 0) {
        return { flushed: 0 };
    }

    const batch = [...state.pendingMutations];
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'batch', mutations: batch }),
    });

    if (!res.ok) throw new Error(`Apps Script POST HTTP ${res.status}`);
    const data = await res.json();
    if (data && data.ok === false) {
        throw new Error(data.error || 'Apps Script rejected batch');
    }

    const flushedIds = new Set(batch.map((m) => m.id));
    setState((prev) => ({
        ...prev,
        pendingMutations: prev.pendingMutations.filter((m) => !flushedIds.has(m.id)),
    }));

    return { flushed: batch.length };
}

export async function syncAll() {
    const drillsResult = await syncDrillsFromSheet();
    let historyStatus = 'local-only';
    try {
        await flushPendingMutations();
        const pullRes = await pullTeamHistoryFromAppsScript();
        if (!pullRes.skipped) historyStatus = 'synced';
    } catch (err) {
        historyStatus = `error: ${err.message}`;
    }
    return { drillsResult, historyStatus };
}
