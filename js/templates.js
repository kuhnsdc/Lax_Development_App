// Fallback Drills, Default Roster, and Schedule Builders

export function slugify(text) {
    return String(text || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 48);
}

export function buildDeterministicDrillId(tabName, drillText, blockName = '') {
    const tabSlug = slugify(tabName || 'drill');
    const textSlug = slugify(drillText || blockName || 'item');
    return `${tabSlug}_${textSlug}`;
}

export const DEFAULT_ATHLETES = [
    {
        id: 'ath_mo',
        name: 'Mo',
        position: 'Attack',
        color: 'emerald',
        pin: '',
        athleticDays: 2,
        xp: 0,
        streak: 0,
        bestStreak: 0,
        lastWorkoutDate: '',
        badges: [],
    },
    {
        id: 'ath_alex',
        name: 'Alex',
        position: 'Midfield',
        color: 'sky',
        pin: '',
        athleticDays: 2,
        xp: 0,
        streak: 0,
        bestStreak: 0,
        lastWorkoutDate: '',
        badges: [],
    },
    {
        id: 'ath_jordan',
        name: 'Jordan',
        position: 'Defense',
        color: 'amber',
        pin: '',
        athleticDays: 2,
        xp: 0,
        streak: 0,
        bestStreak: 0,
        lastWorkoutDate: '',
        badges: [],
    },
    {
        id: 'ath_sam',
        name: 'Sam',
        position: 'Goalie',
        color: 'violet',
        pin: '',
        athleticDays: 0,
        xp: 0,
        streak: 0,
        bestStreak: 0,
        lastWorkoutDate: '',
        badges: [],
    },
];

