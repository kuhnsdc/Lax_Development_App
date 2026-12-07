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
    // Warmup
    { id: 'Pre_01', category: 'Warmup', theme: 'Pre-Workout', badge: 'Low Impact', block: 'Pre-Workout Warm-Up', text: 'Walking Lunges', sets: '2', reps: '1', duration: '10 yds', restSec: '', note: '' },
    { id: 'Pre_02', category: 'Warmup', theme: 'Pre-Workout', badge: 'Low Impact', block: 'Pre-Workout Warm-Up', text: '15 Leg Swings', sets: '2', reps: '15', duration: '', restSec: '', note: '' },
    { id: 'Pre_03', category: 'Warmup', theme: 'Pre-Workout', badge: 'Low Impact', block: 'Pre-Workout Warm-Up', text: 'Sweep the Ground', sets: '2', reps: '1', duration: '10 yds', restSec: '', note: '' },
    // Cooldown
    { id: 'Post_01', category: 'Cooldown', theme: 'Cooldown', badge: 'Low Impact', block: 'Post-Workout Cool-Down', text: 'Standing Quad Stretch', sets: '2', reps: '', duration: '45s hold', restSec: '', note: '' },
    { id: 'Post_02', category: 'Cooldown', theme: 'Cooldown', badge: 'Low Impact', block: 'Post-Workout Cool-Down', text: 'Figure-4 Glute Stretch', sets: '2', reps: '', duration: '60s hold', restSec: '', note: '' },
    { id: 'Post_03', category: 'Cooldown', theme: 'Cooldown', badge: 'Low Impact', block: 'Post-Workout Cool-Down', text: 'Calf & Hamstring Static Stretch', sets: '2', reps: '', duration: '60s hold', restSec: '', note: '' },
    // Plyometrics
    { id: 'Ply_01', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'Skaters', sets: '3', reps: '20', duration: '', restSec: '', note: '' },
    { id: 'Ply_02', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'In & Hops', sets: '3', reps: '20', duration: '', restSec: '', note: '' },
    { id: 'Ply_03', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'Basic to Split Hops', sets: '3', reps: '20', duration: '', restSec: '', note: '' },
    { id: 'Ply_04', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'Alt. Single Leg Hops', sets: '4', reps: '15', duration: '', restSec: '', note: '' },
    { id: 'Ply_05', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'Squat Jumps', sets: '3', reps: '20', duration: '', restSec: '', note: '' },
    { id: 'Ply_06', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'Banded Scissors', sets: '3', reps: '20', duration: '', restSec: '', note: '' },
    { id: 'Ply_07', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'Pogos', sets: '3', reps: '20', duration: '', restSec: '', note: '' },
    { id: 'Ply_08', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'Standing A-Skips', sets: '3', reps: '20', duration: '', restSec: '', note: '' },
    { id: 'Ply_09', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'Tuck Jumps', sets: '3', reps: '20', duration: '', restSec: '', note: '' },
    { id: 'Ply_10', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'Banded Squat Kicks', sets: '3', reps: '20', duration: '', restSec: '', note: '' },
    { id: 'Ply_11', category: 'Plyometrics', theme: 'Dynamic Prep', badge: 'High Intensity', block: 'Plyometrics', text: 'Banded Squat Walk', sets: '3', reps: '20', duration: '', restSec: '', note: '' },
    // Athletic Movement
    { id: 'AM_01', category: 'Athletic Movement', theme: 'I am Speed', badge: 'High Intensity', block: 'Movement Mechanics & Speed', text: 'Drop Squat', sets: '1', reps: '5', duration: '', restSec: '', note: '' },
    { id: 'AM_02', category: 'Athletic Movement', theme: 'I am Speed', badge: 'High Intensity', block: 'Movement Mechanics & Speed', text: 'Squat Jumps', sets: '1', reps: '5', duration: '', restSec: '', note: '' },
    { id: 'AM_03', category: 'Athletic Movement', theme: 'I am Speed', badge: 'High Intensity', block: 'Movement Mechanics & Speed', text: 'Single Leg Bound (Distance)', sets: '2', reps: '5', duration: '', restSec: '', note: '' },
    { id: 'AM_04', category: 'Athletic Movement', theme: 'I am Speed', badge: 'Low Impact', block: 'Movement Mechanics & Speed', text: 'Jog 15 Yards', sets: '3', reps: '15 yds', duration: '', restSec: '', note: '' },
    { id: 'AM_05', category: 'Athletic Movement', theme: 'I am Speed', badge: 'High Intensity', block: 'Movement Mechanics & Speed', text: 'Jog, Sprint, Jog', sets: '3', reps: '30 yds', duration: '', restSec: '', note: '' },
    { id: 'AM_06', category: 'Athletic Movement', theme: 'I am Speed', badge: 'High Intensity', block: 'Movement Mechanics & Speed', text: 'Sprint 15 Yards', sets: '3', reps: '15yds', duration: '', restSec: '', note: '' },
    { id: 'AM_07', category: 'Athletic Movement', theme: 'I am Speed', badge: 'High Intensity', block: 'Movement Mechanics & Speed', text: 'Crossover to High Knee Extension', sets: '2', reps: '5', duration: '', restSec: '', note: '' },
    { id: 'AM_08', category: 'Athletic Movement', theme: 'I am Speed', badge: 'High Intensity', block: 'Movement Mechanics & Speed', text: 'Crossover to Acceleration (5 yds)', sets: '2', reps: '5', duration: '', restSec: '', note: '' },
    { id: 'AM_9', category: 'Athletic Movement', theme: 'I am Speed', badge: 'High Intensity', block: 'Movement Mechanics & Speed', text: 'Crossover, Accel, Decel, Breakdown', sets: '2', reps: '5', duration: '', restSec: '', note: '' },
    { id: 'AM_10', category: 'Athletic Movement', theme: 'I am Speed', badge: 'High Intensity', block: 'Movement Mechanics & Speed', text: '5 Yd, 10 Yd Shuttle Run', sets: '1', reps: '3', duration: '', restSec: '', note: '' },
    // Shooting
    { id: 'Sh_01', category: 'Shooting', theme: 'Becoming a Badass Shooter', badge: 'High Intensity', block: 'Shooting', text: 'Step-Down Power Shooting', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: 'Feed from X' },
    { id: 'Sh_02', category: 'Shooting', theme: 'Becoming a Badass Shooter', badge: 'Low Impact', block: 'Shooting', text: 'Stationary 8M Power Shots', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: '' },
    { id: 'Sh_03', category: 'Shooting', theme: 'Becoming a Badass Shooter', badge: 'Low Impact', block: 'Shooting', text: 'Elbow High-Corner Finishing', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: '' },
    { id: 'Sh_04', category: 'Shooting', theme: 'Becoming a Badass Shooter', badge: 'Low Impact', block: 'Shooting', text: 'Wing Catch & Shoot', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: 'Sell the look up field' },
    { id: 'Sh_05', category: 'Shooting', theme: 'Becoming a Badass Shooter', badge: 'High Intensity', block: 'Shooting', text: 'Hitch & Step-Down Shots', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: '' },
    { id: 'Sh_06', category: 'Shooting', theme: 'Becoming a Badass Shooter', badge: 'High Intensity', block: 'Shooting', text: 'BTB Shooting on the Run', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: 'Cutting from different areas' },
    { id: 'Sh_07', category: 'Shooting', theme: 'Becoming a Badass Shooter', badge: 'High Intensity', block: 'Shooting', text: 'Ground Ball to Side Arm Shots', sets: '2', reps: '25R / 25L', duration: '', restSec: '', note: '' },
    { id: 'Sh_08', category: 'Shooting', theme: 'Becoming a Badass Shooter', badge: 'High Intensity', block: 'Shooting', text: 'Exhausted Free-Position Precision Shots', sets: '2', reps: '20R / 20L', duration: '', restSec: '', note: '' },
    // Creasecraft
    { id: 'CC_01', category: 'Creasecraft', theme: 'Crease Craft', badge: 'Low Impact', block: 'Dominate around the Crease', text: 'Backside Cuts', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: '' },
    { id: 'CC_02', category: 'Creasecraft', theme: 'Crease Craft', badge: 'Low Impact', block: 'Dominate around the Crease', text: 'Quick Stick Crease Finishing', sets: '2', reps: '40R / 40L', duration: '', restSec: '', note: '' },
    { id: 'CC_03', category: 'Creasecraft', theme: 'Crease Craft', badge: 'High Intensity', block: 'Dominate around the Crease', text: 'Crease Roll & Pop Power Shots', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: 'Roll dummy, pop to space, blast' },
    { id: 'CC_04', category: 'Creasecraft', theme: 'Crease Craft', badge: 'High Intensity', block: 'Dominate around the Crease', text: 'Backside Cuts', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: 'Flash across crease low-to-high' },
    // Dodging & Shooting
    { id: 'DS_01', category: 'Dodging & Shooting', theme: 'Becoming an Awesome Dodger', badge: 'High Intensity', block: 'Dodging & Shooting on the Run', text: 'Dodging Dummies from X', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: '' },
    { id: 'DS_02', category: 'Dodging & Shooting', theme: 'Becoming an Awesome Dodger', badge: 'High Intensity', block: 'Dodging & Shooting on the Run', text: 'Sweeping Power Dodge', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: '' },
    { id: 'DS_03', category: 'Dodging & Shooting', theme: 'Becoming an Awesome Dodger', badge: 'High Intensity', block: 'Dodging & Shooting on the Run', text: 'Pick & Roll (W/ Parent)', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: 'set pick & roll to cage' },
    { id: 'DS_04', category: 'Dodging & Shooting', theme: 'Becoming an Awesome Dodger', badge: 'High Intensity', block: 'Dodging & Shooting on the Run', text: 'Wing Dodges', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: '' },
    { id: 'DS_05', category: 'Dodging & Shooting', theme: 'Becoming an Awesome Dodger', badge: 'High Intensity', block: 'Dodging & Shooting on the Run', text: 'Jab Step, Bounce & Drive', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: '' },
    { id: 'DS_06', category: 'Dodging & Shooting', theme: 'Becoming an Awesome Dodger', badge: 'High Intensity', block: 'Dodging & Shooting on the Run', text: '1 Hand Catch, Split Dodge to shot', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: '' },
    { id: 'DS_07', category: 'Dodging & Shooting', theme: 'Becoming an Awesome Dodger', badge: 'High Intensity', block: 'Dodging & Shooting on the Run', text: 'Top-Center Split Dodge to Alley Shot', sets: '2', reps: '30R / 30L', duration: '', restSec: '', note: '' },
    // Stickwork
    { id: 'SW_01', category: 'Stickwork', theme: 'Stick Wizard', badge: 'Low Impact', block: 'Stick Skills', text: 'Pass & Catch', sets: '2', reps: '125R / 125L', duration: '', restSec: '', note: '' },
    { id: 'SW_02', category: 'Stickwork', theme: 'Stick Wizard', badge: 'Low Impact', block: 'Stick Skills', text: 'One-Handed Catch & Pass', sets: '2', reps: '50R / 50L', duration: '', restSec: '', note: '' },
    { id: 'SW_03', category: 'Stickwork', theme: 'Stick Wizard', badge: 'Low Impact', block: 'Stick Skills', text: 'BTB Passes', sets: '2', reps: '50R / 50L', duration: '', restSec: '', note: '' },
    { id: 'SW_04', category: 'Stickwork', theme: 'Stick Wizard', badge: 'Low Impact', block: 'Stick Skills', text: 'Quick Sticks', sets: '2', reps: '75R / 75L', duration: '', restSec: '', note: '' },
    // Conditioning
    { id: 'Tr_01', category: 'Conditioning', theme: 'Transition Wins Games', badge: 'High Intensity', block: 'Conditioning', text: '30-Yard Clear Sprints', sets: '6', reps: '30 yds', duration: '', restSec: '45', note: '' },
    { id: 'Tr_02', category: 'Conditioning', theme: 'Transition Wins Games', badge: 'High Intensity', block: 'Conditioning', text: 'Pro-Agility 5-10-5 Shuttles', sets: '4', reps: '1 / side', duration: '', restSec: '45', note: '' },
    { id: 'Tr_03', category: 'Conditioning', theme: 'Transition Wins Games', badge: 'High Intensity', block: 'Conditioning', text: 'Falling Start 15-Yd Sprints', sets: '2', reps: '5', duration: '', restSec: '60', note: '' },
];

