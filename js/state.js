// Local-First State Store with Offline Mutation Queue

import { STORAGE_KEY, DEFAULT_COACH_PIN } from './config.js';
import {
    DEFAULT_ATHLETES,
    FALLBACK_DRILLS,
    buildDefaultPlanAssignments,
    buildDefaultPlanSections,
    createDefaultWarmupCooldownSections,
    syncLockedWarmupCooldownInPlans,
} from './templates.js';

const listeners = new Set();

export function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function getDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export function getCurrentDayId(date = new Date()) {
    const dayIdx = date.getDay(); // 0=Sun..6=Sat
    const map = { 1: 'monday', 2: 'tuesday', 3: 'wednesday', 4: 'thursday', 5: 'friday' };
    return map[dayIdx] || 'monday';
}

function createInitialState() {
    const drills = [...FALLBACK_DRILLS];
    return {
        version: 2,
        session: {
            mode: 'auth', // 'auth' | 'athlete' | 'coach'
            activeTab: 'workouts', // 'workouts' | 'leaderboard' | 'warmup' | 'coach'
            activeAthleteId: null,
            selectedDayId: getCurrentDayId(),
            playerMode: 'checklist', // 'checklist' | 'focus'
            focusIndex: 0,
            unlockedCoach: false,
        },
        settings: {
            coachPin: DEFAULT_COACH_PIN,
            appsScriptUrl: '',
            soundEnabled: true,
        },
        athletes: structuredClone(DEFAULT_ATHLETES),
        drills,
        drillsMeta: {
            source: 'builtin',
            lastSyncedAt: null,
            lastError: null,
        },
        // Global default schedule + per-position or per-athlete overrides:
        // planAssignments.default[dayId] = [drillId, ...]
        // planAssignments.byPosition[position][dayId] = [drillId, ...]
        // planAssignments.byAthlete[athleteId][dayId] = [drillId, ...]
        planAssignments: {
            default: buildDefaultPlanAssignments(drills),
            byPosition: {},
            byAthlete: {},
        },
        // Section-based plan structure with Theme metadata:
        // planSections.default[dayId] = [{ id, title, theme, category, drillIds: [...] }, ...]
        planSections: {
            default: buildDefaultPlanSections(drills),
            byPosition: {},
            byAthlete: {},
        },
        // progress[athleteId][dateKey][drillId] = { completedAt, xpAwarded }
        progress: {},
        // warmupLogs[athleteId][dateKey] = true
        warmupLogs: {},
        // checkins[athleteId][dateKey] = { kneeSoreness, energy, rpe, note, updatedAt }
        checkins: {},
        // weekHistory: [{ id, archivedAt, label, summary: [...] }]
        weekHistory: [],
        // pendingMutations: [{ id, action, payload, createdAt }]
        pendingMutations: [],
    };
}

function loadState() {
    const fallback = createInitialState();
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return fallback;

        const parsedSource = parsed.drillsMeta?.source || 'builtin';
        const hasStalePre = Array.isArray(parsed.drills) && parsed.drills.some((d) => d.id === 'Pre_01' && d.text === 'Couch stretch');
        const hasLegacyAm = Array.isArray(parsed.drills) && parsed.drills.some((d) => d.category === 'Athletic Movement');
        const drills =
            Array.isArray(parsed.drills) &&
            parsed.drills.length > 0 &&
            !(parsedSource === 'builtin' && (parsed.drills.length < fallback.drills.length || hasStalePre || hasLegacyAm))
                ? parsed.drills
                : fallback.drills;
        const planAssignments = {
            ...fallback.planAssignments,
            ...(parsed.planAssignments || {}),
        };
        const rawPlanSections = parsed.planSections
            ? {
                  ...fallback.planSections,
                  ...parsed.planSections,
              }
            : hydratePlanSectionsFromAssignments(planAssignments, drills);
        const syncedPlans = syncLockedWarmupCooldownInPlans(rawPlanSections, planAssignments, drills);

        return {
            ...fallback,
            ...parsed,
            session: {
                ...fallback.session,
                ...(parsed.session || {}),
                unlockedCoach: false, // require Coach PIN per session
            },
            settings: { ...fallback.settings, ...(parsed.settings || {}) },
            athletes: Array.isArray(parsed.athletes) && parsed.athletes.length > 0 ? parsed.athletes : fallback.athletes,
            drills,
            drillsMeta: { ...fallback.drillsMeta, ...(parsed.drillsMeta || {}) },
            planAssignments: syncedPlans.planAssignments,
            planSections: syncedPlans.planSections,
            progress: parsed.progress || {},
            warmupLogs: parsed.warmupLogs || {},
            checkins: parsed.checkins || {},
            weekHistory: Array.isArray(parsed.weekHistory) ? parsed.weekHistory : [],
            pendingMutations: Array.isArray(parsed.pendingMutations) ? parsed.pendingMutations : [],
        };
    } catch {
        return fallback;
    }
}

let state = loadState();

export function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
        console.warn('Failed to persist state:', err);
    }
}

export function getState() {
    return state;
}

export function setState(updater, { persist = true, notify = true } = {}) {
    const next = typeof updater === 'function' ? updater(state) : { ...state, ...updater };
    state = next;
    if (persist) saveState();
    if (notify) {
        listeners.forEach((fn) => {
            try {
                fn(state);
            } catch (err) {
                console.error('State listener error:', err);
            }
        });
    }
    return state;
}