export const FALLBACK_DRILLS = [
    // Warmup & Cooldown
    { id: 'Pre_01', category: 'Warmup & Cooldown', theme: 'Pre-Workout', badge: 'Low Impact', block: 'Pre-Workout Warm-Up', text: 'Couch stretch', sets: '2', reps: '1', duration: '30 sec', restSec: '', note: 'Each leg' },
    { id: 'Pre_02', category: 'Warmup & Cooldown', theme: 'Pre-Workout', badge: 'Low Impact', block: 'Pre-Workout Warm-Up', text: '15 Leg Swings', sets: '2', reps: '15', duration: '', restSec: '', note: 'Forward/Back & Lateral' },
    { id: 'Pre_03', category: 'Warmup & Cooldown', theme: 'Pre-Workout', badge: 'Low Impact', block: 'Pre-Workout Warm-Up', text: 'Banded Scissors', sets: '1', reps: '30', duration: '', restSec: '', note: '' },
    { id: 'Post_01', category: 'Warmup & Cooldown', theme: 'Post-Workout', badge: 'Recovery', block: 'Post-Workout Cool-Down', text: 'Standing Quad Stretch', sets: '2', reps: '1', duration: '45 sec', restSec: '', note: 'Hold steady' },
    { id: 'Post_02', category: 'Warmup & Cooldown', theme: 'Post-Workout', badge: 'Recovery', block: 'Post-Workout Cool-Down', text: 'Figure-4 Glute Stretch', sets: '2', reps: '1', duration: '45 sec', restSec: '', note: 'Each side' },
    // Plyometrics
    { id: 'Ply_01', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'Skaters', sets: '3', reps: '20', duration: '', restSec: '45', note: '' },
    { id: 'Ply_02', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'In & Hops', sets: '3', reps: '20', duration: '', restSec: '45', note: '' },
    { id: 'Ply_03', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'Basic to Split Hops', sets: '3', reps: '20', duration: '', restSec: '45', note: '' },
    { id: 'Ply_04', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'Alt. Single Leg Hops', sets: '4', reps: '15', duration: '', restSec: '45', note: '' },
    // Athletic Movement
    { id: 'AM_01', category: 'Athletic Movement', theme: 'Linear Power', badge: 'High Intensity', block: 'Movement Mechanics & Speed', text: 'Drop Squat', sets: '1', reps: '5', duration: '', restSec: '30', note: '' },
    { id: 'AM_02', category: 'Athletic Movement', theme: 'Linear Power', badge: 'High Intensity', block: 'Movement Mechanics & Speed', text: 'Squat Jumps', sets: '1', reps: '5', duration: '', restSec: '45', note: '' },
    { id: 'AM_03', category: 'Athletic Movement', theme: 'Linear Power', badge: 'High Intensity', block: 'Movement Mechanics & Speed', text: 'Single Leg Bound (Distance)', sets: '2', reps: '5', duration: '', restSec: '45', note: '' },
    { id: 'AM_06', category: 'Athletic Movement', theme: 'Sprint Speed', badge: 'High Intensity', block: 'Movement Mechanics & Speed', text: 'Sprint 15 Yards', sets: '3', reps: '1', duration: '15 yds', restSec: '60', note: '' },
    // Shooting
    { id: 'shooting_step_down_power_shooting', category: 'Shooting', theme: 'Becoming a Badass Shooter', badge: 'High Intensity', block: 'Shooting', text: 'Step-Down Power Shooting', sets: '2', reps: '30R / 30L', duration: '', restSec: '60', note: 'Feed from X' },
    { id: 'shooting_stationary_8m_power_shots', category: 'Shooting', theme: 'Becoming a Badass Shooter', badge: 'Low Impact', block: 'Shooting', text: 'Stationary 8M Power Shots', sets: '2', reps: '30R / 30L', duration: '', restSec: '45', note: '' },
    { id: 'shooting_wing_catch_shoot', category: 'Shooting', theme: 'Becoming a Badass Shooter', badge: 'Low Impact', block: 'Shooting', text: 'Wing Catch & Shoot', sets: '2', reps: '30R / 30L', duration: '', restSec: '45', note: 'Sell the look up field' },
    // Dodging & Shooting
    { id: 'dodging_shooting_dodging_dummies_from_x', category: 'Dodging & Shooting', theme: 'On The Run', badge: 'High Intensity', block: 'Dodging & Shooting on the Run', text: 'Dodging Dummies from X', sets: '2', reps: '30R / 30L', duration: '', restSec: '60', note: '' },
    { id: 'dodging_shooting_sweeping_power_dodge', category: 'Dodging & Shooting', theme: 'On The Run', badge: 'High Intensity', block: 'Dodging & Shooting on the Run', text: 'Sweeping Power Dodge', sets: '2', reps: '30R / 30L', duration: '', restSec: '60', note: '' },
    // Stickwork
    { id: 'stickwork_pass_catch', category: 'Stickwork', theme: 'Wall Ball', badge: 'Foundation', block: 'Stickwork', text: 'Pass & Catch', sets: '2', reps: '125R / 125L', duration: '', restSec: '30', note: '' },
    { id: 'stickwork_one_handed_catch_pass', category: 'Stickwork', theme: 'Wall Ball', badge: 'Foundation', block: 'Stickwork', text: 'One-Handed Catch & Pass', sets: '2', reps: '125R / 125L', duration: '', restSec: '30', note: '' },
];

export function getDefaultWarmupDrills(drills) {
    return drills.filter(
        (d) => d.category === 'Warmup & Cooldown' && /pre|warm/i.test(`${d.theme || ''} ${d.block || ''} ${d.id || ''}`)
    );
}

export function getDefaultCooldownDrills(drills) {
    return drills.filter(
        (d) => d.category === 'Warmup & Cooldown' && /post|cool/i.test(`${d.theme || ''} ${d.block || ''} ${d.id || ''}`)
    );
}

export function isWarmupSection(sec) {
    return sec?.locked === 'warmup' || /warm-?up|pre-?workout/i.test(`${sec?.title || ''} ${sec?.theme || ''}`);
}

