// Coach Mode Dashboard: Readiness Alerts, Roster & Schedule Builder, Week Archiving & Sync Settings

import {
    COLOR_TOKENS,
    DAYS,
    DRILLS_SHEET_URL,
    HISTORY_SHEET_URL,
    MOVE_DAYS,
    POSITIONS,
} from '../config.js';
import { countTotalCompletedDrills, getLevelInfo } from '../gamification.js';
import {
    enqueueMutation,
    escapeHtml,
    getDateKey,
    getDayDrillsForAthlete,
    getState,
    resetAllLocalState,
    sectionsFromDrillIds,
    setState,
} from '../state.js';
import {
    createDefaultWarmupCooldownSections,
    isCooldownSection,
    isLockedSection,
    isWarmupSection,
} from '../templates.js';
import { syncAll, syncDrillsFromSheet } from '../sync.js';

let coachSubTab = 'readiness'; // 'readiness' | 'schedule' | 'roster' | 'archive'
let scheduleTarget = 'default'; // 'default' | 'pos:Attack' | 'ath:ath_mo'
let scheduleDayId = 'monday';
let scheduleCategoryFilter = 'All';
let activeSectionPickerId = null;
const collapsedPlanSections = new Set();

export function renderCoachView(container, { openModal, closeModal, showToast }) {
    const state = getState();
    const dateKey = getDateKey();

    container.innerHTML = `
        <div class="space-y-4 animate-pop-in">
            <!-- Coach Header & Sub-Tabs -->
            <section class="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 class="text-xl font-extrabold text-white flex items-center gap-2">
                            <i class="fa-solid fa-clipboard-user text-brand-400"></i> Coach Dashboard
                        </h1>
                        <p class="text-xs text-slate-400">
                            Drills: <span class="text-slate-200 font-semibold">${state.drills.length}</span> (${escapeHtml(state.drillsMeta.source)})
                            • Pending Sync: <span class="text-amber-300 font-semibold">${state.pendingMutations.length}</span>
                        </p>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        <button id="coach-sync-drills-btn" type="button"
                            class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white transition flex items-center gap-1.5">
                            <i class="fa-solid fa-rotate text-brand-400"></i> Sync Sheets
                        </button>
                        <button id="coach-exit-btn" type="button"
                            class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-300 transition">
                            Exit Coach Mode
                        </button>
                    </div>
                </div>

                <div class="flex flex-wrap gap-1.5">
                    ${[
                        { id: 'readiness', label: 'Team Readiness', icon: 'fa-heart-pulse' },
                        { id: 'schedule', label: 'Schedule Builder', icon: 'fa-calendar-days' },
                        { id: 'roster', label: 'Roster & PINs', icon: 'fa-users' },
                        { id: 'archive', label: 'Archive & Sync', icon: 'fa-box-archive' },
                    ]
                        .map(
                            (t) => `
                        <button type="button" data-coach-tab="${t.id}"
                            class="coach-subtab-btn px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${coachSubTab === t.id ? 'bg-brand-600 border-brand-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'}">
                            <i class="fa-solid ${t.icon}"></i> ${t.label}
                        </button>
                    `
                        )
                        .join('')}
                </div>
            </section>

            <div id="coach-tab-body"></div>
        </div>
    `;

    document.getElementById('coach-exit-btn')?.addEventListener('click', () => {
        setState((prev) => ({
            ...prev,
            session: { ...prev.session, mode: 'auth', unlockedCoach: false },
        }));
    });

    document.getElementById('coach-sync-drills-btn')?.addEventListener('click', async () => {
        showToast('Syncing with Google Sheets...');
        try {
            const res = await syncAll();
            showToast(`Drills: ${res.drillsResult.count} (${res.drillsResult.source}) • History: ${res.historyStatus}`);
        } catch (err) {
            showToast(`Sync issue: ${err.message}`, true);
        }
    });

    container.querySelectorAll('.coach-subtab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            coachSubTab = btn.dataset.coachTab;
            renderCoachView(container, { openModal, closeModal, showToast });
        });
    });

    const body = document.getElementById('coach-tab-body');
    if (!body) return;

    if (coachSubTab === 'readiness') {
        renderReadinessTab(body, state, dateKey);
    } else if (coachSubTab === 'schedule') {
        renderScheduleBuilderTab(body, state, showToast);
    } else if (coachSubTab === 'roster') {
        renderRosterTab(body, state, openModal, closeModal, showToast);
    } else {
        renderArchiveAndSyncTab(body, state, showToast);
    }
}

