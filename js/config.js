// Configuration & Constants for Lax Performance Hub v2

export const DRILLS_SHEET_ID = '1MDRZW09MCcReGr96vGWjCHnLELKNGpifGeZ7mUmrkf8';
export const DRILLS_SHEET_URL = `https://docs.google.com/spreadsheets/d/${DRILLS_SHEET_ID}/edit?usp=drivesdk`;

export const HISTORY_SHEET_ID = '1cdjYLvLziC1EPjka_Rr6ceEzIP8Nu-cCkdKLdjKzpFw';
export const HISTORY_SHEET_URL = `https://docs.google.com/spreadsheets/d/${HISTORY_SHEET_ID}/edit?usp=drivesdk`;

export const ALL_DRILLS_TAB = 'All_Drills';
export const DRILL_CATEGORY_TABS = [
    'Warmup',
    'Cooldown',
    'Plyometrics',
    'Shooting',
    'Creasecraft',
    'Dodging & Shooting',
    'Stickwork',
    'Conditioning',
    'Defense',
    'Goalie',
];

export const STORAGE_KEY = 'lax_hub_v2_state';
export const DRILLS_CACHE_KEY = 'lax_hub_v2_drills_cache';

export const DEFAULT_COACH_PIN = '1234';

export const XP_RULES = {
    DRILL_COMPLETE: 15,
    CHECKIN_COMPLETE: 20,
    DAY_COMPLETE_BONUS: 50,
    WARMUP_COMPLETE: 10,
};

export const LEVELS = [
    { level: 1, name: 'Rookie', minXp: 0 },
    { level: 2, name: 'Varsity', minXp: 150 },
    { level: 3, name: 'Starter', minXp: 400 },
    { level: 4, name: 'All-Conference', minXp: 800 },
    { level: 5, name: 'All-American', minXp: 1400 },
    { level: 6, name: 'Hall of Fame', minXp: 2200 },
];

export const DAYS = [
    { id: 'monday', label: 'Monday', short: 'Mon' },
    { id: 'tuesday', label: 'Tuesday', short: 'Tue' },
    { id: 'wednesday', label: 'Wednesday', short: 'Wed' },
    { id: 'thursday', label: 'Thursday', short: 'Thu' },
    { id: 'friday', label: 'Friday', short: 'Fri' },
];

export const MOVE_DAYS = [
    { id: 'am_day1', label: 'Move Day 1', short: 'M1' },
    { id: 'am_day2', label: 'Move Day 2', short: 'M2' },
    { id: 'am_day3', label: 'Move Day 3', short: 'M3' },
    { id: 'am_day4', label: 'Move Day 4', short: 'M4' },
];

export const POSITIONS = ['Attack', 'Midfield', 'Defense', 'Goalie'];

export const COLOR_TOKENS = {
    emerald: {
        label: 'Emerald',
        dot: 'bg-emerald-400',
        ring: 'border-emerald-500/60 bg-emerald-500/10',
        badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        bar: 'bg-emerald-500',
        text: 'text-emerald-400',
    },
    sky: {
        label: 'Sky',
        dot: 'bg-sky-400',
        ring: 'border-sky-500/60 bg-sky-500/10',
        badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
        bar: 'bg-sky-500',
        text: 'text-sky-400',
    },
    amber: {
        label: 'Amber',
        dot: 'bg-amber-400',
        ring: 'border-amber-500/60 bg-amber-500/10',
        badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        bar: 'bg-amber-500',
        text: 'text-amber-400',
    },
    violet: {
        label: 'Violet',
        dot: 'bg-violet-400',
        ring: 'border-violet-500/60 bg-violet-500/10',
        badge: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
        bar: 'bg-violet-500',
        text: 'text-violet-400',
    },
    rose: {
        label: 'Rose',
        dot: 'bg-rose-400',
        ring: 'border-rose-500/60 bg-rose-500/10',
        badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
        bar: 'bg-rose-500',
        text: 'text-rose-400',
    },
};
