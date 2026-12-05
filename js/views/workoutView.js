// Athlete Interactive Workout Player, Daily Readiness Check-In & Warm-Up View

import { COLOR_TOKENS, DAYS, MOVE_DAYS } from '../config.js';
import {
    BADGE_REGISTRY,
    completeDailyWarmup,
    getLevelInfo,
    submitDailyCheckin,
    toggleBlockCompletion,
    toggleDrillCompletion,
} from '../gamification.js';
import {
    escapeHtml,
    getActiveAthlete,
    getDateKey,
    getDayDrillsForAthlete,
    getState,
    setState,
} from '../state.js';
import { setTimerDuration } from '../timer.js';

const collapsedWorkoutBlocks = new Set();

function getAvailableDaysForAthlete(athlete) {
    const moveCount = Number(athlete?.athleticDays) || 0;
    const clampedMoveCount = moveCount > 0 ? Math.min(moveCount, MOVE_DAYS.length) : 0;
    const moves = clampedMoveCount > 0 ? MOVE_DAYS.slice(0, clampedMoveCount) : [];
    return [...DAYS, ...moves];
}

function groupDrillsByBlock(drills) {
    const map = new Map();
    drills.forEach((d) => {
        const key = d.block || d.category || 'Drills';
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(d);
    });
    return Array.from(map.entries());
}

function handleDrillToggleResult(res, showToast) {
    if (res.completed) {
        const bonusTxt = res.dayBonus ? ' +50 Day Bonus!' : '';
        showToast(`+${res.xpDelta} XP!${bonusTxt}`);
    }
    if (res.leveledUp) {
        showToast(`Level Up! Lv.${res.newLevel.level} ${res.newLevel.name}`);
    }
    if (res.newlyUnlocked && res.newlyUnlocked.length > 0) {
        res.newlyUnlocked.forEach((b) => showToast(`Badge Unlocked: ${b.name}!`));
    }
}