function renderReadinessTab(body, state, dateKey) {
    const alerts = [];
    let checkedInCount = 0;

    state.athletes.forEach((a) => {
        const c = state.checkins?.[a.id]?.[dateKey];
        if (c) {
            checkedInCount += 1;
            if (Number(c.kneeSoreness) >= 4 || Number(c.rpe) >= 9) {
                alerts.push({ athlete: a, checkin: c });
            }
        }
    });

    body.innerHTML = `
        <div class="space-y-4">
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                    <div class="text-xs text-slate-400">Athletes</div>
                    <div class="text-2xl font-extrabold text-white mt-1">${state.athletes.length}</div>
                </div>
                <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                    <div class="text-xs text-slate-400">Checked In Today</div>
                    <div class="text-2xl font-extrabold text-brand-400 mt-1">${checkedInCount}/${state.athletes.length}</div>
                </div>
                <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                    <div class="text-xs text-slate-400">Soreness / RPE Alerts</div>
                    <div class="text-2xl font-extrabold ${alerts.length > 0 ? 'text-rose-400' : 'text-emerald-400'} mt-1">${alerts.length}</div>
                </div>
                <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                    <div class="text-xs text-slate-400">Drills Loaded</div>
                    <div class="text-2xl font-extrabold text-sky-400 mt-1">${state.drills.length}</div>
                </div>
            </div>

            ${
                alerts.length > 0
                    ? `<div class="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 space-y-2">
                        <div class="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                            <i class="fa-solid fa-triangle-exclamation"></i> Readiness Alerts Today
                        </div>
                        ${alerts
                            .map(
                                ({ athlete, checkin }) => `
                            <div class="text-xs text-rose-200 flex flex-wrap justify-between gap-2">
                                <span><strong>${escapeHtml(athlete.name)}</strong> (${escapeHtml(athlete.position)}) — Soreness: ${checkin.kneeSoreness}/5, RPE: ${checkin.rpe}/10</span>
                                ${checkin.note ? `<span class="italic text-rose-300">"${escapeHtml(checkin.note)}"</span>` : ''}
                            </div>
                        `
                            )
                            .join('')}
                       </div>`
                    : ''
            }

            <div class="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-2.5">
                <h2 class="text-sm font-bold text-white">Roster Today (${dateKey})</h2>
                <div class="space-y-2">
                    ${state.athletes
                        .map((a) => {
                            const tok = COLOR_TOKENS[a.color] || COLOR_TOKENS.emerald;
                            const lvl = getLevelInfo(a.xp);
                            const todayDone = Object.keys(state.progress?.[a.id]?.[dateKey] || {}).length;
                            const totalDrills = countTotalCompletedDrills(a.id, state);
                            const c = state.checkins?.[a.id]?.[dateKey];
                            const assigned = getDayDrillsForAthlete(a, state.session.selectedDayId, state).length;

                            return `
                                <div class="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                                    <div class="flex items-center gap-3">
                                        <span class="w-3 h-3 rounded-full ${tok.dot}"></span>
                                        <div>
                                            <div class="text-sm font-bold text-white">${escapeHtml(a.name)} <span class="text-xs font-normal text-slate-400">(${escapeHtml(a.position)})</span></div>
                                            <div class="text-xs text-slate-400">Lv.${lvl.level} • ${a.xp || 0} XP • ${a.streak || 0}d streak • ${totalDrills} all-time</div>
                                        </div>
                                    </div>
                                    <div class="flex items-center gap-3 text-xs">
                                        <span class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 font-semibold">Today: ${todayDone}/${assigned}</span>
                                        ${
                                            c
                                                ? `<span class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300">Sore: ${c.kneeSoreness}/5 • Energy: ${c.energy}/5 • RPE: ${c.rpe}</span>`
                                                : `<span class="text-slate-500">No check-in</span>`
                                        }
                                    </div>
                                </div>
                            `;
                        })
                        .join('')}
                </div>
            </div>
        </div>
    `;
}

function getAssignedIdsForTarget(state, target, dayId) {
    if (target === 'default') return state.planAssignments?.default?.[dayId] || [];
    if (target.startsWith('pos:')) {
        const pos = target.slice(4);
        return state.planAssignments?.byPosition?.[pos]?.[dayId] || [];
    }
    if (target.startsWith('ath:')) {
        const athId = target.slice(4);
        return state.planAssignments?.byAthlete?.[athId]?.[dayId] || [];
    }
    return [];
}

