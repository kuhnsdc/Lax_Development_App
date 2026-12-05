// Default Roster, Color Tokens, and Position-Specific 5-Day Workout Templates

const ATHLETE_COLORS = {
    emerald: {
        label: 'Emerald',
        dot: 'bg-emerald-400',
        ring: 'border-emerald-500/60 bg-emerald-500/10',
        badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        bar: 'bg-emerald-500',
        text: 'text-emerald-400',
        pillActive: 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200',
    },
    sky: {
        label: 'Sky',
        dot: 'bg-sky-400',
        ring: 'border-sky-500/60 bg-sky-500/10',
        badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
        bar: 'bg-sky-500',
        text: 'text-sky-400',
        pillActive: 'bg-sky-500/20 border-sky-500/60 text-sky-200',
    },
    amber: {
        label: 'Amber',
        dot: 'bg-amber-400',
        ring: 'border-amber-500/60 bg-amber-500/10',
        badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        bar: 'bg-amber-500',
        text: 'text-amber-400',
        pillActive: 'bg-amber-500/20 border-amber-500/60 text-amber-200',
    },
    violet: {
        label: 'Violet',
        dot: 'bg-violet-400',
        ring: 'border-violet-500/60 bg-violet-500/10',
        badge: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
        bar: 'bg-violet-500',
        text: 'text-violet-400',
        pillActive: 'bg-violet-500/20 border-violet-500/60 text-violet-200',
    },
    rose: {
        label: 'Rose',
        dot: 'bg-rose-400',
        ring: 'border-rose-500/60 bg-rose-500/10',
        badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
        bar: 'bg-rose-500',
        text: 'text-rose-400',
        pillActive: 'bg-rose-500/20 border-rose-500/60 text-rose-200',
    },
};

const DAY_IDS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
const ATHLETIC_DAY_IDS = ['am_day1', 'am_day2', 'am_day3', 'am_day4'];