export function renderWorkoutView(container, { openTimerModal, showToast }) {
    const state = getState();
    const athlete = getActiveAthlete(state);
    if (!athlete) return;

    const dateKey = getDateKey();
    const tok = COLOR_TOKENS[athlete.color] || COLOR_TOKENS.emerald;
    const lvl = getLevelInfo(athlete.xp);
    const availableDays = getAvailableDaysForAthlete(athlete);
    const activeDayId = availableDays.some((d) => d.id === state.session.selectedDayId)
        ? state.session.selectedDayId
        : availableDays[0].id;

    const dayDrills = getDayDrillsForAthlete(athlete, activeDayId, state);
    const dayProgress = state.progress?.[athlete.id]?.[dateKey] || {};
    const completedCount = dayDrills.filter((d) => Boolean(dayProgress[d.id])).length;
    const pct = dayDrills.length > 0 ? Math.round((completedCount / dayDrills.length) * 100) : 0;
    const checkin = state.checkins?.[athlete.id]?.[dateKey] || null;
    const warmupDone = Boolean(state.warmupLogs?.[athlete.id]?.[dateKey]);

    const moveCount = Number(athlete?.athleticDays) || 0;
    const moveEnabled = moveCount > 0;
    const activeMoveOption = moveCount === 3 ? 3 : athlete?.preferredAthleticDays === 3 ? 3 : 2;
    const moveDaysList = moveEnabled ? MOVE_DAYS.slice(0, moveCount === 3 ? 3 : moveCount === 4 ? 4 : 2) : [];

    container.innerHTML = `
        <div class="space-y-4 animate-pop-in">
            <!-- Athlete Hero Card -->
            <section class="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl">
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <div class="flex items-center gap-3.5">
                        <div class="w-12 h-12 rounded-2xl ${tok.ring} border flex items-center justify-center shrink-0">
                            <span class="w-4 h-4 rounded-full ${tok.dot}"></span>
                        </div>
                        <div>
                            <div class="flex items-center gap-2 flex-wrap">
                                <h1 class="text-xl font-extrabold text-white">${escapeHtml(athlete.name)}</h1>
                                <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full border ${tok.badge}">${escapeHtml(athlete.position)}</span>
                                <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-brand-300 border border-slate-700">
                                    Lv.${lvl.level} ${escapeHtml(lvl.name)}
                                </span>
                            </div>
                            <div class="mt-1.5 flex items-center gap-3 text-xs text-slate-400">
                                <span class="text-amber-400 font-bold"><i class="fa-solid fa-fire"></i> ${athlete.streak || 0} day streak</span>
                                <span>•</span>
                                <span class="font-mono text-slate-300">${athlete.xp || 0} / ${lvl.nextLevelXp} XP</span>
                            </div>
                        </div>
                    </div>

                    <div class="flex items-center gap-2">
                        <button id="go-warmup-btn" type="button"
                            class="px-3 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${warmupDone ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'}">
                            <i class="fa-solid ${warmupDone ? 'fa-check-circle' : 'fa-shield-heart text-amber-400'}"></i>
                            ${warmupDone ? 'Warm-Up Done' : 'Warm-Up'}
                        </button>
                    </div>
                </div>

                <!-- XP & Today's Progress Bars -->
                <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div class="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-3">
                        <div class="flex justify-between text-[11px] font-semibold text-slate-400 mb-1.5">
                            <span>Level Progress</span>
                            <span class="text-brand-400">${lvl.pct}%</span>
                        </div>
                        <div class="h-2 rounded-full bg-slate-800 overflow-hidden">
                            <div class="h-full bg-brand-500 transition-all duration-300" style="width: ${lvl.pct}%"></div>
                        </div>
                    </div>
                    <div class="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-3">
                        <div class="flex justify-between text-[11px] font-semibold text-slate-400 mb-1.5">
                            <span>Today's Workout (${completedCount}/${dayDrills.length})</span>
                            <span class="${tok.text}">${pct}%</span>
                        </div>
                        <div class="h-2 rounded-full bg-slate-800 overflow-hidden">
                            <div class="h-full ${tok.bar} transition-all duration-300" style="width: ${pct}%"></div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Day Tabs & Player Mode Toggle -->
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
                    ${DAYS
            .map((d) => {
                const active = d.id === activeDayId;
                return `
                                <button type="button" data-day-id="${d.id}"
                                    class="day-tab-btn px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition ${active ? 'bg-brand-600 border-brand-500 text-white shadow' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'}">
                                    ${escapeHtml(d.short)}
                                </button>
                            `;
            })
            .join('')}
                </div>

                <div class="inline-flex bg-slate-900 border border-slate-800 rounded-xl p-1">
                    <button type="button" data-player-mode="checklist"
                        class="player-mode-btn px-2.5 py-1 rounded-lg text-xs font-semibold transition ${state.session.playerMode === 'checklist' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}">
                        <i class="fa-solid fa-list-check mr-1"></i>Checklist
                    </button>
                    <button type="button" data-player-mode="focus"
                        class="player-mode-btn px-2.5 py-1 rounded-lg text-xs font-semibold transition ${state.session.playerMode === 'focus' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}">
                        <i class="fa-solid fa-play mr-1"></i>Focus
                    </button>
                </div>
            </div>

            <!-- Optional Add-On: Movement Mechanics & Speed -->
            <div class="bg-slate-900/80 border border-slate-800 rounded-2xl px-3.5 py-2.5 space-y-2.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <label for="move-addon-checkbox" class="flex items-center gap-2.5 cursor-pointer select-none">
                        <input id="move-addon-checkbox" type="checkbox" ${moveEnabled ? 'checked' : ''}
                            class="w-4 h-4 rounded border-slate-700 bg-slate-950 text-amber-500 focus:ring-amber-500/40 cursor-pointer">
                        <div class="flex items-center gap-2 flex-wrap">
                            <span class="text-xs font-bold text-slate-200">Movement Mechanics &amp; Speed</span>
                            <span class="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                Optional Add-On
                            </span>
                        </div>
                    </label>

                    <div class="inline-flex items-center bg-slate-950 border border-slate-800 rounded-xl p-0.5 gap-0.5 ${moveEnabled ? '' : 'opacity-60'}">
                        ${[2, 3]
            .map((opt) => {
                const selected = activeMoveOption === opt && moveEnabled;
                return `
                                    <button type="button" data-move-days="${opt}"
                                        class="move-days-opt-btn px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${selected ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-400 hover:text-white border border-transparent'}">
                                        ${opt} Days
                                    </button>
                                `;
            })
            .join('')}
                    </div>
                </div>

                ${moveEnabled
            ? `<div class="flex items-center gap-1.5 overflow-x-auto pt-0.5">
                                ${moveDaysList
                .map((d) => {
                    const active = d.id === activeDayId;
                    return `
                                            <button type="button" data-day-id="${d.id}"
                                                class="day-tab-btn px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition ${active ? 'bg-amber-600 border-amber-500 text-white shadow' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'}">
                                                ${escapeHtml(d.label)}
                                            </button>
                                        `;
                })
                .join('')}
                           </div>`
            : ''
        }
            </div>

            <!-- Drills List / Focus Player -->
            <section id="workout-player-area">
                ${dayDrills.length === 0
            ? `<div class="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center text-sm text-slate-400">
                                No drills assigned for this day yet. A coach can assign drills in Coach Mode.
                           </div>`
            : state.session.playerMode === 'focus'
                ? renderFocusPlayerHtml(dayDrills, dayProgress, state.session.focusIndex)
                : renderChecklistHtml(dayDrills, dayProgress, activeDayId)
        }
            </section>

            <!-- Daily Readiness Check-In -->
            <section class="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 space-y-4">
                <div class="flex items-center justify-between gap-2">
                    <div>
                        <h2 class="text-sm font-bold text-white flex items-center gap-2">
                            <i class="fa-solid fa-heart-pulse text-rose-400"></i> Daily Readiness Check-In
                        </h2>
                        <p class="text-xs text-slate-400">Log soreness, energy, and effort (+20 XP once per day)</p>
                    </div>
                    ${checkin ? '<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">Logged Today</span>' : ''}
                </div>

                <form id="checkin-form" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label class="block bg-slate-950/60 border border-slate-800 rounded-2xl p-3">
                        <span class="text-xs font-semibold text-slate-300 flex justify-between">
                            <span>Soreness (1-5)</span>
                            <span id="val-soreness" class="text-brand-400 font-bold">${checkin?.Soreness || 1}</span>
                        </span>
                        <input id="input-soreness" type="range" min="1" max="5" value="${checkin?.Soreness || 1}"
                            class="w-full mt-2 accent-brand-500">
                        <div class="flex justify-between text-[10px] text-slate-500 mt-0.5"><span>Fresh (1)</span><span>Sore (5)</span></div>
                    </label>

                    <label class="block bg-slate-950/60 border border-slate-800 rounded-2xl p-3">
                        <span class="text-xs font-semibold text-slate-300 flex justify-between">
                            <span>Energy Level (1-5)</span>
                            <span id="val-energy" class="text-sky-400 font-bold">${checkin?.energy || 4}</span>
                        </span>
                        <input id="input-energy" type="range" min="1" max="5" value="${checkin?.energy || 4}"
                            class="w-full mt-2 accent-sky-500">
                        <div class="flex justify-between text-[10px] text-slate-500 mt-0.5"><span>Low (1)</span><span>High (5)</span></div>
                    </label>

                    <label class="block bg-slate-950/60 border border-slate-800 rounded-2xl p-3">
                        <span class="text-xs font-semibold text-slate-300 flex justify-between">
                            <span>Session RPE (1-10)</span>
                            <span id="val-rpe" class="text-amber-400 font-bold">${checkin?.rpe || 6}</span>
                        </span>
                        <input id="input-rpe" type="range" min="1" max="10" value="${checkin?.rpe || 6}"
                            class="w-full mt-2 accent-amber-500">
                        <div class="flex justify-between text-[10px] text-slate-500 mt-0.5"><span>Easy (1)</span><span>Max (10)</span></div>
                    </label>

                    <div class="sm:col-span-3 flex flex-col sm:flex-row gap-2">
                        <input id="input-checkin-note" type="text" value="${escapeHtml(checkin?.note || '')}"
                            placeholder="Optional note (e.g., knee felt tight on bounds, great wall ball session)..."
                            class="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500">
                        <button type="submit"
                            class="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition shadow-lg shadow-brand-600/20 whitespace-nowrap">
                            ${checkin ? 'Update Check-In' : 'Save Check-In (+20 XP)'}
                        </button>
                    </div>
                </form>
            </section>

            <!-- Earned Badges Strip -->
            ${renderBadgesStripHtml(athlete)}
        </div>
    `;

    // Wire events
    document.getElementById('go-warmup-btn')?.addEventListener('click', () => {
        setState((prev) => ({ ...prev, session: { ...prev.session, activeTab: 'warmup' } }));
    });

    container.querySelectorAll('.day-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const nextDay = btn.dataset.dayId;
            setState((prev) => ({
                ...prev,
                session: { ...prev.session, selectedDayId: nextDay, focusIndex: 0 },
            }));
        });
    });

    document.getElementById('move-addon-checkbox')?.addEventListener('change', (e) => {
        const checked = Boolean(e.target.checked);
        setState((prev) => {
            const curAth = prev.athletes.find((a) => a.id === athlete.id);
            const prevCount = Number(curAth?.athleticDays) || 0;
            const preferred = curAth?.preferredAthleticDays === 3 ? 3 : prevCount === 3 ? 3 : 2;
            const nextAthleticDays = checked ? preferred : 0;
            const resettingDay = !checked && String(prev.session.selectedDayId || '').startsWith('am_');
            return {
                ...prev,
                athletes: prev.athletes.map((a) =>
                    a.id === athlete.id
                        ? { ...a, athleticDays: nextAthleticDays, preferredAthleticDays: preferred }
                        : a
                ),
                session: resettingDay
                    ? { ...prev.session, selectedDayId: DAYS[0].id, focusIndex: 0 }
                    : prev.session,
            };
        });
    });

    container.querySelectorAll('.move-days-opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const days = Number(btn.dataset.moveDays) === 3 ? 3 : 2;
            setState((prev) => {
                const needClampDay = days === 2 && prev.session.selectedDayId === 'am_day3';
                return {
                    ...prev,
                    athletes: prev.athletes.map((a) =>
                        a.id === athlete.id
                            ? { ...a, athleticDays: days, preferredAthleticDays: days }
                            : a
                    ),
                    session: needClampDay
                        ? { ...prev.session, selectedDayId: 'am_day2', focusIndex: 0 }
                        : prev.session,
                };
            });
        });
    });

    container.querySelectorAll('.player-mode-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.playerMode;
            setState((prev) => ({
                ...prev,
                session: { ...prev.session, playerMode: mode },
            }));
        });
    });

    container.querySelectorAll('.block-collapse-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const key = btn.dataset.blockKey;
            if (!key) return;
            if (collapsedWorkoutBlocks.has(key)) collapsedWorkoutBlocks.delete(key);
            else collapsedWorkoutBlocks.add(key);
            renderWorkoutView(container, { openTimerModal, showToast });
        });
    });

    container.querySelectorAll('.block-toggle-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const blockTitle = btn.dataset.blockTitle;
            const groups = groupDrillsByBlock(dayDrills);
            const match = groups.find(([title]) => title === blockTitle);
            if (!match) return;
            const res = toggleBlockCompletion(athlete.id, match[1], activeDayId, dayDrills, dateKey);
            if (res.completed) {
                handleDrillToggleResult(res, showToast);
            } else if (res.changedCount > 0) {
                showToast(`Deselected ${blockTitle}`);
            }
        });
    });

    container.querySelectorAll('.drill-toggle-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const drillId = btn.dataset.drillId;
            const res = toggleDrillCompletion(athlete.id, drillId, activeDayId, dayDrills, dateKey);
            handleDrillToggleResult(res, showToast);
        });
    });

    container.querySelectorAll('.drill-timer-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const secs = Number(btn.dataset.seconds) || 45;
            const label = btn.dataset.label || 'Rest Timer';
            setTimerDuration(secs, label, true);
            openTimerModal();
        });
    });

    document.getElementById('focus-prev-btn')?.addEventListener('click', () => {
        setState((prev) => ({
            ...prev,
            session: { ...prev.session, focusIndex: Math.max(0, prev.session.focusIndex - 1) },
        }));
    });

    document.getElementById('focus-next-btn')?.addEventListener('click', () => {
        setState((prev) => ({
            ...prev,
            session: { ...prev.session, focusIndex: Math.min(dayDrills.length - 1, prev.session.focusIndex + 1) },
        }));
    });

    // Check-in range live labels
    const bindRange = (inputId, labelId) => {
        const inp = document.getElementById(inputId);
        const lbl = document.getElementById(labelId);
        inp?.addEventListener('input', () => {
            if (lbl) lbl.textContent = inp.value;
        });
    };
    bindRange('input-soreness', 'val-soreness');
    bindRange('input-energy', 'val-energy');
    bindRange('input-rpe', 'val-rpe');

    document.getElementById('checkin-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = submitDailyCheckin(
            athlete.id,
            {
                kneeSoreness: document.getElementById('input-soreness')?.value,
                energy: document.getElementById('input-energy')?.value,
                rpe: document.getElementById('input-rpe')?.value,
                note: document.getElementById('input-checkin-note')?.value,
            },
            dateKey
        );
        showToast(res.xpAwarded > 0 ? `Check-in saved! +${res.xpAwarded} XP` : 'Check-in updated');
        res.newlyUnlocked?.forEach((b) => showToast(`Badge Unlocked: ${b.name}!`));
    });
}