export function isCooldownSection(sec) {
    return sec?.locked === 'cooldown' || /cool-?down|post-?workout/i.test(`${sec?.title || ''} ${sec?.theme || ''}`);
}

export function isLockedSection(sec) {
    return Boolean(sec?.locked) || isWarmupSection(sec) || isCooldownSection(sec);
}

export function createDefaultWarmupCooldownSections(drills) {
    const warmups = getDefaultWarmupDrills(drills);
    const cooldowns = getDefaultCooldownDrills(drills);
    return {
        warmup: {
            id: `sec_warmup_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            title: warmups[0]?.block || 'Pre-Workout Warm-Up',
            theme: warmups[0]?.theme || 'Pre-Workout',
            category: 'Warmup & Cooldown',
            locked: 'warmup',
            drillIds: warmups.map((d) => d.id),
        },
        cooldown: {
            id: `sec_cooldown_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            title: cooldowns[0]?.block || 'Post-Workout Cool-Down',
            theme: cooldowns[0]?.theme || 'Post-Workout',
            category: 'Warmup & Cooldown',
            locked: 'cooldown',
            drillIds: cooldowns.map((d) => d.id),
        },
    };
}

export function syncLockedWarmupCooldownInPlans(planSections, planAssignments, drills) {
    const { warmup, cooldown } = createDefaultWarmupCooldownSections(drills);
    const nextSections = structuredClone(planSections || { default: {}, byPosition: {}, byAthlete: {} });
    const nextAssignments = structuredClone(planAssignments || { default: {}, byPosition: {}, byAthlete: {} });

    const syncDayList = (sections) => {
        const middle = (sections || []).filter((s) => !isWarmupSection(s) && !isCooldownSection(s));
        const existingWarmup = (sections || []).find((s) => isWarmupSection(s));
        const existingCooldown = (sections || []).find((s) => isCooldownSection(s));

        const syncedWarmup = {
            ...warmup,
            id: existingWarmup?.id || warmup.id,
            drillIds: warmup.drillIds.length > 0 ? warmup.drillIds : existingWarmup?.drillIds || [],
        };
        const syncedCooldown = {
            ...cooldown,
            id: existingCooldown?.id || cooldown.id,
            drillIds: cooldown.drillIds.length > 0 ? cooldown.drillIds : existingCooldown?.drillIds || [],
        };
        return [syncedWarmup, ...middle, syncedCooldown];
    };

    const syncDayMap = (secMap, assignMap) => {
        Object.keys(secMap || {}).forEach((dayId) => {
            const updated = syncDayList(secMap[dayId]);
            secMap[dayId] = updated;
            assignMap[dayId] = updated.flatMap((s) => s.drillIds || []);
        });
    };

    syncDayMap(nextSections.default, nextAssignments.default);
    Object.keys(nextSections.byPosition || {}).forEach((pos) => {
        nextAssignments.byPosition[pos] = nextAssignments.byPosition[pos] || {};
        syncDayMap(nextSections.byPosition[pos], nextAssignments.byPosition[pos]);
    });
    Object.keys(nextSections.byAthlete || {}).forEach((athId) => {
        nextAssignments.byAthlete[athId] = nextAssignments.byAthlete[athId] || {};
        syncDayMap(nextSections.byAthlete[athId], nextAssignments.byAthlete[athId]);
    });

    return { planSections: nextSections, planAssignments: nextAssignments };
}

function makeSectionFromDrills(id, drillList, fallbackTitle, fallbackTheme = '', fallbackCategory = '') {
    const first = drillList[0];
    return {
        id,
        title: first?.block || fallbackTitle,
        theme: first?.theme || fallbackTheme,
        category: first?.category || fallbackCategory,
        drillIds: drillList.map((d) => d.id),
    };
}