function createAthleticMovementDays(dayCount = 2) {
    const count = Number(dayCount) === 4 ? 4 : 2;

    const day1 = {
        id: 'am_day1',
        name: 'Move Day 1',
        shortName: 'M1',
        theme: 'Linear Power & Sprint Mechanics',
        badge: 'Athletic Movement',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        isAthleticMovement: true,
        sections: [
            {
                title: 'Plyometrics & Power Jumps',
                items: [
                    { id: 'am1_1', text: 'Drop Squat', sets: '1 × 5' },
                    { id: 'am1_2', text: 'Squat Jumps', sets: '1 × 5' },
                    { id: 'am1_3', text: 'Linear Bound (Distance)', sets: '1 × 5 ea leg' },
                ],
            },
            {
                title: 'Movement Mechanics & Linear Speed',
                items: [
                    { id: 'am1_4', text: 'Stationary to Moving March', sets: '3 sets' },
                    { id: 'am1_5', text: 'Stationary to Moving Skips', sets: '3 sets' },
                    { id: 'am1_6', text: 'Jog 15 Yards', sets: '3 sets' },
                    { id: 'am1_7', text: 'Jog, Sprint, Jog', sets: '3 sets' },
                    { id: 'am1_8', text: 'Sprint 15 Yards', sets: '3 sets' },
                ],
            },
        ],
    };

    const day2 = {
        id: 'am_day2',
        name: 'Move Day 2',
        shortName: 'M2',
        theme: 'Rotational Power & Crossover Agility',
        badge: 'Athletic Movement',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        isAthleticMovement: true,
        sections: [
            {
                title: 'Rotational & Lateral Plyometrics',
                items: [
                    { id: 'am2_1', text: 'Rotational Drop Squats', sets: '1 × 5 ea dir' },
                    { id: 'am2_2', text: '45 Degree Bounds', sets: '1 × 5 ea leg' },
                    { id: 'am2_3', text: 'Rotational Squat Jumps', sets: '1 × 5 ea dir' },
                ],
            },
            {
                title: 'Crossover Speed & Change of Direction',
                items: [
                    { id: 'am2_4', text: 'Crossover to High Knee Extension', sets: '1 × 5 ea leg' },
                    { id: 'am2_5', text: 'Crossover to Acceleration (5 yds)', sets: '1 × 5 ea leg' },
                    { id: 'am2_6', text: 'Crossover, Accel, Decel, Breakdown', sets: '1 × 5 ea leg' },
                    { id: 'am2_7', text: '5 Yd, 10 Yd Shuttle Run', sets: '1 × 3 ea leg' },
                ],
            },
        ],
    };

    const day3 = {
        id: 'am_day3',
        name: 'Move Day 3',
        shortName: 'M3',
        theme: 'Linear Power Progression & Sprint Volume',
        badge: 'Athletic Movement',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        isAthleticMovement: true,
        sections: [
            {
                title: 'Plyometrics & Power Jumps',
                items: [
                    { id: 'am3_1', text: 'Drop Squat', sets: '2 × 5' },
                    { id: 'am3_2', text: 'Squat Jumps', sets: '2 × 5' },
                    { id: 'am3_3', text: 'Linear Bound (Distance)', sets: '2 × 5 ea leg' },
                ],
            },
            {
                title: 'Movement Mechanics & Linear Speed',
                items: [
                    { id: 'am3_4', text: 'Stationary to Moving March', sets: '3 sets' },
                    { id: 'am3_5', text: 'Stationary to Moving Skips', sets: '3 sets' },
                    { id: 'am3_6', text: 'Jog 15 Yards', sets: '3 sets' },
                    { id: 'am3_7', text: 'Jog, Sprint, Jog', sets: '3 sets' },
                    { id: 'am3_8', text: 'Sprint 15 Yards', sets: '3 sets' },
                ],
            },
        ],
    };

    const day4 = {
        id: 'am_day4',
        name: 'Move Day 4',
        shortName: 'M4',
        theme: 'Rotational Progression & Deceleration',
        badge: 'Athletic Movement',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        isAthleticMovement: true,
        sections: [
            {
                title: 'Rotational & Lateral Plyometrics',
                items: [
                    { id: 'am4_1', text: 'Rotational Drop Squats', sets: '2 × 5 ea dir' },
                    { id: 'am4_2', text: '45 Degree Bounds', sets: '2 × 5 ea leg' },
                    { id: 'am4_3', text: 'Rotational Squat Jumps', sets: '2 × 5 ea dir' },
                ],
            },
            {
                title: 'Crossover Speed & Change of Direction',
                items: [
                    { id: 'am4_4', text: 'Crossover to High Knee Extension', sets: '2 × 5 ea leg' },
                    { id: 'am4_5', text: 'Crossover to Acceleration (5 yds)', sets: '1 × 5 ea leg' },
                    { id: 'am4_6', text: 'Crossover, Accel, Decel, Breakdown', sets: '1 × 5 ea leg' },
                    { id: 'am4_7', text: '5 Yd, 10 Yd Shuttle Run', sets: '1 × 3 ea leg' },
                ],
            },
        ],
    };

    return count === 4 ? [day1, day2, day3, day4] : [day1, day2];
}