function renderChecklistHtml(dayDrills, dayProgress, activeDayId = '') {
    const groups = groupDrillsByBlock(dayDrills);
    return `
        <div class="space-y-3">
            ${groups
            .map(([blockTitle, items]) => {
                const theme = items.find((i) => i.theme)?.theme || '';
                const doneCount = items.filter((i) => Boolean(dayProgress[i.id])).length;
                const allDone = items.length > 0 && doneCount === items.length;
                const blockKey = `${activeDayId}::${blockTitle}`;
                const isCollapsed = collapsedWorkoutBlocks.has(blockKey);
                return `
                    <div class="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-2.5">
                        <div class="flex items-center justify-between gap-2">
                            <div class="flex items-center gap-2 flex-1 min-w-0">
                                <button type="button" data-block-key="${escapeHtml(blockKey)}"
                                    class="block-collapse-btn w-6 h-6 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white flex items-center justify-center shrink-0 transition"
                                    title="${isCollapsed ? 'Expand section' : 'Collapse section'}">
                                    <i class="fa-solid ${isCollapsed ? 'fa-chevron-right' : 'fa-chevron-down'} text-[10px]"></i>
                                </button>
                                <button type="button" data-block-title="${escapeHtml(blockTitle)}"
                                    class="block-toggle-btn flex items-center gap-2.5 text-left flex-1 min-w-0 group"
                                    title="${allDone ? 'Deselect all drills in block' : 'Select all drills in block'}">
                                    <span class="w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${allDone ? 'bg-brand-500 border-brand-400 text-slate-950' : doneCount > 0 ? 'bg-brand-500/20 border-brand-400 text-brand-300' : 'border-slate-600 text-transparent group-hover:border-slate-400'}">
                                        <i class="fa-solid ${allDone ? 'fa-check' : 'fa-minus'} text-[10px]"></i>
                                    </span>
                                    <div class="flex items-center gap-2 flex-wrap min-w-0">
                                        <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300 group-hover:text-white transition">${escapeHtml(blockTitle)}</h3>
                                        ${theme ? `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-500/15 text-brand-300 border border-brand-500/30">${escapeHtml(theme)}</span>` : ''}
                                    </div>
                                </button>
                            </div>
                            <div class="flex items-center gap-2 shrink-0">
                                <button type="button" data-block-title="${escapeHtml(blockTitle)}"
                                    class="block-toggle-btn text-[11px] font-semibold px-2 py-0.5 rounded-lg border transition ${allDone ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'}">
                                    ${allDone ? 'Deselect' : 'Select All'}
                                </button>
                                <span class="text-[11px] font-semibold text-slate-500">
                                    ${doneCount}/${items.length}
                                </span>
                            </div>
                        </div>
                        ${
                            isCollapsed
                                ? ''
                                : `<div class="space-y-2">
                                    ${items.map((drill) => renderDrillRowHtml(drill, Boolean(dayProgress[drill.id]))).join('')}
                                   </div>`
                        }
                    </div>
                `;
            })
            .join('')}
        </div>
    `;
}

