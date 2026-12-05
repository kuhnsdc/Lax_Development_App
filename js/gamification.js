// Gamification Engine: XP, Levels, Streaks, and Badges

import { LEVELS, XP_RULES } from './config.js';
import { playLevelUp } from './audio.js';
import { enqueueMutation, getDateKey, getState, setState } from './state.js';

export const BADGE_REGISTRY = [
    {
        id: 'first_rep',
        name: 'First Rep',
        icon: 'fa-bolt',
        color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
        description: 'Complete your first drill in v2',
        check: ({ totalDrills }) => totalDrills >= 1,
    },
    {
        id: 'streak_3',
        name: '3-Day Streak',
        icon: 'fa-fire',
        color: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
        description: 'Log workouts 3 days in a row',
        check: ({ athlete }) => (athlete.bestStreak || 0) >= 3,
    },
    {
        id: 'streak_7',
        name: '7-Day Streak',
        icon: 'fa-fire-flame-curved',
        color: 'text-orange-400 bg-orange-500/15 border-orange-500/30',
        description: 'Log workouts 7 days in a row',
        check: ({ athlete }) => (athlete.bestStreak || 0) >= 7,
    },
    {
        id: 'drills_25',
        name: '25 Drills',
        icon: 'fa-dumbbell',
        color: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
        description: 'Complete 25 total drills',
        check: ({ totalDrills }) => totalDrills >= 25,
    },
    {
        id: 'drills_100',
        name: '100 Club',
        icon: 'fa-trophy',
        color: 'text-violet-400 bg-violet-500/15 border-violet-500/30',
        description: 'Complete 100 total drills',
        check: ({ totalDrills }) => totalDrills >= 100,
    },
    {
        id: 'checkin_pro',
        name: 'Readiness Pro',
        icon: 'fa-heart-pulse',
        color: 'text-rose-400 bg-rose-500/15 border-rose-500/30',
        description: 'Submit 5 daily readiness check-ins',
        check: ({ totalCheckins }) => totalCheckins >= 5,
    },
];

export function getLevelInfo(xp = 0) {
    const safeXp = Math.max(0, Number(xp) || 0);
    let current = LEVELS[0];
    let next = LEVELS[1] || null;

    for (let i = 0; i < LEVELS.length; i++) {
        if (safeXp >= LEVELS[i].minXp) {
            current = LEVELS[i];
            next = LEVELS[i + 1] || null;
        }
    }

    if (!next) {
        return {
            level: current.level,
            name: current.name,
            xp: safeXp,
            nextLevelXp: current.minXp,
            pct: 100,
        };
    }

    const span = next.minXp - current.minXp;
    const progress = safeXp - current.minXp;
    const pct = Math.min(100, Math.max(0, Math.round((progress / span) * 100)));

    return {
        level: current.level,
        name: current.name,
        xp: safeXp,
        nextLevelXp: next.minXp,
        pct,
    };
}

export function countTotalCompletedDrills(athleteId, state = getState()) {
    const byDate = state.progress?.[athleteId] || {};
    let total = 0;
    Object.values(byDate).forEach((dayMap) => {
        total += Object.keys(dayMap || {}).length;
    });
    return total;
}

export function countTotalCheckins(athleteId, state = getState()) {
    return Object.keys(state.checkins?.[athleteId] || {}).length;
}

function computeNextStreak(athlete, todayKey) {
    const last = athlete.lastWorkoutDate || '';
    if (last === todayKey) {
        return {
            streak: athlete.streak || 1,
            bestStreak: Math.max(athlete.bestStreak || 1, athlete.streak || 1),
            lastWorkoutDate: todayKey,
        };
    }

    if (!last) {
        return {
            streak: 1,
            bestStreak: Math.max(athlete.bestStreak || 0, 1),
            lastWorkoutDate: todayKey,
        };
    }

    const lastDate = new Date(`${last}T00:00:00`);
    const todayDate = new Date(`${todayKey}T00:00:00`);
    const diffDays = Math.round((todayDate - lastDate) / (1000 * 60 * 60 * 24));

    // Allow 1-day gap (or weekend rest) without breaking streak if <= 2 days
    const nextStreak = diffDays >= 1 && diffDays <= 2 ? (athlete.streak || 0) + 1 : 1;
    return {
        streak: nextStreak,
        bestStreak: Math.max(athlete.bestStreak || 0, nextStreak),
        lastWorkoutDate: todayKey,
    };
}

function evaluateNewBadges(athlete, state) {
    const existing = new Set(athlete.badges || []);
    const totalDrills = countTotalCompletedDrills(athlete.id, state);
    const totalCheckins = countTotalCheckins(athlete.id, state);
    const unlocked = [];

    BADGE_REGISTRY.forEach((badge) => {
        if (!existing.has(badge.id) && badge.check({ athlete, totalDrills, totalCheckins })) {
            existing.add(badge.id);
            unlocked.push(badge);
        }
    });

    return {
        badges: Array.from(existing),
        newlyUnlocked: unlocked,
    };
}