function getSectionsForTarget(state, target, dayId) {
    let existingSections = null;
    if (target === 'default') existingSections = state.planSections?.default?.[dayId];
    else if (target.startsWith('pos:')) existingSections = state.planSections?.byPosition?.[target.slice(4)]?.[dayId];
    else if (target.startsWith('ath:')) existingSections = state.planSections?.byAthlete?.[target.slice(4)]?.[dayId];

    if (Array.isArray(existingSections) && existingSections.length > 0) {
        return existingSections;
    }

    const existingIds = getAssignedIdsForTarget(state, target, dayId);
    if (existingIds.length > 0) {
        return sectionsFromDrillIds(existingIds, state.drills, { includeDefaultWarmupCooldown: true });
    }

    const { warmup, cooldown } = createDefaultWarmupCooldownSections(state.drills);
    return [warmup, cooldown];
}

function saveSectionsForTarget(target, dayId, nextSections, showToast) {
    const nextIds = nextSections.flatMap((s) => s.drillIds || []);
    setState((prev) => {
        const nextPlans = structuredClone(prev.planAssignments);
        const nextPlanSections = structuredClone(prev.planSections || { default: {}, byPosition: {}, byAthlete: {} });

        if (target === 'default') {
            nextPlans.default[dayId] = nextIds;
            nextPlanSections.default[dayId] = nextSections;
        } else if (target.startsWith('pos:')) {
            const pos = target.slice(4);
            nextPlans.byPosition[pos] = nextPlans.byPosition[pos] || {};
            nextPlans.byPosition[pos][dayId] = nextIds;
            nextPlanSections.byPosition[pos] = nextPlanSections.byPosition[pos] || {};
            nextPlanSections.byPosition[pos][dayId] = nextSections;
        } else if (target.startsWith('ath:')) {
            const athId = target.slice(4);
            nextPlans.byAthlete[athId] = nextPlans.byAthlete[athId] || {};
            nextPlans.byAthlete[athId][dayId] = nextIds;
            nextPlanSections.byAthlete[athId] = nextPlanSections.byAthlete[athId] || {};
            nextPlanSections.byAthlete[athId][dayId] = nextSections;
        }
        return { ...prev, planAssignments: nextPlans, planSections: nextPlanSections };
    });

    enqueueMutation('savePlanAssignment', {
        target,
        dayId,
        drillIds: nextIds,
    });
    if (showToast) showToast('Schedule updated');
}

function getSectionPresets(drills) {
    const seen = new Map();
    drills.forEach((d) => {
        if (/^(warmup|cooldown|warmup & cooldown)$/i.test(String(d.category || '').trim())) return;
        const title = d.block || d.category || '';
        const theme = d.theme || '';
        const category = d.category || '';
        if (!title) return;
        const key = `${title}::${theme}`;
        if (!seen.has(key)) {
            seen.set(key, { key, title, theme, category });
        }
    });
    return Array.from(seen.values());
}