// Mo's original 5-day Attack Dev Plan (preserved faithfully from kuhnsdc.github.io/Lax_Workout_plan/)
function createAttackTemplate() {
    return [
        {
            id: 'monday',
            name: 'Monday',
            theme: 'Becoming a Badass Shooter',
            badge: 'High Intensity',
            badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'mon_1', text: 'Line Hops, Pogos, Lateral Bounds test', sets: '2 sets', reps: '15', duration: '3m' },
                        { id: 'mon_2', text: 'Leg Swings (Fwd/Back) /  Squats', sets: '2 sets', reps: '15' },
                        { id: 'mon_3', text: 'Skaters', sets: '3 sets', reps: '15', restSec: 15 },
                        { id: 'mon_4', text: 'Banded A-Skips', sets: '3 sets', reps: '5', restSec: 45 },
                        { id: 'mon_5', text: 'Broad Jump to Stick Landing', sets: '3 sets', reps: '5', restSec: 60, note: 'Silent, soft landing' }
                    ]
                },
                {
                    title: 'Stick Work & 8M Power Shooting',
                    items: [
                        { id: 'mon_6', text: '8M Step-Down Power Driving', sets: '2 sets', reps: '20R / 20L' },
                        { id: 'mon_7', text: 'Dodging Dummies from X', sets: '2 sets', reps: '20R / 20L' },
                        { id: 'mon_8', text: 'Elbow High-Corner Finishing', sets: '2 sets', reps: '25R / 25L' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'mon_9', text: 'Quad & Glute static holds', duration: '6m', note: '(Standing Quad & Figure-4)' }
                    ]
                }
            ]
        },
        {
            id: 'tuesday',
            name: 'Tuesday',
            theme: 'Low-Impact Power & Elite Stickwork',
            badge: 'Low Impact',
            badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'tue_1', text: 'Plyometrics skipped to preserve joints (low-impact focus).', note: 'Joint preservation rule' }
                    ]
                },
                {
                    title: 'Low-Impact Stick Work & 8M Power Arc',
                    items: [
                        { id: 'tue_2', text: 'Stationary 8M Power Shots', sets: '2 sets', reps: '30R / 30L' },
                        { id: 'tue_3', text: 'Pass & Catch', sets: '2 sets', reps: '125R / 125L' },
                        { id: 'tue_4', text: 'Wing Catch & Shoot', sets: '2 sets', reps: '30R / 30L' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'tue_5', text: '60s holds for quads, hip flexors, calves', sets: '2 sets', reps: '60 sec' }
                    ]
                }
            ]
        },
        {
            id: 'wednesday',
            name: 'Wednesday',
            theme: 'Wing Play & Pick-and-Roll Mastery',
            badge: 'High Intensity',
            badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'wed_1', text: 'Kneeling lunges, lateral band walks, calf raises', duration: '8m', restSec: 480 },
                        { id: 'wed_2', text: 'Lateral Skaters', sets: '3 sets', reps: '6 / Per Side', restSec: 45, note: 'Soft, wide lateral bounds' },
                        { id: 'wed_3', text: 'Rotational Deceleration Cuts', sets: '3 sets', reps: '5 / Per Side', restSec: 45, note: '90° plant & drop' }
                    ]
                },
                {
                    title: 'Stick Work & 8M Power Sweep',
                    items: [
                        { id: 'wed_4', text: '8M Sweeping Power Dodge', sets: '2 sets', reps: '20R / 20L' },
                        { id: 'wed_5', text: 'Working Off Picks (W/ Parent)', sets: '2 sets', reps: '25R / 25L' },
                        { id: 'wed_6', text: 'Off-Hand Wing Dodges', sets: '2 sets', reps: '20R / 20L' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'wed_7', text: "Runner's lunges & quad foam stretching", duration: '6m', restSec: 360 }
                    ]
                }
            ]
        },
        {
            id: 'thursday',
            name: 'Thursday',
            theme: 'Low-Impact Free Position Focus',
            badge: 'Low Impact',
            badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'thu_1', text: 'Plyometrics skipped to protect knees (low-impact focus).', note: 'Joint protection rule' }
                    ]
                },
                {
                    title: 'Low-Impact Stick Work & Shooting',
                    items: [
                        { id: 'thu_2', text: 'Ground Ball to Side Arm Shots', reps: '25R / 25L' },
                        { id: 'thu_3', text: 'Quick Stick Crease Finishing', sets: '2 sets', reps: '40R / 40L' },
                        { id: 'thu_4', text: 'Jab Step, Bounce & Drive', sets: '2 sets', reps: '25R / 25L' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'thu_5', text: 'Static quad, hamstring & hip flexor stretches', duration: '8m', restSec: 480 }
                    ]
                }
            ]
        },
        {
            id: 'friday',
            name: 'Friday',
            theme: 'Crease Craft & Tight-Space Power',
            badge: 'High Intensity',
            badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'fri_1', text: 'Couch stretch, agility ladder fast-feet, toe/heel walks', duration: '8m', restSec: 480 },
                        { id: 'fri_2', text: 'Drop-Step to Acceleration', sets: '3 sets', reps: '6', restSec: 45, note: '5yd burst out of turn' },
                        { id: 'fri_3', text: 'Low-Depth Pogo Hops', sets: '3 sets', reps: '10', restSec: 45, note: 'Stiff ankles, low knee bend' }
                    ]
                },
                {
                    title: 'Stick Work & Tight-Space Power',
                    items: [
                        { id: 'fri_4', text: '8M Roll-and-Rise Power Shots', sets: '2 sets', reps: '20R / 20L' },
                        { id: 'fri_5', text: 'Quick Stick', sets: '2 sets', reps: '25R / 25L' },
                        { id: 'fri_6', text: 'Backside Cuts', sets: '2 sets', reps: '20R / 20L' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'fri_7', text: 'Quad, hip flexor & glute static holds', duration: '6m', restSec: 360 }
                    ]
                }
            ]
        }
    ];
}

