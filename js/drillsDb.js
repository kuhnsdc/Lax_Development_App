// Drills Database Connector (Google Sheets + Built-in Fallback)

const DRILLS_DB_CACHE_KEY = 'lax_drills_db_cache_v5';
const DEFAULT_DRILLS_SHEET_ID = '16AKTzsMzp6fi07v2DzBrET1M8-H07Z5KfhfHSHlkBRk';
const DEFAULT_DRILLS_SHEET_NAME = 'All Drills';

const DrillsDB = (() => {
    let drillsCache = [];
    let dbMeta = {
        sheetId: DEFAULT_DRILLS_SHEET_ID,
        sheetName: DEFAULT_DRILLS_SHEET_NAME,
        source: 'builtin', // 'google_sheets' | 'builtin'
        lastSyncedAt: null,
        lastError: null,
    };

    function extractSheetId(input) {
        if (!input) return DEFAULT_DRILLS_SHEET_ID;
        const trimmed = String(input).trim();
        const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
        return match ? match[1] : trimmed;
    }

    function buildBuiltInDrills() {
        const list = [];
        const plans = [
            { plan: 'Attack Dev Plan', position: 'Attack', days: createAttackTemplate() },
            { plan: 'Midfield Two-Way Engine', position: 'Midfield', days: createMidfieldTemplate() },
            { plan: 'Lockdown Defense & Footwork', position: 'Defense', days: createDefenseTemplate() },
            { plan: 'Goalie Reaction & Clearing', position: 'Goalie', days: createGoalieTemplate() },
            { plan: 'Athletic Movement', position: 'All Positions', days: createAthleticMovementDays(4) },
        ];

        plans.forEach(({ plan, position, days }) => {
            days.forEach((day) => {
                day.sections.forEach((sec) => {
                    sec.items.forEach((item) => {
                        list.push({
                            id: `${position.toLowerCase()}_${day.id}_${item.id}`,
                            plan,
                            position,
                            day: day.name,
                            theme: day.theme || '',
                            badge: day.badge || '',
                            block: sec.title,
                            text: item.text,
                            sets: item.sets || '',
                            reps: item.reps || '',
                            duration: item.duration || '',
                            restSec: item.restSec ? String(item.restSec) : '',
                            note: item.note || '',
                        });
                    });
                });
            });
        });

        return list;
    }

    function loadCache() {
        try {
            const raw = localStorage.getItem(DRILLS_DB_CACHE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && parsed.meta) {
                    dbMeta = { ...dbMeta, ...parsed.meta };
                }
                if (parsed && Array.isArray(parsed.drills) && parsed.drills.length > 0) {
                    drillsCache = parsed.drills;
                    return;
                }
            }
        } catch (err) {
            console.warn('Unable to load drills DB cache.', err);
        }

        drillsCache = buildBuiltInDrills();
        dbMeta.source = 'builtin';
    }

    function saveCache() {
        try {
            localStorage.setItem(
                DRILLS_DB_CACHE_KEY,
                JSON.stringify({
                    meta: dbMeta,
                    drills: drillsCache,
                })
            );
        } catch (err) {
            console.warn('Unable to save drills DB cache.', err);
        }
    }

    function parseGvizResponse(responseText) {
        const start = responseText.indexOf('{');
        const end = responseText.lastIndexOf('}');
        if (start === -1 || end === -1 || end <= start) {
            throw new Error('Unexpected response format from Google Sheets.');
        }

        const json = JSON.parse(responseText.slice(start, end + 1));
        if (json.status === 'error') {
            const msg = (json.errors && json.errors[0] && json.errors[0].detailed_message) || 'Google Sheets query error';
            throw new Error(msg);
        }

        const table = json.table;
        if (!table || !Array.isArray(table.cols) || !Array.isArray(table.rows)) {
            throw new Error('Missing table data in Google Sheets response.');
        }

        const headers = table.cols.map((c) => (c.label || c.id || '').trim().toLowerCase());
        const findCol = (candidates, fallbackIdx) => {
            for (const cand of candidates) {
                const idx = headers.findIndex((h) => h.includes(cand));
                if (idx !== -1) return idx;
            }
            return fallbackIdx;
        };

        const idxId = findCol(['drill id', 'id'], 0);
        const idxPlan = findCol(['plan', 'track'], 1);
        const idxPos = findCol(['position'], 2);
        const idxDay = findCol(['day'], 3);
        const idxTheme = findCol(['theme'], 4);
        const idxBadge = findCol(['intensity', 'badge'], 5);
        const idxBlock = findCol(['block', 'section'], 6);
        const idxText = findCol(['exercise / drill', 'exercise'], 7);
        const idxSets = findCol(['sets'], 8);
        const idxReps = findCol(['reps'], 9);
        const idxDur = findCol(['duration'], 10);
        const idxRest = findCol(['rest'], 11);
        const idxNote = findCol(['note'], 12);

        const cellVal = (row, idx) => {
            const cell = row.c && row.c[idx];
            if (!cell || cell.v === null || cell.v === undefined) return '';
            return String(cell.f !== undefined && cell.f !== null ? cell.f : cell.v).trim();
        };

        const parsed = [];
        table.rows.forEach((row, rIdx) => {
            const text = cellVal(row, idxText);
            if (!text || text.toLowerCase() === 'exercise / drill') return;

            const rawBlock = cellVal(row, idxBlock) || 'General';
            const cleanBlock = rawBlock.replace(/^\d{1,2}\s*-\s*\d{1,2}\s*min:\s*/i, '').trim() || rawBlock;

            parsed.push({
                id: cellVal(row, idxId) || `gs_${rIdx}`,
                plan: cellVal(row, idxPlan),
                position: cellVal(row, idxPos) || 'All Positions',
                day: cellVal(row, idxDay),
                theme: cellVal(row, idxTheme),
                badge: cellVal(row, idxBadge),
                block: cleanBlock,
                text,
                sets: cellVal(row, idxSets),
                reps: cellVal(row, idxReps),
                duration: cellVal(row, idxDur),
                restSec: cellVal(row, idxRest),
                note: cellVal(row, idxNote),
            });
        });

        if (parsed.length === 0) {
            throw new Error('No drill rows found in the selected Google Sheet tab.');
        }

        return parsed;
    }

    async function syncFromGoogleSheets(customSheetInput = null) {
        const sheetId = extractSheetId(customSheetInput || dbMeta.sheetId);
        const sheetName = dbMeta.sheetName || DEFAULT_DRILLS_SHEET_NAME;
        dbMeta.sheetId = sheetId;

        const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(sheetName)}&_=${Date.now()}`;

        try {
            const resp = await fetch(url, { mode: 'cors', credentials: 'omit', cache: 'no-store' });
            if (!resp.ok) {
                throw new Error(`HTTP ${resp.status}`);
            }
            const text = await resp.text();
            if (text.trim().startsWith('<!DOCTYPE') || text.includes('accounts.google.com')) {
                throw new Error('Sheet is private. Share as "Anyone with the link (Viewer)" to sync live.');
            }

            const rows = parseGvizResponse(text);
            drillsCache = rows;
            dbMeta.source = 'google_sheets';
            dbMeta.lastSyncedAt = new Date().toISOString();
            dbMeta.lastError = null;
            saveCache();
            return { ok: true, count: rows.length, meta: { ...dbMeta } };
        } catch (err) {
            dbMeta.lastError = err && err.message ? err.message : 'Unable to reach Google Sheet';
            if (drillsCache.length === 0) {
                drillsCache = buildBuiltInDrills();
                dbMeta.source = 'builtin';
            }
            saveCache();
            return { ok: false, error: dbMeta.lastError, count: drillsCache.length, meta: { ...dbMeta } };
        }
    }

    function getAllDrills() {
        if (drillsCache.length === 0) loadCache();
        return drillsCache;
    }

    function getPositions() {
        const all = getAllDrills();
        const set = new Set();
        all.forEach((d) => {
            if (d.position) set.add(d.position);
        });
        const preferredOrder = ['Attack', 'Midfield', 'Defense', 'Goalie', 'All Positions'];
        return Array.from(set).sort((a, b) => {
            const ia = preferredOrder.indexOf(a);
            const ib = preferredOrder.indexOf(b);
            if (ia !== -1 && ib !== -1) return ia - ib;
            if (ia !== -1) return -1;
            if (ib !== -1) return 1;
            return a.localeCompare(b);
        });
    }

    function getBlocksForPosition(position) {
        const all = getAllDrills();
        const set = new Set();
        all.forEach((d) => {
            if (!position || position === 'ALL' || d.position === position) {
                if (d.block) set.add(d.block);
            }
        });
        return Array.from(set);
    }

    function getDrills({ position = 'ALL', block = 'ALL' } = {}) {
        const all = getAllDrills();
        const seen = new Set();
        return all.filter((d) => {
            const posOk = !position || position === 'ALL' || d.position === position;
            const blockOk = !block || block === 'ALL' || d.block === block;
            if (!posOk || !blockOk) return false;
            const dedupeKey = `${d.position}|${d.block}|${d.text}|${d.sets}|${d.reps}`;
            if (seen.has(dedupeKey)) return false;
            seen.add(dedupeKey);
            return true;
        });
    }

    function getMeta() {
        if (drillsCache.length === 0) loadCache();
        return { ...dbMeta, count: drillsCache.length };
    }

    function getSheetUrl() {
        return `https://docs.google.com/spreadsheets/d/${dbMeta.sheetId || DEFAULT_DRILLS_SHEET_ID}/edit`;
    }

    loadCache();

    return {
        getAllDrills,
        getPositions,
        getBlocksForPosition,
        getDrills,
        getMeta,
        getSheetUrl,
        syncFromGoogleSheets,
    };
})();