export function toggleDrillCompletion(athleteId, drillId, dayId, dayDrills = [], dateKey = getDateKey()) {
    const prevState = getState();
    const athlete = prevState.athletes.find((a) => a.id === athleteId);
    if (!athlete) return { completed: false, xpDelta: 0, newlyUnlocked: [], leveledUp: false };

    const dayProgress = { ...(prevState.progress?.[athleteId]?.[dateKey] || {}) };
    const wasCompleted = Boolean(dayProgress[drillId]);
    const prevLevel = getLevelInfo(athlete.xp).level;

    let xpDelta = 0;
    if (wasCompleted) {
        const awarded = dayProgress[drillId]?.xpAwarded || XP_RULES.DRILL_COMPLETE;
        delete dayProgress[drillId];
        xpDelta = -awarded;
    } else {
        xpDelta = XP_RULES.DRILL_COMPLETE;
        dayProgress[drillId] = {
            completedAt: new Date().toISOString(),
            xpAwarded: XP_RULES.DRILL_COMPLETE,
        };
    }

    // Check if completing this drill finishes every drill in the day's list
    const allDoneNow =
        !wasCompleted &&
        dayDrills.length > 0 &&
        dayDrills.every((d) => Boolean(dayProgress[d.id]));

    if (allDoneNow) {
        xpDelta += XP_RULES.DAY_COMPLETE_BONUS;
    }

    const streakUpdate = wasCompleted
        ? {}
        : computeNextStreak(athlete, dateKey);

    const nextXp = Math.max(0, (athlete.xp || 0) + xpDelta);

    let newlyUnlocked = [];
    const nextState = setState((curr) => {
        const nextProgress = {
            ...curr.progress,
            [athleteId]: {
                ...(curr.progress[athleteId] || {}),
                [dateKey]: dayProgress,
            },
        };

        const tempState = { ...curr, progress: nextProgress };
        const updatedAthletes = curr.athletes.map((a) => {
            if (a.id !== athleteId) return a;
            const draftAthlete = { ...a, ...streakUpdate, xp: nextXp };
            const badgeRes = evaluateNewBadges(draftAthlete, tempState);
            newlyUnlocked = badgeRes.newlyUnlocked;
            return { ...draftAthlete, badges: badgeRes.badges };
        });

        return {
            ...curr,
            athletes: updatedAthletes,
            progress: nextProgress,
        };
    });

    const updatedAthlete = nextState.athletes.find((a) => a.id === athleteId);
    const leveledUp = getLevelInfo(updatedAthlete.xp).level > prevLevel;
    if (leveledUp || newlyUnlocked.length > 0) {
        playLevelUp();
    }

    enqueueMutation('logDrill', {
        athleteId,
        athleteName: updatedAthlete.name,
        dateKey,
        dayId,
        drillId,
        completed: !wasCompleted,
        xpDelta,
        totalXp: updatedAthlete.xp,
        streak: updatedAthlete.streak,
        badges: updatedAthlete.badges,
    });

    return {
        completed: !wasCompleted,
        xpDelta,
        dayBonus: allDoneNow,
        newlyUnlocked,
        leveledUp,
        newLevel: getLevelInfo(updatedAthlete.xp),
    };
}