export function buildDefaultPlanSections(drills) {
    const byCat = (cat) => drills.filter((d) => d.category === cat);
    const stick = byCat('Stickwork');
    const shoot = byCat('Shooting');
    const dodge = byCat('Dodging & Shooting');
    const plyo = byCat('Plyometrics');
    const move = byCat('Athletic Movement');

    const wrap = (dayKey, middle) => {
        const { warmup, cooldown } = createDefaultWarmupCooldownSections(drills);
        return [
            { ...warmup, id: `${dayKey}_warmup` },
            ...middle,
            { ...cooldown, id: `${dayKey}_cooldown` },
        ];
    };

    return {
        monday: wrap('mon', [
            makeSectionFromDrills('mon_stick', stick.slice(0, 2), 'Stickwork', 'Wall Ball', 'Stickwork'),
            makeSectionFromDrills('mon_shoot', shoot.slice(0, 2), 'Shooting', 'Becoming a Badass Shooter', 'Shooting'),
        ]),
        tuesday: wrap('tue', [
            makeSectionFromDrills('tue_plyo', plyo.slice(0, 3), 'Plyometrics', 'Dynamic Prep', 'Plyometrics'),
            makeSectionFromDrills('tue_dodge', dodge.slice(0, 2), 'Dodging & Shooting on the Run', 'On The Run', 'Dodging & Shooting'),
        ]),
        wednesday: wrap('wed', [
            makeSectionFromDrills('wed_stick', stick, 'Stickwork', 'Wall Ball', 'Stickwork'),
            makeSectionFromDrills('wed_shoot', shoot.slice(1, 3), 'Shooting', 'Becoming a Badass Shooter', 'Shooting'),
        ]),
        thursday: wrap('thu', [
            makeSectionFromDrills('thu_plyo', plyo.slice(0, 2), 'Plyometrics', 'Dynamic Prep', 'Plyometrics'),
            makeSectionFromDrills('thu_dodge', dodge, 'Dodging & Shooting on the Run', 'On The Run', 'Dodging & Shooting'),
        ]),
        friday: wrap('fri', [
            makeSectionFromDrills('fri_stick', stick.slice(0, 2), 'Stickwork', 'Wall Ball', 'Stickwork'),
            makeSectionFromDrills('fri_shoot', shoot, 'Shooting', 'Becoming a Badass Shooter', 'Shooting'),
            makeSectionFromDrills('fri_dodge', dodge.slice(0, 1), 'Dodging & Shooting on the Run', 'On The Run', 'Dodging & Shooting'),
        ]),
        am_day1: wrap('am1', [
            makeSectionFromDrills('am1_move', move.slice(0, 4), 'Movement Mechanics & Speed', 'Linear Power', 'Athletic Movement'),
        ]),
        am_day2: wrap('am2', [
            makeSectionFromDrills('am2_move', move.slice(0, 3), 'Movement Mechanics & Speed', 'Linear Power', 'Athletic Movement'),
            makeSectionFromDrills('am2_plyo', plyo.slice(0, 2), 'Plyometrics', 'Dynamic Prep', 'Plyometrics'),
        ]),
        am_day3: wrap('am3', [
            makeSectionFromDrills('am3_move', move, 'Movement Mechanics & Speed', 'Linear Power', 'Athletic Movement'),
        ]),
        am_day4: wrap('am4', [
            makeSectionFromDrills('am4_plyo', plyo, 'Plyometrics', 'Dynamic Prep', 'Plyometrics'),
            makeSectionFromDrills('am4_move', move.slice(0, 2), 'Movement Mechanics & Speed', 'Linear Power', 'Athletic Movement'),
        ]),
    };
}

export function buildDefaultPlanAssignments(drills) {
    const sectionsByDay = buildDefaultPlanSections(drills);
    const out = {};
    Object.entries(sectionsByDay).forEach(([dayId, sections]) => {
        out[dayId] = sections.flatMap((s) => s.drillIds);
    });
    return out;
}
