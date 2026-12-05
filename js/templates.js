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

export function buildDefaultPlanAssignments(drills) {
    const byCat = (cat) => drills.filter((d) => d.category === cat).map((d) => d.id);
    const stick = byCat('Stickwork');
    const shoot = byCat('Shooting');
    const dodge = byCat('Dodging & Shooting');
    const plyo = byCat('Plyometrics');
    const move = byCat('Athletic Movement');

    return {
        monday: [...stick.slice(0, 2), ...shoot.slice(0, 2)],
        tuesday: [...plyo.slice(0, 3), ...dodge.slice(0, 2)],
        wednesday: [...stick, ...shoot.slice(1, 3)],
        thursday: [...plyo.slice(0, 2), ...dodge],
        friday: [...stick.slice(0, 2), ...shoot, ...dodge.slice(0, 1)],
        am_day1: [...move.slice(0, 4)],
        am_day2: [...move.slice(0, 3), ...plyo.slice(0, 2)],
        am_day3: [...move],
        am_day4: [...plyo, ...move.slice(0, 2)],
    };
}