function renderDrillRowHtml(drill, done) {
    const meta = [
        drill.sets ? `${drill.sets} sets` : '',
        drill.reps ? `${drill.reps} reps` : '',
        drill.duration || '',
    ]
        .filter(Boolean)
        .join(' • ');
    const restSec = Number(drill.restSec) || 45;

    return `
        <div class="flex items-center justify-between gap-3 p-3 rounded-2xl border transition ${done ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-slate-950/60 border-slate-800/80'}">
            <button type="button" data-drill-id="${escapeHtml(drill.id)}"
                class="drill-toggle-btn flex items-center gap-3 text-left flex-1 min-w-0">
                <span class="w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition ${done ? 'bg-brand-500 border-brand-400 text-slate-950' : 'border-slate-600 text-transparent'}">
                    <i class="fa-solid fa-check text-xs"></i>
                </span>
                <div class="min-w-0">
                    <div class="text-sm font-semibold ${done ? 'line-through text-slate-400' : 'text-white'} truncate">${escapeHtml(drill.text)}</div>
                    <div class="text-xs text-slate-400 flex flex-wrap items-center gap-2">
                        ${meta ? `<span>${escapeHtml(meta)}</span>` : ''}
                        ${drill.note ? `<span class="text-brand-300/90">• ${escapeHtml(drill.note)}</span>` : ''}
                    </div>
                </div>
            </button>
            <button type="button" data-seconds="${restSec}" data-label="${escapeHtml(drill.text)}"
                class="drill-timer-btn px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-mono border border-slate-700 shrink-0 transition"
                title="Start ${restSec}s rest timer">
                <i class="fa-solid fa-stopwatch text-brand-400 mr-1"></i>${restSec}s
            </button>
        </div>
    `;
}