function createMidfieldTemplate() {
    return [
        {
            id: 'monday',
            name: 'Monday',
            theme: 'Two-Way Engine & Alley Speed',
            badge: 'High Intensity',
            badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'mon_1', text: 'World’s Greatest Stretch + Banded Monster Walks', duration: '4m' },
                        { id: 'mon_2', text: 'A-Skip Build-Ups & Hip Openers', duration: '4m' }
                    ]
                },
                {
                    title: 'Transition Conditioning',
                    items: [
                        { id: 'mon_3', text: '30-Yard Clear Sprints', sets: '6 sets', reps: '30 yds', restSec: 45 },
                        { id: 'mon_4', text: 'Pro-Agility 5-10-5 Shuttles', sets: '4 sets', reps: '1 / side', restSec: 45 }
                    ]
                },
                {
                    title: 'Alley Dodging & Shooting on the Run',
                    items: [
                        { id: 'mon_5', text: 'Top-Center Split Dodge to Alley Shot', sets: '2 sets', reps: '20R / 20L' },
                        { id: 'mon_6', text: 'Wall Ball High-Tempo Two-Handed', sets: '2 sets', reps: '100R / 100L' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'mon_7', text: '90/90 Hip Switches & Standing Calf Lengthening', duration: '6m', restSec: 360 }
                    ]
                }
            ]
        },
        {
            id: 'tuesday',
            name: 'Tuesday',
            theme: 'Draw Control & Wall Ball Precision',
            badge: 'Skill & Volume',
            badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'tue_1', text: 'Band Pull-Aparts & Forearm Mobility', duration: '8m' }
                    ]
                },
                {
                    title: 'Draw Reactions & Stick Mastery',
                    items: [
                        { id: 'tue_2', text: 'Draw Self-Pop & Clamp Ground Ball Pickups', reps: '40 reps' },
                        { id: 'tue_3', text: 'One-Handed & Quick-Stick Wall Ball', sets: '2 sets', reps: '125R / 125L' },
                        { id: 'tue_4', text: 'Transition Catch-and-Release Long Passes', sets: '2 sets', reps: '20R / 20L' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'tue_5', text: 'Hamstring & Thoracic Spine Foam Roll', duration: '8m' }
                    ]
                }
            ]
        },
        {
            id: 'wednesday',
            name: 'Wednesday',
            theme: 'Defensive Footwork & Re-Dodge',
            badge: 'High Intensity',
            badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'wed_1', text: 'Banded Lateral Walks & Single-Leg Balance Holds', duration: '8m' }
                    ]
                },
                {
                    title: 'Defensive Slide & Recovery',
                    items: [
                        { id: 'wed_2', text: 'Mirror Zig-Zag Drop Steps', sets: '4 sets × 20s', restSec: 45 },
                        { id: 'wed_3', text: 'Approach-Break-Slide Cone Drill', sets: '4 reps / side', restSec: 45 }
                    ]
                },
                {
                    title: 'Roll-Back & Re-Attack',
                    items: [
                        { id: 'wed_4', text: 'Alley Face-Dodge to Roll-Back Sweep', sets: '2 sets', reps: '20R / 20L' },
                        { id: 'wed_5', text: 'Ground Ball Scrum Escape & Outlet Pass', reps: '30 reps' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'wed_6', text: 'Couch Stretch & Figure-4 Glute Hold', duration: '6m' }
                    ]
                }
            ]
        },
        {
            id: 'thursday',
            name: 'Thursday',
            theme: 'Active Recovery & Off-Hand Polish',
            badge: 'Low Impact',
            badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'thu_1', text: 'Plyometrics skipped; focus on clean stick mechanics.', note: 'Recovery focus' }
                    ]
                },
                {
                    title: 'Non-Dominant Hand Immersion',
                    items: [
                        { id: 'thu_2', text: 'Off-Hand Only Wall Ball Routine', reps: '150 reps' },
                        { id: 'thu_3', text: 'Off-Hand Hitch & Step-Down Shots', reps: '40 reps' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'thu_4', text: 'Hip Flexor, Adductor & Shoulder Stretches', duration: '8m' }
                    ]
                }
            ]
        },
        {
            id: 'friday',
            name: 'Friday',
            theme: 'Fast-Break Finishing & Game Speed',
            badge: 'High Intensity',
            badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'fri_1', text: 'Agility Ladder Fast-Feet & Pogo Hops', duration: '8m' }
                    ]
                },
                {
                    title: 'Transition Conditioning',
                    items: [
                        { id: 'fri_2', text: 'Falling Start 15-Yd Sprints', sets: '2 sets', reps: '5', restSec: 60 }
                    ]
                },
                {
                    title: 'Alley Dodging & Shooting on the Run',
                    items: [
                        { id: 'fri_3', text: 'Sprint Catch & High-Low Bounce Finish', sets: '2 sets', reps: '20R / 20L' },
                        { id: 'fri_4', text: 'Exhausted Free-Position Precision Shots', sets: '2 sets', reps: '20R / 20L' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'fri_5', text: 'Quad, Hamstring & Calf 60s Holds', duration: '6m' }
                    ]
                }
            ]
        }
    ];
}

