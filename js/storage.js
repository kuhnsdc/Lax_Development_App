// LocalStorage Persistence, Legacy Migration, Week Archiving & JSON Backup

const STORAGE_KEY = 'lax_performance_hub_v1';
const LEGACY_MO_KEY = 'mo_workout_progress';
const CURRENT_PLAN_VERSION = 4;

function getDefaultWarmUpGuide() {
    return {
        title: 'Daily Warm-Up',
        subtitle: 'Mandatory Pre & Post-Workout routine for joint health',
        preTitle: 'Pre-Workout Warm-Up (8 Mins)',
        preTimerMinutes: 8,
        preItems: [
            { badge: '0-3m', title: 'Couch stretch', detail: '(30s / leg)' },
            { badge: '3-6m', title: '15 Leg Swings', detail: '(Fwd/Back & Lat) + 10 Squats' },
            { badge: '6-8m', title: 'Banded Scissors', detail: '' },
        ],
        postTitle: 'Post-Workout Cool-Down (6-15 Mins)',
        postTimerMinutes: 6,
        postItems: [
            { badge: '', title: 'Standing Quad Stretch', detail: '(45s - 60s hold)' },
            { badge: '', title: 'Figure-4 Glute Stretch', detail: '(45s - 60s hold)' },
            { badge: '', title: 'Calf & Hamstring Static Lengthening', detail: '' },
        ],
    };
}

function normalizeWarmUpItems(items, fallbackItems) {
    if (!Array.isArray(items)) return fallbackItems;
    return items
        .filter((item) => item && typeof item.title === 'string' && item.title.trim())
        .map((item) => ({
            badge: typeof item.badge === 'string' ? item.badge.trim() : '',
            title: item.title.trim(),
            detail: typeof item.detail === 'string' ? item.detail.trim() : '',
        }));
}

function normalizeWarmUpGuide(raw) {
    const defaults = getDefaultWarmUpGuide();
    if (!raw || typeof raw !== 'object') return defaults;

    const preMins = Number(raw.preTimerMinutes);
    const postMins = Number(raw.postTimerMinutes);

    return {
        title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : defaults.title,
        subtitle: typeof raw.subtitle === 'string' ? raw.subtitle.trim() : defaults.subtitle,
        preTitle: typeof raw.preTitle === 'string' && raw.preTitle.trim() ? raw.preTitle.trim() : defaults.preTitle,
        preTimerMinutes: Number.isFinite(preMins) && preMins >= 1 ? Math.round(preMins) : defaults.preTimerMinutes,
        preItems: normalizeWarmUpItems(raw.preItems, defaults.preItems),
        postTitle: typeof raw.postTitle === 'string' && raw.postTitle.trim() ? raw.postTitle.trim() : defaults.postTitle,
        postTimerMinutes: Number.isFinite(postMins) && postMins >= 1 ? Math.round(postMins) : defaults.postTimerMinutes,
        postItems: normalizeWarmUpItems(raw.postItems, defaults.postItems),
    };
}

function createDefaultState() {
    const athletes = getDefaultAthletes();
    return {
        version: 1,
        planVersion: CURRENT_PLAN_VERSION,
        athletes,
        selectedAthleteIds: [athletes[0].id],
        currentDayId: 'monday',
        workspaceView: 'workouts', // 'workouts' | 'overview'
        multiLayout: 'split', // 'split' | 'unified'
        soundEnabled: true,
        // progress[athleteId][drillId] = true
        progress: {},
        // checkins[athleteId][dayId] = { knee: 5, rpe: 7, note: '' }
        checkins: {},
        // weekHistory: [{ id, archivedAt, label, summary: [{ athleteId, name, position, completed, total, pct }] }]
        weekHistory: [],
        warmUpGuide: getDefaultWarmUpGuide(),
    };
}

function stripSectionMinutesPrefix(title) {
    if (typeof title !== 'string') return '';
    return title.replace(/^\d{1,2}\s*-\s*\d{1,2}\s*min:\s*/i, '').trim();
}

function normalizeAthletesPlans(athletes) {
    if (!Array.isArray(athletes)) return [];
    return athletes.map((athlete) => {
        if (!athlete || !Array.isArray(athlete.workoutPlan)) return athlete;
        return {
            ...athlete,
            workoutPlan: athlete.workoutPlan.map((day) => ({
                ...day,
                sections: Array.isArray(day.sections)
                    ? day.sections.map((sec) => ({
                        ...sec,
                        title: stripSectionMinutesPrefix(sec.title),
                    }))
                    : [],
            })),
        };
    });
}

function refreshDefaultAthletesPlans(athletes) {
    const defaultsById = new Map(getDefaultAthletes().map((a) => [a.id, a]));
    return athletes.map((athlete) => {
        const def = defaultsById.get(athlete.id);
        if (!def) return athlete;
        const athleticDays = Array.isArray(athlete.workoutPlan)
            ? athlete.workoutPlan.filter((d) => d.isAthleticMovement || (typeof ATHLETIC_DAY_IDS !== 'undefined' && ATHLETIC_DAY_IDS.includes(d.id)))
            : [];
        return {
            ...athlete,
            workoutPlan: [...def.workoutPlan, ...athleticDays],
        };
    });
}

function loadAppState() {
    const fallback = createDefaultState();

    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.athletes) && parsed.athletes.length > 0) {
                let normalizedAthletes = normalizeAthletesPlans(parsed.athletes);
                const needsPlanRefresh = parsed.planVersion !== CURRENT_PLAN_VERSION;
                if (needsPlanRefresh) {
                    normalizedAthletes = refreshDefaultAthletesPlans(normalizedAthletes);
                }
                const validIds = new Set(normalizedAthletes.map((a) => a.id));
                const selected = Array.isArray(parsed.selectedAthleteIds)
                    ? parsed.selectedAthleteIds.filter((id) => validIds.has(id))
                    : [];

                const nextState = {
                    ...fallback,
                    ...parsed,
                    planVersion: CURRENT_PLAN_VERSION,
                    athletes: normalizedAthletes,
                    selectedAthleteIds: selected.length > 0 ? selected : [normalizedAthletes[0].id],
                    progress: parsed.progress || {},
                    checkins: parsed.checkins || {},
                    weekHistory: Array.isArray(parsed.weekHistory) ? parsed.weekHistory : [],
                    warmUpGuide: normalizeWarmUpGuide(parsed.warmUpGuide),
                };
                if (needsPlanRefresh) {
                    saveAppState(nextState);
                }
                return nextState;
            }
        }

        // Migrate legacy Mo progress if present
        const legacyRaw = localStorage.getItem(LEGACY_MO_KEY);
        if (legacyRaw) {
            const legacyProgress = JSON.parse(legacyRaw);
            if (legacyProgress && typeof legacyProgress === 'object') {
                fallback.progress['ath_mo'] = legacyProgress;
            }
        }
    } catch (err) {
        console.warn('Failed to load saved state, using defaults.', err);
    }

    return fallback;
}

function saveAppState(state) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
        console.warn('Unable to persist state to localStorage.', err);
    }
}