function renderFocusPlayerHtml(dayDrills, dayProgress, rawIndex) {
    const idx = Math.min(Math.max(0, rawIndex || 0), dayDrills.length - 1);
    const drill = dayDrills[idx];
    const done = Boolean(dayProgress[drill.id]);
    const restSec = Number(drill.restSec) || 45;

    return `
        <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl">
            <div class="flex items-center justify-between text-xs text-slate-400">
                <span class="font-bold uppercase tracking-wider text-brand-400">${escapeHtml(drill.block || drill.category)}</span>
                <span class="font-mono">Drill ${idx + 1} of ${dayDrills.length}</span>
            </div>

            <div class="space-y-2 py-2">
                <h3 class="text-2xl font-extrabold text-white">${escapeHtml(drill.text)}</h3>
                <div class="flex flex-wrap gap-2">
                    ${drill.sets ? `<span class="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-semibold text-slate-200">Sets: ${escapeHtml(drill.sets)}</span>` : ''}
                    ${drill.reps ? `<span class="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-semibold text-slate-200">Reps: ${escapeHtml(drill.reps)}</span>` : ''}
                    ${drill.duration ? `<span class="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-semibold text-slate-200">Duration: ${escapeHtml(drill.duration)}</span>` : ''}
                </div>
                ${drill.note ? `<p class="text-sm text-brand-300 pt-1"><i class="fa-solid fa-comment-dots mr-1.5"></i>${escapeHtml(drill.note)}</p>` : ''}
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button type="button" data-drill-id="${escapeHtml(drill.id)}"
                    class="drill-toggle-btn py-3.5 px-4 rounded-2xl font-bold text-sm transition flex items-center justify-center gap-2 ${done ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300' : 'bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-600/25'}">
                    <i class="fa-solid ${done ? 'fa-check-circle' : 'fa-bolt'}"></i>
                    ${done ? 'Completed (Tap to Undo)' : 'Mark Complete (+15 XP)'}
                </button>
                <button type="button" data-seconds="${restSec}" data-label="${escapeHtml(drill.text)} Rest"
                    class="drill-timer-btn py-3.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm transition flex items-center justify-center gap-2">
                    <i class="fa-solid fa-stopwatch text-brand-400"></i>
                    Start ${restSec}s Rest Timer
                </button>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-slate-800">
                <button id="focus-prev-btn" type="button" ${idx === 0 ? 'disabled' : ''}
                    class="px-4 py-2 rounded-xl bg-slate-800 disabled:opacity-40 text-xs font-semibold text-slate-200">
                    <i class="fa-solid fa-arrow-left mr-1"></i> Previous
                </button>
                <button id="focus-next-btn" type="button" ${idx === dayDrills.length - 1 ? 'disabled' : ''}
                    class="px-4 py-2 rounded-xl bg-slate-800 disabled:opacity-40 text-xs font-semibold text-slate-200">
                    Next <i class="fa-solid fa-arrow-right ml-1"></i>
                </button>
            </div>
        </div>
    `;
}