function createDefenseTemplate() {
    return [
        {
            id: 'monday',
            name: 'Monday',
            theme: '1v1 Footwork & Hip Turn Speed',
            badge: 'High Intensity',
            badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'mon_1', text: 'Cossack Squats & Lateral Band Walks', duration: '4m' },
                        { id: 'mon_2', text: 'Ankle Dorsiflexion & Calf Raises', duration: '4m' }
                    ]
                },
                {
                    title: 'Defensive Footwork Matrix',
                    items: [
                        { id: 'mon_3', text: 'Box Drill', sets: '4 sets', restSec: 45 },
                        { id: 'mon_4', text: 'Approach-and-Breakdown Chokepoints', sets: '12 reps / side', restSec: 30 }
                    ]
                },
                {
                    title: 'Stick Discipline & Clearing',
                    items: [
                        { id: 'mon_5', text: 'Controlled Poke & Lift Check Precision on Cone', reps: '40 reps' },
                        { id: 'mon_6', text: 'Roll-Away Pressure Clears', sets: '2 sets', reps: '15R / 15L' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'mon_7', text: 'Pigeon Pose & Standing Quad Stretch', duration: '6m', restSec: 360 }
                    ]
                }
            ]
        },
        {
            id: 'tuesday',
            name: 'Tuesday',
            theme: 'Ground Balls & Outlet Passing',
            badge: 'Skill & Volume',
            badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'tue_1', text: 'Glute Bridges & Thoracic Rotations', duration: '8m' }
                    ]
                },
                {
                    title: 'Vacuum GBs & Wall Ball',
                    items: [
                        { id: 'tue_2', text: 'Contested Ground Ball Scoop to Immediate Cradle-Away', sets: '2 sets', reps: '25R / 25L' },
                        { id: 'tue_3', text: 'Quick-Release Wall Ball', sets: '2 sets', reps: '110R / 110L' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'tue_4', text: 'Adductor, Hamstring & Calf 60s Holds', duration: '8m' }
                    ]
                }
            ]
        },
        {
            id: 'wednesday',
            name: 'Wednesday',
            theme: 'Slide Package & Recovery Angles',
            badge: 'High Intensity',
            badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'wed_1', text: 'Leg Swings, Goblet Squat Hold & Lateral Lunges', duration: '8m' }
                    ]
                },
                {
                    title: 'Slide & Recover',
                    items: [
                        { id: 'wed_2', text: 'Crease Slide -> Bump -> Recover to Backside', reps: '6 / side', restSec: 45 },
                        { id: 'wed_3', text: 'Lateral Skater Bounds (Stick Silent Landing)', sets: '3 sets', reps: '6 / side', restSec: 45 }
                    ]
                },
                {
                    title: 'Interceptions & Banjo Clears',
                    items: [
                        { id: 'wed_4', text: 'Jump the Pass Lane', reps: '30 reps' },
                        { id: 'wed_5', text: 'GLE Escape & Long Diagonal Clear', sets: '2 sets', reps: '15R / 15L' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'wed_6', text: 'Quad & Glute Static Lengthening', duration: '6m' }
                    ]
                }
            ]
        },
        {
            id: 'thursday',
            name: 'Thursday',
            theme: 'Stick Protection & Communication',
            badge: 'Low Impact',
            badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'thu_1', text: 'Light tissue prep; no plyometrics to protect knees.', note: 'Joint protection rule' }
                    ]
                },
                {
                    title: 'Precision Stickwork',
                    items: [
                        { id: 'thu_2', text: 'Single-Handed Stick Control Wall Ball', sets: '2 sets', reps: '75R / 75L' },
                        { id: 'thu_3', text: 'Back-Shoulder Over-Head Outlet Passes', sets: '2 sets', reps: '20R / 20L' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'thu_4', text: 'Hip Flexor & Hamstring Static Holds', duration: '8m' }
                    ]
                }
            ]
        },
        {
            id: 'friday',
            name: 'Friday',
            theme: 'Lockdown X-Defense & Transition',
            badge: 'High Intensity',
            badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'fri_1', text: 'Agility Ladder + Hip Flip Pivots', duration: '8m' }
                    ]
                },
                {
                    title: 'GLE Cutoff Burst',
                    items: [
                        { id: 'fri_2', text: 'Drop-Step Sprint to Goal-Line Extended', sets: '5 reps / side', restSec: 45 }
                    ]
                },
                {
                    title: 'Clear & Attack',
                    items: [
                        { id: 'fri_3', text: 'Cause Turnover Drill -> Scoop -> 30yd Clear Sprint', reps: '16 reps' },
                        { id: 'fri_4', text: 'Quick-Stick Wall Ball Cool-Off', sets: '2 sets', reps: '75R / 75L' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'fri_5', text: 'Figure-4 Glute & Standing Quad Stretch', duration: '6m' }
                    ]
                }
            ]
        }
    ];
}