export function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

export function getActiveAthlete(s = state) {
    if (!s.session.activeAthleteId) return null;
    return s.athletes.find((a) => a.id === s.session.activeAthleteId) || null;
}

export function enqueueMutation(action, payload) {
    const item = {
        id: `mut_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        action,
        payload,
        createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
        ...prev,
        pendingMutations: [...prev.pendingMutations, item],
    }));
    return item;
}

export function sectionsFromDrillIds(drillIds, drills, { includeDefaultWarmupCooldown = true } = {}) {
    const byId = new Map(drills.map((d) => [d.id, d]));
    const groups = [];
    const groupMap = new Map();

    (drillIds || []).forEach((id) => {
        const d = byId.get(id);
        if (!d) return;
        const title = d.block || d.category || 'Drills';
        const theme = d.theme || '';
        const key = `${title}::${theme}`;
        if (!groupMap.has(key)) {
            const sec = {
                id: `sec_${groups.length}_${Date.now().toString(36)}`,
                title,
                theme,
                category: d.category || '',
                drillIds: [],
            };
            groupMap.set(key, sec);
            groups.push(sec);
        }
        groupMap.get(key).drillIds.push(d.id);
    });

    if (includeDefaultWarmupCooldown) {
        const { warmup, cooldown } = createDefaultWarmupCooldownSections(drills);
        const hasWarmup = groups.some((g) => /warm-?up|pre-workout/i.test(`${g.title} ${g.theme}`));
        const hasCooldown = groups.some((g) => /cool-?down|post-workout/i.test(`${g.title} ${g.theme}`));
        if (!hasWarmup && warmup.drillIds.length > 0) groups.unshift(warmup);
        if (!hasCooldown && cooldown.drillIds.length > 0) groups.push(cooldown);
    }

    return groups;
}

function hydratePlanSectionsFromAssignments(planAssignments, drills) {
    const convertMap = (dayMap) => {
        const out = {};
        Object.entries(dayMap || {}).forEach(([dayId, ids]) => {
            const sections = sectionsFromDrillIds(ids, drills, { includeDefaultWarmupCooldown: true });
            out[dayId] = sections;
            dayMap[dayId] = sections.flatMap((s) => s.drillIds);
        });
        return out;
    };

    const byPosition = {};
    Object.entries(planAssignments.byPosition || {}).forEach(([pos, dayMap]) => {
        byPosition[pos] = convertMap(dayMap);
    });
    const byAthlete = {};
    Object.entries(planAssignments.byAthlete || {}).forEach(([athId, dayMap]) => {
        byAthlete[athId] = convertMap(dayMap);
    });

    return {
        default: convertMap(planAssignments.default || {}),
        byPosition,
        byAthlete,
    };
}

function resolveDrillsFromSectionsOrIds(sections, ids, byId) {
    if (Array.isArray(sections) && sections.length > 0) {
        const out = [];
        sections.forEach((sec) => {
            (sec.drillIds || []).forEach((id) => {
                const d = byId.get(id);
                if (d) {
                    out.push({
                        ...d,
                        block: sec.title || d.block,
                        theme: sec.theme || d.theme,
                    });
                }
            });
        });
        if (out.length > 0) return out;
    }
    return (ids || []).map((id) => byId.get(id)).filter(Boolean);
}

export function getDayDrillsForAthlete(athlete, dayId, s = state) {
    if (!athlete) return [];
    const byId = new Map(s.drills.map((d) => [d.id, d]));

    // 1. Explicit athlete override
    const athleteIds = s.planAssignments?.byAthlete?.[athlete.id]?.[dayId];
    const athleteSections = s.planSections?.byAthlete?.[athlete.id]?.[dayId];
    if ((Array.isArray(athleteIds) && athleteIds.length > 0) || (Array.isArray(athleteSections) && athleteSections.some((sec) => sec.drillIds?.length > 0))) {
        return resolveDrillsFromSectionsOrIds(athleteSections, athleteIds, byId);
    }

    // 2. Position override
    const posIds = s.planAssignments?.byPosition?.[athlete.position]?.[dayId];
    const posSections = s.planSections?.byPosition?.[athlete.position]?.[dayId];
    if ((Array.isArray(posIds) && posIds.length > 0) || (Array.isArray(posSections) && posSections.some((sec) => sec.drillIds?.length > 0))) {
        return resolveDrillsFromSectionsOrIds(posSections, posIds, byId);
    }

    // 3. Sheet-tagged drills matching Position & Day (if coach filled those columns in Lax_DrillsV2)
    const sheetTagged = s.drills.filter((d) => {
        const posMatch = d.position && (d.position.toLowerCase() === athlete.position.toLowerCase() || d.position.toLowerCase() === 'all');
        const dayMatch = d.day && d.day.toLowerCase().includes(dayId.replace('am_', '').toLowerCase());
        return posMatch && dayMatch;
    });
    if (sheetTagged.length > 0) {
        return sheetTagged;
    }

    // 4. Default schedule
    const defaultIds = s.planAssignments?.default?.[dayId] || [];
    const defaultSections = s.planSections?.default?.[dayId];
    return resolveDrillsFromSectionsOrIds(defaultSections, defaultIds, byId);
}

export function resetAllLocalState() {
    state = createInitialState();
    saveState();
    listeners.forEach((fn) => fn(state));
}