export function getDefaultWarmupDrills(drills) {
    return drills.filter(
        (d) =>
            d.category === 'Warmup' ||
            (d.category === 'Warmup & Cooldown' && /pre|warm/i.test(`${d.theme || ''} ${d.block || ''} ${d.id || ''}`))
    );
}

export function getDefaultCooldownDrills(drills) {
    return drills.filter(
        (d) =>
            d.category === 'Cooldown' ||
            (d.category === 'Warmup & Cooldown' && /post|cool/i.test(`${d.theme || ''} ${d.block || ''} ${d.id || ''}`))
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
    const crease = byCat('Creasecraft');
    const dodge = byCat('Dodging & Shooting');
    const plyo = byCat('Plyometrics');
    const move = byCat('Athletic Movement');
    const cond = byCat('Conditioning');

    const wrap = (dayKey, middle) => {
        const { warmup, cooldown } = createDefaultWarmupCooldownSections(drills);
        return [
            { ...warmup, id: `${dayKey}_warmup` },
            ...middle.filter((s) => s.drillIds.length > 0),
            { ...cooldown, id: `${dayKey}_cooldown` },
        ];
    };

    return {
        monday: wrap('mon', [
            makeSectionFromDrills('mon_stick', stick.slice(0, 2), 'Stick Skills', 'Stick Wizard', 'Stickwork'),
            makeSectionFromDrills('mon_shoot', shoot.slice(0, 3), 'Shooting', 'Becoming a Badass Shooter', 'Shooting'),
            makeSectionFromDrills('mon_cond', cond.slice(0, 2), 'Conditioning', 'Transition Wins Games', 'Conditioning'),
        ]),
        tuesday: wrap('tue', [
            makeSectionFromDrills('tue_plyo', plyo.slice(0, 4), 'Plyometrics', 'Dynamic Prep', 'Plyometrics'),
            makeSectionFromDrills('tue_dodge', dodge.slice(0, 3), 'Dodging & Shooting on the Run', 'Becoming an Awesome Dodger', 'Dodging & Shooting'),
            makeSectionFromDrills('tue_crease', crease.slice(0, 2), 'Dominate around the Crease', 'Crease Craft', 'Creasecraft'),
        ]),
        wednesday: wrap('wed', [
            makeSectionFromDrills('wed_stick', stick, 'Stick Skills', 'Stick Wizard', 'Stickwork'),
            makeSectionFromDrills('wed_shoot', shoot.slice(3, 6), 'Shooting', 'Becoming a Badass Shooter', 'Shooting'),
            makeSectionFromDrills('wed_cond', cond.slice(1, 3), 'Conditioning', 'Transition Wins Games', 'Conditioning'),
        ]),
        thursday: wrap('thu', [
            makeSectionFromDrills('thu_plyo', plyo.slice(4, 8), 'Plyometrics', 'Dynamic Prep', 'Plyometrics'),
            makeSectionFromDrills('thu_dodge', dodge.slice(3, 7), 'Dodging & Shooting on the Run', 'Becoming an Awesome Dodger', 'Dodging & Shooting'),
            makeSectionFromDrills('thu_crease', crease.slice(2, 4), 'Dominate around the Crease', 'Crease Craft', 'Creasecraft'),
        ]),
        friday: wrap('fri', [
            makeSectionFromDrills('fri_stick', stick.slice(0, 2), 'Stick Skills', 'Stick Wizard', 'Stickwork'),
            makeSectionFromDrills('fri_shoot', shoot.slice(5, 8), 'Shooting', 'Becoming a Badass Shooter', 'Shooting'),
            makeSectionFromDrills('fri_crease', crease, 'Dominate around the Crease', 'Crease Craft', 'Creasecraft'),
            makeSectionFromDrills('fri_cond', cond, 'Conditioning', 'Transition Wins Games', 'Conditioning'),
        ]),
        am_day1: wrap('am1', [
            makeSectionFromDrills('am1_move', move.slice(0, 4), 'Movement Mechanics & Speed', 'I am Speed', 'Athletic Movement'),
        ]),
        am_day2: wrap('am2', [
            makeSectionFromDrills('am2_move', move.slice(3, 7), 'Movement Mechanics & Speed', 'I am Speed', 'Athletic Movement'),
            makeSectionFromDrills('am2_plyo', plyo.slice(0, 3), 'Plyometrics', 'Dynamic Prep', 'Plyometrics'),
        ]),
        am_day3: wrap('am3', [
            makeSectionFromDrills('am3_move', move.slice(6, 10), 'Movement Mechanics & Speed', 'I am Speed', 'Athletic Movement'),
            makeSectionFromDrills('am3_cond', cond.slice(0, 2), 'Conditioning', 'Transition Wins Games', 'Conditioning'),
        ]),
        am_day4: wrap('am4', [
            makeSectionFromDrills('am4_plyo', plyo.slice(0, 4), 'Plyometrics', 'Dynamic Prep', 'Plyometrics'),
            makeSectionFromDrills('am4_move', move.slice(0, 3), 'Movement Mechanics & Speed', 'I am Speed', 'Athletic Movement'),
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