function createGoalieTemplate() {
    return [
        {
            id: 'monday',
            name: 'Monday',
            theme: 'Explosive Step & Top-Hand Speed',
            badge: 'High Intensity',
            badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'mon_1', text: '2-Ball Juggling + Ankle Mobility Circles', duration: '4m' },
                        { id: 'mon_2', text: 'Lateral Hip Openers & Squat Hold', duration: '4m' }
                    ]
                },
                {
                    title: 'Crease Explosiveness',
                    items: [
                        { id: 'mon_3', text: '45° Attack-the-Ball Explosive Steps', sets: '4 sets × 8/side', restSec: 45 },
                        { id: 'mon_4', text: 'Low-Depth Reactive Split Drops', sets: '3 sets × 6 reps', restSec: 45 }
                    ]
                },
                {
                    title: 'Reaction Saves & Clearing',
                    items: [
                        { id: 'mon_5', text: 'Tennis Ball Rapid Wall Reactions', reps: '60 catches' },
                        { id: 'mon_6', text: 'Pipe-to-Pipe Arc Walk + Save Form Reps', reps: '50 reps' },
                        { id: 'mon_7', text: 'Outlet Clear Accuracy Passes', reps: '30 reps' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'mon_8', text: 'Butterfly Groin Hold & Quad Stretch', duration: '6m', restSec: 360 }
                    ]
                }
            ]
        },
        {
            id: 'tuesday',
            name: 'Tuesday',
            theme: 'High-Volume Clearing & Stick Work',
            badge: 'Skill & Volume',
            badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'tue_1', text: 'Band External Rotations & Forearm Stretches', duration: '8m' }
                    ]
                },
                {
                    title: 'Goalie Stick Mastery',
                    items: [
                        { id: 'tue_2', text: 'Goalie Stick Wall Ball (Short & Long Distance)', reps: '200 reps' },
                        { id: 'tue_3', text: 'Back-Up the Shot Sprint & Box Outlet', reps: '24 reps' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'tue_4', text: 'Calf, Hip Flexor & Shoulder Static Holds', duration: '8m' }
                    ]
                }
            ]
        },
        {
            id: 'wednesday',
            name: 'Wednesday',
            theme: 'Low-Shot Tracking & Rebound Control',
            badge: 'High Intensity',
            badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'wed_1', text: 'Kneeling Lunges, Banded Walks & Calf Raises', duration: '8m' }
                    ]
                },
                {
                    title: 'Lateral Crease Agility',
                    items: [
                        { id: 'wed_2', text: 'Cone-to-Cone Lateral Quick Steps', sets: '4 sets × 20s', restSec: 45 }
                    ]
                },
                {
                    title: 'Low-Corner & Bounce Shots',
                    items: [
                        { id: 'wed_3', text: 'Drop-and-Drive Low-Angle Saves', sets: '2 sets', reps: '20R / 20L' },
                        { id: 'wed_4', text: 'Rebound Sweep & Quick Outlet', reps: '30 reps' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'wed_5', text: 'Quad & Glute Static Stretches', duration: '6m' }
                    ]
                }
            ]
        },
        {
            id: 'thursday',
            name: 'Thursday',
            theme: 'Visual Tracking & Recovery',
            badge: 'Low Impact',
            badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'thu_1', text: 'Light mobility only; protect knees for weekend play.', note: 'Joint protection rule' }
                    ]
                },
                {
                    title: 'Precision Tracking',
                    items: [
                        { id: 'thu_2', text: 'Color-Call Tennis Ball Reaction Catches', reps: '50 reps' },
                        { id: 'thu_3', text: 'Calm-Breathing Crease Walk & Form Reps', reps: '40 reps' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'thu_4', text: 'Static Full-Body Lengthening', duration: '8m' }
                    ]
                }
            ]
        },
        {
            id: 'friday',
            name: 'Friday',
            theme: '8-Meter Free-Position & Fast-Break Saves',
            badge: 'High Intensity',
            badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
            sections: [
                {
                    title: 'Plyometrics & Dynamic Prep',
                    items: [
                        { id: 'fri_1', text: 'Ladder Footwork & Banded Scissors', duration: '8m' }
                    ]
                },
                {
                    title: 'Reaction Bursts',
                    items: [
                        { id: 'fri_2', text: 'Whistle-React Step & Punch', sets: '3 sets × 10 reps', restSec: 45 }
                    ]
                },
                {
                    title: '8M & Crease Pressure',
                    items: [
                        { id: 'fri_3', text: '8M Stance-Hold & Explosive Step Saves', reps: '40 reps' },
                        { id: 'fri_4', text: 'Save-to-Long-Clear Under 3-Second Clock', reps: '20 reps' }
                    ]
                },
                {
                    title: 'Stretching & Cool-Down',
                    items: [
                        { id: 'fri_5', text: 'Groin, Hip Flexor & Quad Stretches', duration: '6m' }
                    ]
                }
            ]
        }
    ];
}