function renderScheduleBuilderTab(body, state, showToast) {
    const categories = ['All', ...new Set(state.drills.map((d) => d.category).filter(Boolean))];
    const allDays = [...DAYS, ...MOVE_DAYS];
    const sections = getSectionsForTarget(state, scheduleTarget, scheduleDayId);
    const byId = new Map(state.drills.map((d) => [d.id, d]));
    const totalDrills = sections.reduce((sum, s) => sum + (s.drillIds?.length || 0), 0);
    const presets = getSectionPresets(state.drills);
    const defaultPreset = presets.find((p) => !/warm-?up|cool-?down/i.test(p.title)) || presets[0];

    body.innerHTML = `
        <div class="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 class="text-sm font-bold text-white">Section-Based Plan Builder</h2>
                    <p class="text-xs text-slate-400">Warmup &amp; Cooldown are included by default. Add sections with their theme, then add drills to each section.</p>
                </div>
                <span class="text-xs font-bold text-brand-400">${sections.length} sections • ${totalDrills} drills</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select id="sched-target-select" class="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white">
                    <option value="default" ${scheduleTarget === 'default' ? 'selected' : ''}>Default Team Plan</option>
                    ${POSITIONS.map((p) => `<option value="pos:${p}" ${scheduleTarget === `pos:${p}` ? 'selected' : ''}>Position: ${p}</option>`).join('')}
                    ${state.athletes.map((a) => `<option value="ath:${a.id}" ${scheduleTarget === `ath:${a.id}` ? 'selected' : ''}>Athlete: ${escapeHtml(a.name)}</option>`).join('')}
                </select>

                <select id="sched-day-select" class="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white">
                    ${allDays.map((d) => `<option value="${d.id}" ${scheduleDayId === d.id ? 'selected' : ''}>${escapeHtml(d.label)}</option>`).join('')}
                </select>
            </div>

            <!-- Add Section Form -->
            <form id="sched-add-section-form" class="bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
                <div class="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <i class="fa-solid fa-layer-group text-brand-400"></i> Add Section
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select id="sched-section-preset" class="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white">
                        ${presets
                            .map(
                                (p) => `<option value="${escapeHtml(p.key)}" ${defaultPreset?.key === p.key ? 'selected' : ''}>${escapeHtml(p.title)}${p.theme ? ` (${escapeHtml(p.theme)})` : ''}</option>`
                            )
                            .join('')}
                        <option value="__custom__">Custom Section...</option>
                    </select>
                    <input id="sched-section-title" type="text" required value="${escapeHtml(defaultPreset?.title || '')}" placeholder="Section Name (e.g. Shooting)"
                        class="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white">
                    <input id="sched-section-theme" type="text" value="${escapeHtml(defaultPreset?.theme || '')}" placeholder="Theme (e.g. Becoming a Badass Shooter)"
                        class="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white">
                </div>
                <div class="flex justify-end">
                    <button type="submit" class="px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition">
                        <i class="fa-solid fa-plus mr-1"></i>Add Section
                    </button>
                </div>
            </form>

            <!-- Plan Sections -->
            <div class="space-y-3">
                ${sections
                    .map((sec, idx) => {
                        const locked = isLockedSection(sec);
                        const isCollapsed = collapsedPlanSections.has(sec.id);
                        const secDrills = (sec.drillIds || []).map((id) => byId.get(id)).filter(Boolean);
                        const secDrillSet = new Set(sec.drillIds || []);
                        const isPickerOpen = !locked && !isCollapsed && activeSectionPickerId === sec.id;
                        const canMoveUp = !locked && idx > 0 && !isLockedSection(sections[idx - 1]);
                        const canMoveDown = !locked && idx < sections.length - 1 && !isLockedSection(sections[idx + 1]);
                        const pickerDrills = isPickerOpen
                            ? state.drills.filter((d) => {
                                  if (scheduleCategoryFilter === 'All') return true;
                                  return d.category === scheduleCategoryFilter;
                              })
                            : [];

                        return `
                            <div class="bg-slate-950/60 border ${locked ? 'border-slate-800/80' : 'border-slate-800'} rounded-2xl p-3.5 space-y-2.5">
                                <div class="flex flex-wrap items-center justify-between gap-2">
                                    <div class="flex items-center gap-2 flex-wrap min-w-0">
                                        <button type="button" data-sec-collapse="${escapeHtml(sec.id)}"
                                            class="sec-collapse-btn w-6 h-6 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white flex items-center justify-center shrink-0 transition"
                                            title="${isCollapsed ? 'Expand section' : 'Collapse section'}">
                                            <i class="fa-solid ${isCollapsed ? 'fa-chevron-right' : 'fa-chevron-down'} text-[10px]"></i>
                                        </button>
                                        <span class="text-xs font-bold text-white">${escapeHtml(sec.title)}</span>
                                        ${sec.theme ? `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-500/15 text-brand-300 border border-brand-500/30">Theme: ${escapeHtml(sec.theme)}</span>` : ''}
                                        <span class="text-[11px] text-slate-500">${secDrills.length} drills</span>
                                    </div>
                                    <div class="flex items-center gap-1.5">
                                        ${
                                            locked
                                                ? `<span class="px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-400 text-[11px] font-semibold"><i class="fa-solid fa-lock mr-1"></i>Locked</span>`
                                                : `
                                                    <button type="button" data-sec-picker="${escapeHtml(sec.id)}"
                                                        class="sec-picker-toggle px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${isPickerOpen ? 'bg-brand-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-brand-300'}">
                                                        <i class="fa-solid ${isPickerOpen ? 'fa-check' : 'fa-plus'} mr-1"></i>${isPickerOpen ? 'Done' : 'Add Drills'}
                                                    </button>
                                                    ${canMoveUp ? `<button type="button" data-sec-move="${escapeHtml(sec.id)}" data-dir="-1" class="sec-move-btn px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px]" title="Move Up"><i class="fa-solid fa-arrow-up"></i></button>` : ''}
                                                    ${canMoveDown ? `<button type="button" data-sec-move="${escapeHtml(sec.id)}" data-dir="1" class="sec-move-btn px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px]" title="Move Down"><i class="fa-solid fa-arrow-down"></i></button>` : ''}
                                                    <button type="button" data-sec-remove="${escapeHtml(sec.id)}" class="sec-remove-btn px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-[11px]" title="Remove Section"><i class="fa-solid fa-trash"></i></button>
                                                  `
                                        }
                                    </div>
                                </div>

                                ${
                                    isCollapsed
                                        ? ''
                                        : secDrills.length === 0
                                          ? `<div class="text-[11px] text-slate-500 italic py-1">${locked ? 'No Warm-Up / Cool-Down drills synced yet.' : 'No drills in this section yet. Click "Add Drills" to populate it.'}</div>`
                                          : `<div class="space-y-1.5">
                                            ${secDrills
                                                .map(
                                                    (d) => `
                                                    <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800/80">
                                                        <div class="min-w-0">
                                                            <div class="text-xs font-semibold text-slate-200 truncate">${escapeHtml(d.text)}</div>
                                                            <div class="text-[11px] text-slate-400 truncate">${escapeHtml(d.category)}${d.sets ? ` • ${d.sets}x${d.reps}` : ''}</div>
                                                        </div>
                                                        ${
                                                            locked
                                                                ? ''
                                                                : `<button type="button" data-sec-id="${escapeHtml(sec.id)}" data-drill-id="${escapeHtml(d.id)}"
                                                                    class="sec-drill-remove px-2 py-1 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 text-[11px]" title="Remove drill">
                                                                    <i class="fa-solid fa-xmark"></i>
                                                                   </button>`
                                                        }
                                                    </div>
                                                `
                                                )
                                                .join('')}
                                           </div>`
                                }

                                ${
                                    isPickerOpen
                                        ? `<div class="mt-2 pt-2.5 border-t border-slate-800 space-y-2">
                                                <div class="flex flex-wrap items-center justify-between gap-2">
                                                    <span class="text-[11px] font-bold text-slate-300">Add Drills to ${escapeHtml(sec.title)}</span>
                                                    <select id="sched-cat-select" class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-white">
                                                        ${categories.map((c) => `<option value="${escapeHtml(c)}" ${scheduleCategoryFilter === c ? 'selected' : ''}>Category: ${escapeHtml(c)}</option>`).join('')}
                                                    </select>
                                                </div>
                                                <div class="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                                                    ${pickerDrills
                                                        .map((d) => {
                                                            const inSec = secDrillSet.has(d.id);
                                                            return `
                                                                <button type="button" data-sec-id="${escapeHtml(sec.id)}" data-drill-id="${escapeHtml(d.id)}"
                                                                    class="sec-drill-toggle w-full text-left px-3 py-2 rounded-xl border transition flex items-center justify-between gap-2 ${inSec ? 'bg-brand-500/10 border-brand-500/40' : 'bg-slate-900 border-slate-800 hover:border-slate-700'}">
                                                                    <div class="min-w-0">
                                                                        <div class="text-xs font-semibold text-white truncate">${escapeHtml(d.text)}</div>
                                                                        <div class="text-[10px] text-slate-400 truncate">${escapeHtml(d.category)} • ${escapeHtml(d.theme || d.block)}</div>
                                                                    </div>
                                                                    <span class="px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${inSec ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-300'}">
                                                                        ${inSec ? 'Added' : '+ Add'}
                                                                    </span>
                                                                </button>
                                                            `;
                                                        })
                                                        .join('')}
                                                </div>
                                           </div>`
                                        : ''
                                }
                            </div>
                        `;
                    })
                    .join('')}
            </div>
        </div>
    `;

    document.getElementById('sched-target-select')?.addEventListener('change', (e) => {
        scheduleTarget = e.target.value;
        activeSectionPickerId = null;
        renderScheduleBuilderTab(body, getState(), showToast);
    });
    document.getElementById('sched-day-select')?.addEventListener('change', (e) => {
        scheduleDayId = e.target.value;
        activeSectionPickerId = null;
        renderScheduleBuilderTab(body, getState(), showToast);
    });
    document.getElementById('sched-cat-select')?.addEventListener('change', (e) => {
        scheduleCategoryFilter = e.target.value;
        renderScheduleBuilderTab(body, getState(), showToast);
    });

    document.getElementById('sched-section-preset')?.addEventListener('change', (e) => {
        const val = e.target.value;
        const titleInput = document.getElementById('sched-section-title');
        const themeInput = document.getElementById('sched-section-theme');
        if (val === '__custom__') {
            if (titleInput) titleInput.value = '';
            if (themeInput) themeInput.value = '';
            titleInput?.focus();
            return;
        }
        const match = presets.find((p) => p.key === val);
        if (match) {
            if (titleInput) titleInput.value = match.title;
            if (themeInput) themeInput.value = match.theme;
        }
    });

    document.getElementById('sched-add-section-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('sched-section-title')?.value.trim();
        const theme = document.getElementById('sched-section-theme')?.value.trim() || '';
        const presetKey = document.getElementById('sched-section-preset')?.value;
        const matchedPreset = presets.find((p) => p.key === presetKey);
        if (!title) return;

        const newSec = {
            id: `sec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            title,
            theme,
            category: matchedPreset?.category || '',
            drillIds: [],
        };

        const current = getSectionsForTarget(getState(), scheduleTarget, scheduleDayId);
        const cooldownIdx = current.findIndex((s) => /cool-?down|post-workout/i.test(`${s.title} ${s.theme}`));
        const nextSections = [...current];
        if (cooldownIdx >= 0) nextSections.splice(cooldownIdx, 0, newSec);
        else nextSections.push(newSec);

        if (matchedPreset?.category) scheduleCategoryFilter = matchedPreset.category;
        else scheduleCategoryFilter = 'All';
        activeSectionPickerId = newSec.id;

        saveSectionsForTarget(scheduleTarget, scheduleDayId, nextSections, showToast);
    });

    body.querySelectorAll('.sec-collapse-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const secId = btn.dataset.secCollapse;
            if (!secId) return;
            if (collapsedPlanSections.has(secId)) collapsedPlanSections.delete(secId);
            else collapsedPlanSections.add(secId);
            renderScheduleBuilderTab(body, getState(), showToast);
        });
    });

    body.querySelectorAll('.sec-picker-toggle').forEach((btn) => {
        btn.addEventListener('click', () => {
            const secId = btn.dataset.secPicker;
            if (activeSectionPickerId === secId) {
                activeSectionPickerId = null;
            } else {
                collapsedPlanSections.delete(secId);
                activeSectionPickerId = secId;
                const sec = getSectionsForTarget(getState(), scheduleTarget, scheduleDayId).find((s) => s.id === secId);
                scheduleCategoryFilter = sec?.category || 'All';
            }
            renderScheduleBuilderTab(body, getState(), showToast);
        });
    });

    body.querySelectorAll('.sec-move-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const secId = btn.dataset.secMove;
            const dir = Number(btn.dataset.dir);
            const current = [...getSectionsForTarget(getState(), scheduleTarget, scheduleDayId)];
            const idx = current.findIndex((s) => s.id === secId);
            const swapIdx = idx + dir;
            if (idx < 0 || swapIdx < 0 || swapIdx >= current.length) return;
            [current[idx], current[swapIdx]] = [current[swapIdx], current[idx]];
            saveSectionsForTarget(scheduleTarget, scheduleDayId, current, showToast);
        });
    });

    body.querySelectorAll('.sec-remove-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const secId = btn.dataset.secRemove;
            const nextSections = getSectionsForTarget(getState(), scheduleTarget, scheduleDayId).filter((s) => s.id !== secId);
            if (activeSectionPickerId === secId) activeSectionPickerId = null;
            saveSectionsForTarget(scheduleTarget, scheduleDayId, nextSections, showToast);
        });
    });

    body.querySelectorAll('.sec-drill-remove').forEach((btn) => {
        btn.addEventListener('click', () => {
            const secId = btn.dataset.secId;
            const drillId = btn.dataset.drillId;
            const nextSections = getSectionsForTarget(getState(), scheduleTarget, scheduleDayId).map((s) =>
                s.id === secId ? { ...s, drillIds: (s.drillIds || []).filter((id) => id !== drillId) } : s
            );
            saveSectionsForTarget(scheduleTarget, scheduleDayId, nextSections, showToast);
        });
    });

    body.querySelectorAll('.sec-drill-toggle').forEach((btn) => {
        btn.addEventListener('click', () => {
            const secId = btn.dataset.secId;
            const drillId = btn.dataset.drillId;
            const nextSections = getSectionsForTarget(getState(), scheduleTarget, scheduleDayId).map((s) => {
                if (s.id !== secId) return s;
                const set = new Set(s.drillIds || []);
                if (set.has(drillId)) set.delete(drillId);
                else set.add(drillId);
                return { ...s, drillIds: Array.from(set) };
            });
            saveSectionsForTarget(scheduleTarget, scheduleDayId, nextSections, showToast);
        });
    });
}

function renderRosterTab(body, state, openModal, closeModal, showToast) {
    body.innerHTML = `
        <div class="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
            <div class="flex items-center justify-between">
                <h2 class="text-sm font-bold text-white">Athletes &amp; PINs</h2>
                <button id="add-athlete-btn" type="button"
                    class="px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition">
                    <i class="fa-solid fa-user-plus mr-1"></i> Add Athlete
                </button>
            </div>
            <div class="space-y-2">
                ${state.athletes
                    .map((a) => {
                        const tok = COLOR_TOKENS[a.color] || COLOR_TOKENS.emerald;
                        return `
                            <div class="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3">
                                <div class="flex items-center gap-3">
                                    <span class="w-3 h-3 rounded-full ${tok.dot}"></span>
                                    <div>
                                        <div class="text-sm font-bold text-white">${escapeHtml(a.name)}</div>
                                        <div class="text-xs text-slate-400">${escapeHtml(a.position)} • Move Days: ${a.athleticDays || 0} • PIN: ${a.pin ? 'Set' : 'None'}</div>
                                    </div>
                                </div>
                                <div class="flex gap-2">
                                    <button type="button" data-edit-ath="${escapeHtml(a.id)}"
                                        class="edit-ath-btn px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200">
                                        Edit
                                    </button>
                                </div>
                            </div>
                        `;
                    })
                    .join('')}
            </div>
        </div>
    `;

    document.getElementById('add-athlete-btn')?.addEventListener('click', () => {
        openAthleteEditor(null, openModal, closeModal, showToast);
    });
    body.querySelectorAll('.edit-ath-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const ath = getState().athletes.find((a) => a.id === btn.dataset.editAth);
            if (ath) openAthleteEditor(ath, openModal, closeModal, showToast);
        });
    });
}

function openAthleteEditor(athlete, openModal, closeModal, showToast) {
    const isEdit = Boolean(athlete);
    openModal(`
        <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 animate-pop-in">
            <div class="flex items-center justify-between">
                <h3 class="text-lg font-bold text-white">${isEdit ? 'Edit Athlete' : 'Add Athlete'}</h3>
                <button id="ath-modal-close" type="button" class="text-slate-400 hover:text-white"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <form id="ath-editor-form" class="space-y-3">
                <input id="ath-name" type="text" required value="${escapeHtml(athlete?.name || '')}" placeholder="Athlete Name"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white">
                <div class="grid grid-cols-2 gap-2.5">
                    <select id="ath-pos" class="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white">
                        ${POSITIONS.map((p) => `<option value="${p}" ${athlete?.position === p ? 'selected' : ''}>${p}</option>`).join('')}
                    </select>
                    <select id="ath-color" class="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white">
                        ${Object.entries(COLOR_TOKENS).map(([k, v]) => `<option value="${k}" ${athlete?.color === k ? 'selected' : ''}>${v.label}</option>`).join('')}
                    </select>
                </div>
                <div class="grid grid-cols-2 gap-2.5">
                    <input id="ath-pin" type="text" inputmode="numeric" maxlength="6" value="${escapeHtml(athlete?.pin || '')}" placeholder="Optional 4-digit PIN"
                        class="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white">
                    <select id="ath-move" class="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white">
                        <option value="0" ${(athlete?.athleticDays || 0) === 0 ? 'selected' : ''}>0 Move Days</option>
                        <option value="2" ${athlete?.athleticDays === 2 ? 'selected' : ''}>2 Move Days</option>
                        <option value="3" ${athlete?.athleticDays === 3 ? 'selected' : ''}>3 Move Days</option>
                    </select>
                </div>
                <div class="flex gap-2 pt-2">
                    <button type="submit" class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold">Save</button>
                    ${isEdit && getState().athletes.length > 1 ? `<button id="ath-delete-btn" type="button" class="px-4 py-2.5 rounded-xl bg-rose-600/20 text-rose-300 border border-rose-500/30 text-sm font-bold">Delete</button>` : ''}
                </div>
            </form>
        </div>
    `);

    document.getElementById('ath-modal-close')?.addEventListener('click', closeModal);
    document.getElementById('ath-delete-btn')?.addEventListener('click', () => {
        setState((prev) => ({
            ...prev,
            athletes: prev.athletes.filter((a) => a.id !== athlete.id),
        }));
        closeModal();
        showToast('Athlete removed');
    });

    document.getElementById('ath-editor-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('ath-name').value.trim();
        const position = document.getElementById('ath-pos').value;
        const color = document.getElementById('ath-color').value;
        const pin = document.getElementById('ath-pin').value.trim();
        const athleticDays = Number(document.getElementById('ath-move').value) || 0;
        const preferredAthleticDays = athleticDays === 3 ? 3 : athleticDays === 2 ? 2 : athlete?.preferredAthleticDays || 2;

        const record = isEdit
            ? { ...athlete, name, position, color, pin, athleticDays, preferredAthleticDays }
            : {
                  id: `ath_${Date.now()}`,
                  name,
                  position,
                  color,
                  pin,
                  athleticDays,
                  preferredAthleticDays,
                  xp: 0,
                  streak: 0,
                  bestStreak: 0,
                  lastWorkoutDate: '',
                  badges: [],
              };

        setState((prev) => ({
            ...prev,
            athletes: isEdit
                ? prev.athletes.map((a) => (a.id === athlete.id ? record : a))
                : [...prev.athletes, record],
        }));

        enqueueMutation('upsertAthlete', record);
        closeModal();
        showToast(isEdit ? 'Athlete updated' : 'Athlete added');
    });
}

function renderArchiveAndSyncTab(body, state, showToast) {
    body.innerHTML = `
        <div class="space-y-4">
            <section class="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
                <h2 class="text-sm font-bold text-white">Google Sheets &amp; Security Settings</h2>
                <div class="text-xs text-slate-400 space-y-1">
                    <div>Drills Sheet: <a href="${DRILLS_SHEET_URL}" target="_blank" class="text-brand-400 underline">Lax_DrillsV2</a></div>
                    <div>History Sheet: <a href="${HISTORY_SHEET_URL}" target="_blank" class="text-brand-400 underline">Development History</a></div>
                </div>
                <form id="coach-settings-form" class="space-y-3 pt-2">
                    <label class="block text-xs text-slate-300">
                        Development History Apps Script Web App URL
                        <input id="setting-apps-script" type="url" value="${escapeHtml(state.settings.appsScriptUrl || '')}"
                            placeholder="https://script.google.com/macros/s/.../exec"
                            class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white">
                    </label>
                    <label class="block text-xs text-slate-300">
                        Coach PIN
                        <input id="setting-coach-pin" type="text" inputmode="numeric" value="${escapeHtml(state.settings.coachPin || '1234')}"
                            class="mt-1 w-40 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white">
                    </label>
                    <div class="flex flex-wrap gap-2">
                        <button type="submit" class="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold">Save Settings</button>
                        <button id="refresh-drills-only-btn" type="button" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700">Refresh Drills Only</button>
                    </div>
                </form>
            </section>

            <section class="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <h2 class="text-sm font-bold text-white">Week Archiving &amp; Backup</h2>
                    <div class="flex flex-wrap gap-2">
                        <button id="archive-week-btn" type="button" class="px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold">Archive Week</button>
                        <button id="export-json-btn" type="button" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700">Export JSON</button>
                        <button id="print-summary-btn" type="button" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700">Print</button>
                        <button id="factory-reset-btn" type="button" class="px-3.5 py-1.5 rounded-xl bg-rose-600/20 text-rose-300 border border-rose-500/30 text-xs font-semibold">Reset Local</button>
                    </div>
                </div>
                <div class="space-y-2">
                    ${
                        state.weekHistory.length === 0
                            ? '<p class="text-xs text-slate-500">No archived weeks yet.</p>'
                            : state.weekHistory
                                  .slice()
                                  .reverse()
                                  .map(
                                      (w) => `
                                <div class="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs">
                                    <div class="font-bold text-white">${escapeHtml(w.label)}</div>
                                    <div class="text-slate-400 mt-1">${w.summary.map((s) => `${escapeHtml(s.name)}: ${s.xp} XP (${s.streak}d)`).join(' • ')}</div>
                                </div>
                            `
                                  )
                                  .join('')
                    }
                </div>
            </section>
        </div>
    `;

    document.getElementById('coach-settings-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const appsScriptUrl = document.getElementById('setting-apps-script').value.trim();
        const coachPin = document.getElementById('setting-coach-pin').value.trim() || '1234';
        setState((prev) => ({
            ...prev,
            settings: { ...prev.settings, appsScriptUrl, coachPin },
        }));
        showToast('Coach settings saved');
    });

    document.getElementById('refresh-drills-only-btn')?.addEventListener('click', async () => {
        const res = await syncDrillsFromSheet();
        showToast(`Loaded ${res.count} drills (${res.source})`);
    });

    document.getElementById('archive-week-btn')?.addEventListener('click', () => {
        const curr = getState();
        const snapshot = {
            id: `wk_${Date.now()}`,
            archivedAt: new Date().toISOString(),
            label: `Week of ${getDateKey()}`,
            summary: curr.athletes.map((a) => ({
                athleteId: a.id,
                name: a.name,
                position: a.position,
                xp: a.xp || 0,
                streak: a.streak || 0,
                totalDrills: countTotalCompletedDrills(a.id, curr),
            })),
        };
        setState((prev) => ({
            ...prev,
            weekHistory: [...prev.weekHistory, snapshot],
        }));
        enqueueMutation('archiveWeek', snapshot);
        showToast('Week archived!');
    });

    document.getElementById('export-json-btn')?.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `lax-hub-v2-backup-${getDateKey()}.json`;
        a.click();
    });

    document.getElementById('print-summary-btn')?.addEventListener('click', () => window.print());

    document.getElementById('factory-reset-btn')?.addEventListener('click', () => {
        if (confirm('Reset all local v2 data?')) {
            resetAllLocalState();
            showToast('Local data reset');
        }
    });
}