export function toggleBlockCompletion(athleteId, blockDrills = [], dayId, dayDrills = [], dateKey = getDateKey()) {
    const prevState = getState();
    const athlete = prevState.athletes.find((a) => a.id === athleteId);
    if (!athlete || blockDrills.length === 0) {
        return { completed: false, changedCount: 0, xpDelta: 0, dayBonus: false, newlyUnlocked: [], leveledUp: false };
    }

    const dayProgress = { ...(prevState.progress?.[athleteId]?.[dateKey] || {}) };
    const allBlockDone = blockDrills.every((d) => Boolean(dayProgress[d.id]));
    const prevLevel = getLevelInfo(athlete.xp).level;
    const wasAllDayDone = dayDrills.length > 0 && dayDrills.every((d) => Boolean(dayProgress[d.id]));

    let xpDelta = 0;
    const changed = [];

    if (allBlockDone) {
        blockDrills.forEach((d) => {
            if (dayProgress[d.id]) {
                const awarded = dayProgress[d.id]?.xpAwarded || XP_RULES.DRILL_COMPLETE;
                delete dayProgress[d.id];
                xpDelta -= awarded;
                changed.push({ drillId: d.id, completed: false, delta: -awarded });
            }
        });
    } else {
        blockDrills.forEach((d) => {
            if (!dayProgress[d.id]) {
                dayProgress[d.id] = {
                    completedAt: new Date().toISOString(),
                    xpAwarded: XP_RULES.DRILL_COMPLETE,
                };
                xpDelta += XP_RULES.DRILL_COMPLETE;
                changed.push({ drillId: d.id, completed: true, delta: XP_RULES.DRILL_COMPLETE });
            }
        });
    }

    const nowAllDayDone =
        !allBlockDone &&
        !wasAllDayDone &&
        dayDrills.length > 0 &&
        dayDrills.every((d) => Boolean(dayProgress[d.id]));

    if (nowAllDayDone) {
        xpDelta += XP_RULES.DAY_COMPLETE_BONUS;
    }

    const streakUpdate = allBlockDone ? {} : computeNextStreak(athlete, dateKey);
    const nextXp = Math.max(0, (athlete.xp || 0) + xpDelta);

    let newlyUnlocked = [];
    const nextState = setState((curr) => {
        const nextProgress = {
            ...curr.progress,
            [athleteId]: {
                ...(curr.progress[athleteId] || {}),
                [dateKey]: dayProgress,
            },
        };

        const tempState = { ...curr, progress: nextProgress };
        const updatedAthletes = curr.athletes.map((a) => {
            if (a.id !== athleteId) return a;
            const draftAthlete = { ...a, ...streakUpdate, xp: nextXp };
            const badgeRes = evaluateNewBadges(draftAthlete, tempState);
            newlyUnlocked = badgeRes.newlyUnlocked;
            return { ...draftAthlete, badges: badgeRes.badges };
        });

        return {
            ...curr,
            athletes: updatedAthletes,
            progress: nextProgress,
        };
    });

    const updatedAthlete = nextState.athletes.find((a) => a.id === athleteId);
    const leveledUp = getLevelInfo(updatedAthlete.xp).level > prevLevel;
    if (leveledUp || newlyUnlocked.length > 0) {
        playLevelUp();
    }

    changed.forEach((item) => {
        enqueueMutation('logDrill', {
            athleteId,
            athleteName: updatedAthlete.name,
            dateKey,
            dayId,
            drillId: item.drillId,
            completed: item.completed,
            xpDelta: item.delta,
            totalXp: updatedAthlete.xp,
            streak: updatedAthlete.streak,
            badges: updatedAthlete.badges,
        });
    });

    return {
        completed: !allBlockDone,
        changedCount: changed.length,
        xpDelta,
        dayBonus: nowAllDayDone,
        newlyUnlocked,
        leveledUp,
        newLevel: getLevelInfo(updatedAthlete.xp),
    };
}

export function submitDailyCheckin(athleteId, checkinData, dateKey = getDateKey()) {
    const prevState = getState();
    const athlete = prevState.athletes.find((a) => a.id === athleteId);
    if (!athlete) return { xpAwarded: 0, newlyUnlocked: [] };

    const alreadyCheckedIn = Boolean(prevState.checkins?.[athleteId]?.[dateKey]);
    const xpAwarded = alreadyCheckedIn ? 0 : XP_RULES.CHECKIN_COMPLETE;
    let newlyUnlocked = [];

    const entry = {
        kneeSoreness: Number(checkinData.kneeSoreness) || 1,
        energy: Number(checkinData.energy) || 3,
        rpe: Number(checkinData.rpe) || 5,
        note: String(checkinData.note || '').trim(),
        updatedAt: new Date().toISOString(),
    };

    const nextState = setState((curr) => {
        const nextCheckins = {
            ...curr.checkins,
            [athleteId]: {
                ...(curr.checkins[athleteId] || {}),
                [dateKey]: entry,
            },
        };

        const tempState = { ...curr, checkins: nextCheckins };
        const updatedAthletes = curr.athletes.map((a) => {
            if (a.id !== athleteId) return a;
            const draft = { ...a, xp: (a.xp || 0) + xpAwarded };
            const badgeRes = evaluateNewBadges(draft, tempState);
            newlyUnlocked = badgeRes.newlyUnlocked;
            return { ...draft, badges: badgeRes.badges };
        });

        return {
            ...curr,
            athletes: updatedAthletes,
            checkins: nextCheckins,
        };
    });

    const updatedAthlete = nextState.athletes.find((a) => a.id === athleteId);
    enqueueMutation('saveCheckin', {
        athleteId,
        athleteName: updatedAthlete.name,
        dateKey,
        ...entry,
        xpAwarded,
        totalXp: updatedAthlete.xp,
    });

    return { xpAwarded, newlyUnlocked };
}

export function completeDailyWarmup(athleteId, dateKey = getDateKey()) {
    const prevState = getState();
    const wasDone = Boolean(prevState.warmupLogs?.[athleteId]?.[dateKey]);
    const xpDelta = wasDone ? -XP_RULES.WARMUP_COMPLETE : XP_RULES.WARMUP_COMPLETE;

    setState((curr) => {
        const athleteLogs = { ...(curr.warmupLogs?.[athleteId] || {}) };
        if (wasDone) {
            delete athleteLogs[dateKey];
        } else {
            athleteLogs[dateKey] = true;
        }
        return {
            ...curr,
            warmupLogs: {
                ...curr.warmupLogs,
                [athleteId]: athleteLogs,
            },
            athletes: curr.athletes.map((a) =>
                a.id === athleteId ? { ...a, xp: Math.max(0, (a.xp || 0) + xpDelta) } : a
            ),
        };
    });

    return { completed: !wasDone, xpAwarded: wasDone ? 0 : XP_RULES.WARMUP_COMPLETE, xpDelta };
}