function createBlankTemplate() {
    const dayConfigs = [
        { id: 'monday', name: 'Monday', theme: 'Speed & Skill Session', badge: 'High Intensity', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
        { id: 'tuesday', name: 'Tuesday', theme: 'Stickwork & Volume', badge: 'Skill & Volume', badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/30' },
        { id: 'wednesday', name: 'Wednesday', theme: 'Agility & Field IQ', badge: 'High Intensity', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
        { id: 'thursday', name: 'Thursday', theme: 'Low-Impact Refinement', badge: 'Low Impact', badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' },
        { id: 'friday', name: 'Friday', theme: 'Game-Speed Finishing', badge: 'High Intensity', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
    ];

    return dayConfigs.map((d) => ({
        ...d,
        sections: [
            {
                title: 'Plyometrics & Dynamic Prep',
                items: [
                    { id: `${d.id.slice(0, 3)}_1`, text: 'Couch stretch, leg swings & banded activation', duration: '8m', restSec: 480 }
                ]
            },
            {
                title: 'Main Lacrosse Block',
                items: [
                    { id: `${d.id.slice(0, 3)}_2`, text: 'Custom drill — click edit to tailor for this athlete', reps: '40 reps' }
                ]
            },
            {
                title: 'Stretching & Cool-Down',
                items: [
                    { id: `${d.id.slice(0, 3)}_3`, text: 'Static quad, glute & calf stretches', duration: '6m', restSec: 360 }
                ]
            }
        ]
    }));
}

function getPlanTemplateByKey(key) {
    switch (key) {
        case 'Attack':
            return createAttackTemplate();
        case 'Midfield':
            return createMidfieldTemplate();
        case 'Defense':
            return createDefenseTemplate();
        case 'Goalie':
            return createGoalieTemplate();
        default:
            return createBlankTemplate();
    }
}

function getDefaultAthletes() {
    return [
        {
            id: 'ath_mo',
            name: 'Mo',
            nickname: 'Mo Mo Monster',
            position: 'Attack',
            planTitle: "Mo's Attack Dev Plan",
            focus: 'Knee Care, Shooting Power, Being a Bad Ass',
            dailyCapMin: 45,
            color: 'emerald',
            isOriginal: true,
            workoutPlan: createAttackTemplate(),
        },
        {
            id: 'dan_kuhns',
            name: 'Dan Kuhns',
            nickname: 'Lockdown',
            position: 'Defense',
            planTitle: "Maya's Lockdown Defense Plan",
            focus: 'Footwork, Hip Mobility, Approach & Checks',
            dailyCapMin: 45,
            color: 'sky',
            isOriginal: false,
            workoutPlan: createDefenseTemplate(),
        },
        {
            id: 'ath_jax',
            name: 'Jax Morales',
            nickname: 'Two-Way Engine',
            position: 'Midfield',
            planTitle: "Jax's Midfield Engine Plan",
            focus: 'Transition Speed, Draw Control & Off-Hand Dodging',
            dailyCapMin: 45,
            color: 'amber',
            isOriginal: false,
            workoutPlan: createMidfieldTemplate(),
        },
        {
            id: 'ath_chloe',
            name: 'Chloe Lin',
            nickname: 'Brickwall',
            position: 'Goalie',
            planTitle: "Chloe's Crease Command Plan",
            focus: 'Hand Speed, Explosive Step & Clearing Accuracy',
            dailyCapMin: 45,
            color: 'violet',
            isOriginal: false,
            workoutPlan: createGoalieTemplate(),
        }
    ];
}