function renderBadgesStripHtml(athlete) {
    const earned = new Set(athlete.badges || []);
    return `
        <section class="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 space-y-3">
            <h2 class="text-sm font-bold text-white flex items-center gap-2">
                <i class="fa-solid fa-medal text-amber-400"></i> Badges (${earned.size}/${BADGE_REGISTRY.length})
            </h2>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                ${BADGE_REGISTRY.map((b) => {
        const unlocked = earned.has(b.id);
        return `
                        <div class="p-3 rounded-2xl border flex items-center gap-2.5 ${unlocked ? b.color : 'bg-slate-950/50 border-slate-800/70 opacity-45'}">
                            <i class="fa-solid ${b.icon} text-base"></i>
                            <div class="min-w-0">
                                <div class="text-xs font-bold truncate">${escapeHtml(b.name)}</div>
                                <div class="text-[10px] text-slate-400 truncate">${escapeHtml(b.description)}</div>
                            </div>
                        </div>
                    `;
    }).join('')}
            </div>
        </section>
    `;
}

export function renderWarmupView(container, { openTimerModal, showToast }) {
    const state = getState();
    const athlete = getActiveAthlete(state);
    const dateKey = getDateKey();
    const warmupDone = athlete ? Boolean(state.warmupLogs?.[athlete.id]?.[dateKey]) : false;

    const warmupDrills = state.drills.filter((d) =>
        /warmup|cooldown/i.test(String(d.category || ''))
    );
    const preItems = warmupDrills.filter(
        (d) =>
            String(d.category || '').toLowerCase() === 'warmup' ||
            (!String(d.category || '').toLowerCase().includes('cooldown') &&
                !String(d.theme || d.block || '').toLowerCase().includes('post'))
    );
    const postItems = warmupDrills.filter(
        (d) =>
            String(d.category || '').toLowerCase() === 'cooldown' ||
            String(d.theme || d.block || '').toLowerCase().includes('post') ||
            String(d.theme || d.block || '').toLowerCase().includes('cool')
    );

    const renderList = (items) =>
        items.length === 0
            ? '<p class="text-xs text-slate-500">No items in Warmup & Cooldown sheet tab yet.</p>'
            : items
                .map(
                    (item) => `
                <div class="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
                    <div>
                        <div class="text-sm font-semibold text-white">${escapeHtml(item.text)}</div>
                        <div class="text-xs text-slate-400">
                            ${[item.sets ? `${item.sets} sets` : '', item.reps ? `${item.reps} reps` : '', item.duration, item.note].filter(Boolean).join(' • ')}
                        </div>
                    </div>
                </div>
            `
                )
                .join('');

    const moveCount = Number(athlete?.athleticDays) || 0;
    const moveEnabled = moveCount > 0;
    const activeMoveOption = moveCount === 3 ? 3 : athlete?.preferredAthleticDays === 3 ? 3 : 2;
    const moveDaysList = moveEnabled ? MOVE_DAYS.slice(0, moveCount === 3 ? 3 : moveCount === 4 ? 4 : 2) : [];

    container.innerHTML = `
        <div class="space-y-4 animate-pop-in">
            <section class="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 class="text-xl font-extrabold text-white flex items-center gap-2">
                        <i class="fa-solid fa-shield-heart text-amber-400"></i> Warm-Up &amp; Cool-Down
                    </h1>
                    <p class="text-xs text-slate-400">Synced from Lax_DrillsV2 "Warmup &amp; Cooldown" tab</p>
                </div>
                ${athlete
            ? `<button id="complete-warmup-btn" type="button"
                                class="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${warmupDone ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40' : 'bg-brand-600 hover:bg-brand-500 text-white shadow'}">
                                <i class="fa-solid ${warmupDone ? 'fa-check-circle' : 'fa-circle-check'}"></i>
                                ${warmupDone ? 'Completed Today (+10 XP) • Tap to Deselect' : 'Mark Warm-Up Complete (+10 XP)'}
                           </button>`
            : ''
        }
            </section>

            <section class="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
                <div class="flex items-center justify-between">
                    <h2 class="text-sm font-bold text-white">Pre-Workout Warm-Up</h2>
                    <button type="button" data-seconds="480" data-label="Pre-Workout Warm-Up"
                        class="warmup-timer-btn px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-brand-300 border border-slate-700">
                        <i class="fa-solid fa-stopwatch mr-1"></i>8m Timer
                    </button>
                </div>
                <div class="space-y-2">${renderList(preItems)}</div>
            </section>

            <section class="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
                <div class="flex items-center justify-between">
                    <h2 class="text-sm font-bold text-white">Post-Workout Cool-Down</h2>
                    <button type="button" data-seconds="360" data-label="Post-Workout Cool-Down"
                        class="warmup-timer-btn px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-300 border border-slate-700">
                        <i class="fa-solid fa-stopwatch mr-1"></i>6m Timer
                    </button>
                </div>
                <div class="space-y-2">${renderList(postItems)}</div>
            </section>
        </div>
    `;

    container.querySelectorAll('.warmup-timer-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            setTimerDuration(Number(btn.dataset.seconds), btn.dataset.label, true);
            openTimerModal();
        });
    });

    document.getElementById('complete-warmup-btn')?.addEventListener('click', () => {
        if (!athlete) return;
        const res = completeDailyWarmup(athlete.id, dateKey);
        if (res.completed) showToast(`Warm-up complete! +${res.xpAwarded} XP`);
        else showToast('Warm-up deselected');
    });
}
