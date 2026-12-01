// Lax Performance Hub — Multi-Athlete Application Controller

let appState = loadAppState();

// Timer State
let timerInterval = null;
let timerSeconds = 30;
let timerRemaining = 30;
let timerLabel = 'Ready';
let isTimerRunning = false;
let toastTimeout = null;

// Athlete Form Color Selection
let formSelectedColor = 'emerald';

// ---------- Utilities ----------

function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

function getAthleteColor(colorKey) {
    return ATHLETE_COLORS[colorKey] || ATHLETE_COLORS.emerald;
}

function getAthleteById(id) {
    return appState.athletes.find((a) => a.id === id) || null;
}

function getSelectedAthletes() {
    const selected = appState.selectedAthleteIds
        .map((id) => getAthleteById(id))
        .filter(Boolean);
    if (selected.length === 0 && appState.athletes.length > 0) {
        appState.selectedAthleteIds = [appState.athletes[0].id];
        return [appState.athletes[0]];
    }
    return selected;
}

function isItemCompleted(athleteId, itemId) {
    return Boolean(appState.progress[athleteId] && appState.progress[athleteId][itemId]);
}

function getAthleteDayStats(athlete, dayId) {
    const day = athlete.workoutPlan.find((d) => d.id === dayId);
    if (!day) return { completed: 0, total: 0, pct: 0, day: null };

    let total = 0;
    let completed = 0;
    day.sections.forEach((sec) => {
        sec.items.forEach((item) => {
            total += 1;
            if (isItemCompleted(athlete.id, item.id)) {
                completed += 1;
            }
        });
    });

    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, pct, day };
}

function parseDurationMinutes(durStr) {
    if (!durStr) return 0;
    const s = String(durStr).trim().toLowerCase();
    const minMatch = s.match(/^(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes)$/);
    if (minMatch) return parseFloat(minMatch[1]);
    const secMatch = s.match(/^(\d+(?:\.\d+)?)\s*(?:s|sec|secs|second|seconds)$/);
    if (secMatch) return parseFloat(secMatch[1]) / 60;
    const hrMatch = s.match(/^(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours)$/);
    if (hrMatch) return parseFloat(hrMatch[1]) * 60;
    const numOnly = s.match(/^(\d+(?:\.\d+)?)$/);
    if (numOnly) return parseFloat(numOnly[1]);
    return 0;
}

function getSectionStats(section) {
    const items = Array.isArray(section?.items) ? section.items : [];
    const drillCount = items.length;
    let totalMinutes = 0;
    items.forEach((item) => {
        totalMinutes += parseDurationMinutes(item.duration);
    });
    const roundedMinutes = Math.round(totalMinutes * 10) / 10;
    const countLabel = `${drillCount} drill${drillCount === 1 ? '' : 's'}`;
    const timeLabel = roundedMinutes > 0 ? `${roundedMinutes} min` : '';
    const label = timeLabel ? `${countLabel} • ${timeLabel}` : countLabel;
    return { drillCount, totalMinutes: roundedMinutes, label };
}

function getAthleteWeekStats(athlete) {
    let total = 0;
    let completed = 0;
    athlete.workoutPlan.forEach((day) => {
        day.sections.forEach((sec) => {
            sec.items.forEach((item) => {
                total += 1;
                if (isItemCompleted(athlete.id, item.id)) {
                    completed += 1;
                }
            });
        });
    });
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, pct };
}

const DEFAULT_CHECKIN_CONFIG = {
    title: '',
    metric1Label: 'Knee Feel (1-5)',
    metric1Options: ['1', '2', '3', '4', '5'],
    metric2Label: 'Effort (RPE)',
    metric2Options: ['2', '4', '6', '8', '10'],
    notePlaceholder: '',
};

let checkinSaveTimeout = null;

function getCheckinConfig(athlete) {
    const cfg = (athlete && athlete.checkinConfig) || {};
    return {
        title: typeof cfg.title === 'string' ? cfg.title : DEFAULT_CHECKIN_CONFIG.title,
        metric1Label: cfg.metric1Label || DEFAULT_CHECKIN_CONFIG.metric1Label,
        metric1Options: Array.isArray(cfg.metric1Options) && cfg.metric1Options.length > 0
            ? cfg.metric1Options
            : DEFAULT_CHECKIN_CONFIG.metric1Options,
        metric2Label: cfg.metric2Label || DEFAULT_CHECKIN_CONFIG.metric2Label,
        metric2Options: Array.isArray(cfg.metric2Options) && cfg.metric2Options.length > 0
            ? cfg.metric2Options
            : DEFAULT_CHECKIN_CONFIG.metric2Options,
        notePlaceholder: typeof cfg.notePlaceholder === 'string' ? cfg.notePlaceholder : DEFAULT_CHECKIN_CONFIG.notePlaceholder,
    };
}

function getCheckin(athleteId, dayId) {
    const byAth = appState.checkins[athleteId] || {};
    return byAth[dayId] || { knee: null, rpe: null, note: '' };
}

function showToast(message, isWarning = false) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    const toastIcon = document.getElementById('toast-icon');
    if (!toast || !toastMessage) return;

    toastMessage.textContent = message;
    if (toastIcon) {
        toastIcon.className = isWarning
            ? 'fa-solid fa-circle-info text-amber-400 text-lg'
            : 'fa-solid fa-circle-check text-brand-400 text-lg';
    }

    toast.classList.remove('translate-y-24', 'opacity-0');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.add('translate-y-24', 'opacity-0');
    }, 2600);
}

// ---------- Initialization ----------

function getOrderedDayIdsForAthletes(athletes) {
    const baseIds = [...DAY_IDS];
    const extraIds = ATHLETIC_DAY_IDS.filter((amId) =>
        athletes.some((athlete) => athlete.workoutPlan.some((d) => d.id === amId))
    );
    return [...baseIds, ...extraIds];
}

function syncAthleteAthleticMovementDays(athlete, enabled, daysCount) {
    const count = Number(daysCount) === 4 ? 4 : 2;
    athlete.athleticMovement = {
        enabled: Boolean(enabled),
        days: count,
    };

    const baseDays = athlete.workoutPlan.filter((d) => !d.isAthleticMovement && !ATHLETIC_DAY_IDS.includes(d.id));
    if (!enabled) {
        athlete.workoutPlan = baseDays;
        return;
    }

    const existingMap = new Map(
        athlete.workoutPlan
            .filter((d) => d.isAthleticMovement || ATHLETIC_DAY_IDS.includes(d.id))
            .map((d) => [d.id, d])
    );
    const templateDays = createAthleticMovementDays(count);
    const mergedAthleticDays = templateDays.map((tplDay) => existingMap.get(tplDay.id) || tplDay);
    athlete.workoutPlan = [...baseDays, ...mergedAthleticDays];
}

function init() {
    renderAll();
    updateTimerDisplay();
    updateSoundIcon();
    if (typeof DrillsDB !== 'undefined') {
        DrillsDB.syncFromGoogleSheets().then(() => {
            renderDrillDbStatus();
        });
    }
}

function renderAll() {
    renderAthleteSelector();
    renderHeroHeader();
    renderWorkspaceTabs();

    if (appState.workspaceView === 'workouts') {
        document.getElementById('workouts-view').classList.remove('hidden');
        document.getElementById('overview-view').classList.add('hidden');
        const selected = getSelectedAthletes();
        const availableDays = getOrderedDayIdsForAthletes(selected);
        if (!availableDays.includes(appState.currentDayId)) {
            appState.currentDayId = 'monday';
            saveAppState(appState);
        }
        renderDayTabs();
        renderMultiLayoutControls();
        renderDayView();
    } else {
        document.getElementById('workouts-view').classList.add('hidden');
        document.getElementById('overview-view').classList.remove('hidden');
        renderTeamOverview();
    }
}

// ---------- Multi-Athlete Selection ----------

function toggleAthleteSelection(athleteId) {
    const idx = appState.selectedAthleteIds.indexOf(athleteId);
    if (idx !== -1) {
        if (appState.selectedAthleteIds.length === 1) {
            showToast('At least one athlete must stay selected.', true);
            return;
        }
        appState.selectedAthleteIds.splice(idx, 1);
    } else {
        appState.selectedAthleteIds.push(athleteId);
    }
    saveAppState(appState);
    renderAll();
}

function soloAthlete(athleteId, event) {
    if (event) event.stopPropagation();
    appState.selectedAthleteIds = [athleteId];
    saveAppState(appState);
    renderAll();
    const athlete = getAthleteById(athleteId);
    if (athlete) showToast(`Focused on ${athlete.name}`);
}

function selectAllAthletes() {
    appState.selectedAthleteIds = appState.athletes.map((a) => a.id);
    saveAppState(appState);
    renderAll();
    showToast(`Selected all ${appState.athletes.length} athletes`);
}

function selectByPosition(position) {
    const select = document.getElementById('position-filter-select');
    if (!position) return;

    const matching = appState.athletes.filter((a) => a.position === position);
    if (matching.length === 0) {
        showToast(`No athletes found for ${position}.`, true);
    } else {
        appState.selectedAthleteIds = matching.map((a) => a.id);
        saveAppState(appState);
        renderAll();
        showToast(`Selected ${matching.length} ${position} athlete${matching.length > 1 ? 's' : ''}`);
    }
    if (select) select.value = '';
}

function renderAthleteSelector() {
    const listEl = document.getElementById('athlete-selector-list');
    const countPill = document.getElementById('selected-count-pill');
    const selectedSet = new Set(appState.selectedAthleteIds);

    countPill.textContent = `${selectedSet.size} of ${appState.athletes.length} Selected`;

    listEl.innerHTML = appState.athletes
        .map((athlete) => {
            const isSelected = selectedSet.has(athlete.id);
            const color = getAthleteColor(athlete.color);
            const stats = getAthleteWeekStats(athlete);

            return `
                <div
                    role="button"
                    tabindex="0"
                    aria-pressed="${isSelected}"
                    onclick="toggleAthleteSelection('${athlete.id}')"
                    onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleAthleteSelection('${athlete.id}');}"
                    class="group relative rounded-2xl p-3 border text-left transition-all cursor-pointer select-none ${
                        isSelected
                            ? `${color.ring} shadow-lg`
                            : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                    }"
                >
                    <div class="flex items-start justify-between gap-2">
                        <div class="flex items-center gap-2.5 min-w-0">
                            <div class="w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition ${
                                isSelected
                                    ? 'bg-brand-500 border-brand-400 text-slate-950'
                                    : 'border-slate-700 bg-slate-900 text-transparent'
                            }">
                                <i class="fa-solid fa-check text-[10px]"></i>
                            </div>
                            <div class="min-w-0">
                                <div class="flex items-center gap-1.5">
                                    <span class="w-2 h-2 rounded-full ${color.dot} shrink-0"></span>
                                    <span class="font-bold text-sm text-white truncate">${escapeHtml(athlete.name)}</span>
                                </div>
                                <div class="text-[11px] text-slate-400 truncate">
                                    ${escapeHtml(athlete.position)}${athlete.nickname ? ` • ${escapeHtml(athlete.nickname)}` : ''}
                                </div>
                            </div>
                        </div>

                        <div class="flex items-center gap-1 shrink-0" onclick="event.stopPropagation()">
                            ${
                                !(isSelected && selectedSet.size === 1)
                                    ? `<button onclick="soloAthlete('${athlete.id}', event)" title="Focus only ${escapeHtml(athlete.name)}" class="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition">Solo</button>`
                                    : ''
                            }
                            <button onclick="openAthleteModal('${athlete.id}')" title="Edit ${escapeHtml(athlete.name)}" class="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition">
                                <i class="fa-solid fa-pen text-[11px]"></i>
                            </button>
                        </div>
                    </div>

                    <div class="mt-2.5 flex items-center gap-2">
                        <div class="flex-1 h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800/80">
                            <div class="${color.bar} h-full rounded-full transition-all duration-300" style="width: ${stats.pct}%"></div>
                        </div>
                        <span class="text-[11px] font-mono font-semibold ${isSelected ? color.text : 'text-slate-400'}">${stats.pct}%</span>
                    </div>
                </div>
            `;
        })
        .join('');
}

// ---------- Hero Header ----------

function renderHeroHeader() {
    const hero = document.getElementById('hero-header');
    const selected = getSelectedAthletes();

    if (selected.length === 1) {
        const athlete = selected[0];
        const color = getAthleteColor(athlete.color);
        const weekStats = getAthleteWeekStats(athlete);

        hero.innerHTML = `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div class="space-y-2">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="px-2.5 py-1 rounded-full text-xs font-semibold border ${color.badge}">
                            ${escapeHtml(athlete.position)} Plan
                        </span>
                        <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            <i class="fa-regular fa-clock mr-1"></i> ${athlete.dailyCapMin || 45} Min / Day Cap
                        </span>
                        <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                            ${athlete.athleticMovement && athlete.athleticMovement.enabled ? `5-Day + ${athlete.athleticMovement.days} Movement Days` : '5-Day High-Performance Plan'}
                        </span>
                    </div>
                    <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                        ${escapeHtml(athlete.planTitle || `${athlete.name}'s Dev Plan`)}
                    </h1>
                    <p class="text-sm text-slate-400">
                        Target Athlete: <strong class="text-slate-200">${escapeHtml(athlete.nickname || athlete.name)}</strong>
                        ${athlete.focus ? ` <span class="mx-1.5 text-slate-600">|</span> Primary Focus: <span class="text-slate-300">${escapeHtml(athlete.focus)}</span>` : ''}
                    </p>
                </div>

                <div class="flex flex-wrap items-center gap-2 self-start md:self-center no-print">
                    <button onclick="openAthleteModal('${athlete.id}')" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition flex items-center gap-1.5">
                        <i class="fa-solid fa-sliders"></i> Edit Profile
                    </button>
                    <button onclick="resetSelectedProgress()" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-900/40 text-slate-300 hover:text-rose-300 text-xs font-semibold border border-slate-700 hover:border-rose-500/40 transition flex items-center gap-1.5" title="Reset this athlete's weekly progress">
                        <i class="fa-solid fa-rotate-left"></i> Reset Week
                    </button>
                </div>
            </div>

            <div class="mt-6 pt-5 border-t border-slate-800/80">
                <div class="flex items-center justify-between text-xs mb-2">
                    <span class="font-semibold text-slate-300">Weekly Completion Progress (${weekStats.completed} / ${weekStats.total} drills)</span>
                    <span class="font-bold font-mono ${color.text}">${weekStats.pct}%</span>
                </div>
                <div class="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div class="${color.bar} h-full rounded-full transition-all duration-500" style="width: ${weekStats.pct}%"></div>
                </div>
            </div>
        `;
    } else {
        // Multi-Athlete Group Mode Header
        let sumCompleted = 0;
        let sumTotal = 0;
        const positionCounts = {};

        selected.forEach((a) => {
            const st = getAthleteWeekStats(a);
            sumCompleted += st.completed;
            sumTotal += st.total;
            positionCounts[a.position] = (positionCounts[a.position] || 0) + 1;
        });

        const groupPct = sumTotal > 0 ? Math.round((sumCompleted / sumTotal) * 100) : 0;
        const posSummary = Object.entries(positionCounts)
            .map(([pos, count]) => `${count} ${pos}`)
            .join(' • ');

        hero.innerHTML = `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div class="space-y-2">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-500/20 text-brand-300 border border-brand-500/30">
                            <i class="fa-solid fa-people-group mr-1"></i> Group Session Active
                        </span>
                        <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                            ${escapeHtml(posSummary)}
                        </span>
                    </div>
                    <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                        Multi-Athlete Training Board (${selected.length} Athletes)
                    </h1>
                    <p class="text-sm text-slate-400">
                        Running parallel plans for: <span class="text-slate-200 font-medium">${selected.map((a) => escapeHtml(a.name)).join(', ')}</span>
                    </p>
                </div>

                <div class="flex flex-wrap items-center gap-2 self-start md:self-center no-print">
                    <button onclick="resetSelectedProgress()" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-900/40 text-slate-300 hover:text-rose-300 text-xs font-semibold border border-slate-700 hover:border-rose-500/40 transition flex items-center gap-1.5">
                        <i class="fa-solid fa-rotate-left"></i> Reset Selected
                    </button>
                </div>
            </div>

            <div class="mt-5 pt-5 border-t border-slate-800/80 space-y-4">
                <div>
                    <div class="flex items-center justify-between text-xs mb-2">
                        <span class="font-semibold text-slate-300">Combined Group Weekly Completion (${sumCompleted} / ${sumTotal} drills)</span>
                        <span class="font-bold font-mono text-brand-400">${groupPct}%</span>
                    </div>
                    <div class="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                        <div class="bg-brand-500 h-full rounded-full transition-all duration-500" style="width: ${groupPct}%"></div>
                    </div>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    ${selected
                        .map((a) => {
                            const st = getAthleteWeekStats(a);
                            const color = getAthleteColor(a.color);
                            return `
                                <div class="bg-slate-950/70 border border-slate-800 rounded-2xl p-2.5">
                                    <div class="flex items-center justify-between gap-2 text-xs mb-1.5">
                                        <span class="font-bold text-white truncate flex items-center gap-1.5">
                                            <span class="w-2 h-2 rounded-full ${color.dot}"></span>
                                            ${escapeHtml(a.name)}
                                        </span>
                                        <span class="font-mono font-semibold ${color.text}">${st.pct}%</span>
                                    </div>
                                    <div class="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                                        <div class="${color.bar} h-full rounded-full transition-all" style="width: ${st.pct}%"></div>
                                    </div>
                                </div>
                            `;
                        })
                        .join('')}
                </div>
            </div>
        `;
    }
}

// ---------- Workspace View & Layout Switchers ----------

function switchWorkspaceView(view) {
    appState.workspaceView = view;
    saveAppState(appState);
    renderAll();
}

function renderWorkspaceTabs() {
    const wBtn = document.getElementById('view-workouts-btn');
    const oBtn = document.getElementById('view-overview-btn');
    if (appState.workspaceView === 'workouts') {
        wBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 bg-brand-600 text-white shadow';
        oBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 text-slate-400 hover:text-white';
    } else {
        oBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 bg-brand-600 text-white shadow';
        wBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 text-slate-400 hover:text-white';
    }
}

function setMultiLayout(layout) {
    appState.multiLayout = layout;
    saveAppState(appState);
    renderMultiLayoutControls();
    renderDayView();
}

function renderMultiLayoutControls() {
    const container = document.getElementById('multi-layout-controls');
    const selected = getSelectedAthletes();
    if (selected.length >= 2) {
        container.classList.remove('hidden');
        container.classList.add('flex');
    } else {
        container.classList.add('hidden');
        container.classList.remove('flex');
    }

    const splitBtn = document.getElementById('layout-split-btn');
    const unifiedBtn = document.getElementById('layout-unified-btn');
    if (appState.multiLayout === 'split') {
        splitBtn.className = 'px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 bg-slate-800 text-white border border-slate-700';
        unifiedBtn.className = 'px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 text-slate-400 hover:text-white';
    } else {
        unifiedBtn.className = 'px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 bg-slate-800 text-white border border-slate-700';
        splitBtn.className = 'px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 text-slate-400 hover:text-white';
    }
}

// ---------- Day Tabs ----------

function switchDay(dayId) {
    appState.currentDayId = dayId;
    saveAppState(appState);
    renderDayTabs();
    renderDayView();
}

function renderDayTabButton(dayId, selected) {
    const isActive = appState.currentDayId === dayId;
    const isMovementDay = ATHLETIC_DAY_IDS.includes(dayId);
    let completed = 0;
    let total = 0;
    let dayName = dayId.charAt(0).toUpperCase() + dayId.slice(1);

    selected.forEach((athlete) => {
        const st = getAthleteDayStats(athlete, dayId);
        if (st.day) dayName = st.day.name;
        completed += st.completed;
        total += st.total;
    });

    const isDone = total > 0 && completed === total;

    return `
        <button
            onclick="switchDay('${dayId}')"
            class="shrink-0 px-4 py-2.5 rounded-2xl border text-sm font-semibold transition flex items-center gap-2.5 ${
                isActive
                    ? isMovementDay
                        ? 'bg-amber-600 border-amber-500 text-white shadow-lg shadow-amber-600/25'
                        : 'bg-brand-600 border-brand-500 text-white shadow-lg shadow-brand-600/25'
                    : isMovementDay
                    ? 'bg-slate-900 border-amber-500/30 text-amber-200 hover:bg-slate-800 hover:text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
            }"
        >
            ${isMovementDay ? '<i class="fa-solid fa-person-running text-xs"></i>' : ''}
            <span>${escapeHtml(dayName)}</span>
            <span class="text-xs font-mono px-2 py-0.5 rounded-full ${
                isDone
                    ? isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-brand-500/20 text-brand-300'
                    : isActive
                    ? 'bg-slate-950/30 text-white'
                    : 'bg-slate-950 text-slate-400'
            }">
                ${isDone ? '<i class="fa-solid fa-check"></i>' : `${completed}/${total}`}
            </span>
        </button>
    `;
}

function renderDayTabs() {
    const tabsEl = document.getElementById('day-tabs');
    const moveTabsEl = document.getElementById('movement-day-tabs');
    const selected = getSelectedAthletes();

    tabsEl.innerHTML = DAY_IDS.map((dayId) => renderDayTabButton(dayId, selected)).join('');

    const extraIds = ATHLETIC_DAY_IDS.filter((amId) =>
        selected.some((athlete) => athlete.workoutPlan.some((d) => d.id === amId))
    );

    if (moveTabsEl) {
        if (extraIds.length > 0) {
            moveTabsEl.classList.remove('hidden');
            moveTabsEl.classList.add('flex');
            moveTabsEl.innerHTML = `
                <span class="text-[11px] font-bold uppercase tracking-wider text-amber-400/90 mr-1 flex items-center gap-1.5">
                    <i class="fa-solid fa-person-running"></i> Movement Days:
                </span>
                ${extraIds.map((dayId) => renderDayTabButton(dayId, selected)).join('')}
            `;
        } else {
            moveTabsEl.classList.add('hidden');
            moveTabsEl.classList.remove('flex');
            moveTabsEl.innerHTML = '';
        }
    }
}

// ---------- Day View Rendering ----------

function renderDayView() {
    const container = document.getElementById('day-view-container');
    const selected = getSelectedAthletes();

    if (selected.length === 1) {
        container.innerHTML = renderSingleAthleteDayCard(selected[0], appState.currentDayId, false);
        return;
    }

    if (appState.multiLayout === 'unified') {
        container.innerHTML = renderUnifiedCoachBoard(selected, appState.currentDayId);
    } else {
        const gridCols = selected.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-2 xl:grid-cols-2';
        container.innerHTML = `
            <div class="grid grid-cols-1 ${gridCols} gap-5 items-start">
                ${selected.map((athlete) => renderSingleAthleteDayCard(athlete, appState.currentDayId, true)).join('')}
            </div>
        `;
    }
}

function renderSingleAthleteDayCard(athlete, dayId, isCompact) {
    const stats = getAthleteDayStats(athlete, dayId);
    if (!stats.day) {
        if (!isCompact) return '';
        const color = getAthleteColor(athlete.color);
        return `
            <div class="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col justify-between gap-4">
                <div class="flex items-center justify-between gap-2">
                    <span class="px-2.5 py-0.5 rounded-full text-xs font-bold border ${color.badge} flex items-center gap-1.5">
                        <span class="w-2 h-2 rounded-full ${color.dot}"></span>
                        ${escapeHtml(athlete.name)} • ${escapeHtml(athlete.position)}
                    </span>
                    <button type="button" onclick="openAthleteModal('${athlete.id}')" class="text-xs font-semibold text-brand-400 hover:text-brand-300 transition">
                        Enable Movement Days
                    </button>
                </div>
                <p class="text-xs text-slate-400">This athletic movement day is not enabled in ${escapeHtml(athlete.name)}'s profile.</p>
            </div>
        `;
    }

    const day = stats.day;
    const color = getAthleteColor(athlete.color);
    const checkin = getCheckin(athlete.id, dayId);

    const sectionsHtml = day.sections
        .map((section, secIdx) => {
            const itemsHtml = section.items
                .map((item) => {
                    const checked = isItemCompleted(athlete.id, item.id);
                    const quickSec = item.restSec || null;
                    const quickLabel = quickSec ? (quickSec >= 60 && quickSec % 60 === 0 ? `${quickSec / 60}m` : `${quickSec}s`) : '';

                    return `
                        <div class="group flex items-start gap-3 p-3.5 rounded-2xl border transition-all ${
                            checked
                                ? 'bg-brand-950/40 border-brand-500/40'
                                : 'bg-slate-950/60 border-slate-800/90 hover:border-slate-700'
                        }">
                            <button
                                type="button"
                                onclick="toggleDrill('${athlete.id}', '${item.id}')"
                                aria-label="Mark ${escapeHtml(item.text)} ${checked ? 'incomplete' : 'complete'} for ${escapeHtml(athlete.name)}"
                                class="mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition ${
                                    checked
                                        ? 'bg-brand-500 border-brand-400 text-slate-950'
                                        : 'border-slate-700 bg-slate-900 text-transparent hover:border-brand-500/60'
                                }"
                            >
                                <i class="fa-solid fa-check text-xs"></i>
                            </button>

                            <div class="flex-1 min-w-0 cursor-pointer" onclick="toggleDrill('${athlete.id}', '${item.id}')">
                                <div class="text-sm font-medium leading-snug ${checked ? 'line-through text-slate-400' : 'text-slate-100'}">
                                    ${escapeHtml(item.text)}
                                </div>
                                <div class="flex flex-wrap items-center gap-1.5 mt-2">
                                    ${item.duration ? `<span class="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 border border-slate-800"><i class="fa-regular fa-clock mr-1 text-slate-400"></i>${escapeHtml(item.duration)}</span>` : ''}
                                    ${item.sets ? `<span class="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-900 text-emerald-300 border border-slate-800">${escapeHtml(item.sets)}</span>` : ''}
                                    ${item.reps ? `<span class="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-900 text-sky-300 border border-slate-800">${escapeHtml(item.reps)}</span>` : ''}
                                    ${item.note ? `<span class="text-[11px] font-medium px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30">${escapeHtml(item.note)}</span>` : ''}
                                </div>
                            </div>

                            <div class="flex items-center gap-1 shrink-0 no-print">
                                ${
                                    quickSec
                                        ? `<button type="button" onclick="startQuickTimerForAthlete(${quickSec}, '${athlete.id}', '${quickLabel}')" class="px-2 py-1 rounded-lg bg-brand-500/15 hover:bg-brand-500/25 text-brand-300 border border-brand-500/30 text-[11px] font-mono font-semibold transition flex items-center gap-1" title="Start ${quickLabel} timer">
                                            <i class="fa-solid fa-play text-[9px]"></i> ${quickLabel}
                                           </button>`
                                        : ''
                                }
                            </div>
                        </div>
                    `;
                })
                .join('');

            const secStats = getSectionStats(section);
            const locked = isLockedSection(section);
            return `
                <div class="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-4 space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex flex-wrap items-center gap-2 min-w-0">
                            <h3 class="text-sm font-bold text-slate-200 flex items-center gap-2">
                                <i class="fa-solid fa-dumbbell text-brand-400 text-xs"></i>
                                <span>${escapeHtml(section.title)}</span>
                            </h3>
                            <span class="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 border border-slate-800">
                                ${escapeHtml(secStats.label)}
                            </span>
                            ${
                                locked
                                    ? '<span class="no-print p-1 text-slate-500" title="Locked section (drills can still be added)"><i class="fa-solid fa-lock text-[10px]"></i></span>'
                                    : `<button type="button" onclick="openSectionModal('${athlete.id}', '${dayId}', ${secIdx})" class="no-print p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition" title="Edit section box">
                                        <i class="fa-solid fa-pen text-[11px]"></i>
                                       </button>`
                            }
                        </div>
                        <button type="button" onclick="openDrillModal('${athlete.id}', '${dayId}', ${secIdx})" class="no-print text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition">
                            <i class="fa-solid fa-plus mr-1"></i> Add Drill
                        </button>
                    </div>
                    <div class="space-y-2.5">
                        ${itemsHtml || '<div class="text-xs text-slate-500 italic py-2">No drills in this block yet.</div>'}
                    </div>
                </div>
            `;
        })
        .join('');

    const checkinCfg = getCheckinConfig(athlete);
    const checkinTitle = checkinCfg.title
        ? checkinCfg.title
        : `${athlete.name}'s ${day.name} Check-In`;
    const checkinPlaceholder = checkinCfg.notePlaceholder
        ? checkinCfg.notePlaceholder
        : `Add quick coaching or athlete note for ${day.name} (e.g. left-hand shooting felt crisp)...`;

    const kneeButtons = checkinCfg.metric1Options
        .map((opt) => {
            const valStr = String(opt);
            const active = checkin.knee !== null && checkin.knee !== undefined && String(checkin.knee) === valStr;
            return `<button type="button" onclick="setAthleteCheckin('${athlete.id}', '${dayId}', 'knee', '${escapeHtml(valStr)}')" class="min-w-[1.75rem] px-2 h-7 rounded-lg text-xs font-bold border transition ${
                active
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
            }">${escapeHtml(valStr)}</button>`;
        })
        .join('');

    const rpeButtons = checkinCfg.metric2Options
        .map((opt) => {
            const valStr = String(opt);
            const active = checkin.rpe !== null && checkin.rpe !== undefined && String(checkin.rpe) === valStr;
            return `<button type="button" onclick="setAthleteCheckin('${athlete.id}', '${dayId}', 'rpe', '${escapeHtml(valStr)}')" class="min-w-[1.75rem] px-2 h-7 rounded-lg text-xs font-bold border transition ${
                active
                    ? 'bg-brand-500/25 border-brand-400 text-brand-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
            }">${escapeHtml(valStr)}</button>`;
        })
        .join('');

    return `
        <div class="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-5">
            <!-- Day Card Header -->
            <div class="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800/80">
                <div class="space-y-1.5">
                    <div class="flex flex-wrap items-center gap-2">
                        ${
                            isCompact
                                ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold border ${color.badge} flex items-center gap-1.5">
                                    <span class="w-2 h-2 rounded-full ${color.dot}"></span>
                                    ${escapeHtml(athlete.name)} • ${escapeHtml(athlete.position)}
                                   </span>`
                                : ''
                        }
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold border ${day.badgeColor}">
                            ${escapeHtml(day.badge)}
                        </span>
                        <span class="text-xs text-slate-400">Daily Target: ${athlete.dailyCapMin || 45} Minutes</span>
                    </div>
                    <h2 class="text-xl sm:text-2xl font-extrabold text-white">
                        ${escapeHtml(day.name)}: ${escapeHtml(day.theme)}
                    </h2>
                </div>

                <div class="flex items-center gap-2.5">
                    ${
                        stats.total > 0 && stats.completed < stats.total
                            ? `<button type="button" onclick="markDayCompleteForAthlete('${athlete.id}', '${dayId}')" class="no-print px-3 py-1.5 rounded-xl bg-brand-500/15 hover:bg-brand-500/25 text-brand-300 border border-brand-500/30 text-xs font-semibold transition">
                                Complete Day
                               </button>`
                            : ''
                    }
                    <div class="px-3.5 py-2 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-2.5">
                        <div class="text-right">
                            <div class="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Day Progress</div>
                            <div class="text-xs font-bold text-white">${stats.completed} / ${stats.total} Completed</div>
                        </div>
                        <div class="w-10 h-10 rounded-full border-2 ${stats.pct === 100 ? 'border-brand-400 text-brand-300 bg-brand-500/15' : 'border-slate-700 text-slate-200'} flex items-center justify-center text-xs font-mono font-bold">
                            ${stats.pct}%
                        </div>
                    </div>
                </div>
            </div>

            <!-- Sections -->
            <div class="space-y-4">
                ${sectionsHtml}
                <div class="no-print flex justify-end">
                    <button type="button" onclick="openSectionModal('${athlete.id}', '${dayId}', -1)" class="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-950/60 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition flex items-center gap-1.5">
                        <i class="fa-solid fa-plus text-brand-400"></i> Add Section Box
                    </button>
                </div>
            </div>

            <!-- Daily Session Check-In (Editable Metrics & Live-Saving Notes) -->
            <div class="bg-slate-950/60 border border-slate-800/90 rounded-2xl p-4 space-y-3 no-print">
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <div class="text-xs font-bold text-slate-300 flex items-center gap-2">
                        <i class="fa-solid fa-notes-medical text-amber-400"></i>
                        <span>${escapeHtml(checkinTitle)}</span>
                        <button type="button" onclick="openCheckinModal('${athlete.id}')" class="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition" title="Edit check-in box">
                            <i class="fa-solid fa-pen text-[11px]"></i>
                        </button>
                    </div>
                    <div class="flex flex-wrap items-center gap-4">
                        <div class="flex items-center gap-1.5 flex-wrap">
                            <span class="text-[11px] text-slate-400">${escapeHtml(checkinCfg.metric1Label)}:</span>
                            <div class="flex items-center gap-1 flex-wrap">${kneeButtons}</div>
                        </div>
                        <div class="flex items-center gap-1.5 flex-wrap">
                            <span class="text-[11px] text-slate-400">${escapeHtml(checkinCfg.metric2Label)}:</span>
                            <div class="flex items-center gap-1 flex-wrap">${rpeButtons}</div>
                        </div>
                    </div>
                </div>
                <div class="relative">
                    <textarea
                        rows="2"
                        oninput="handleCheckinNoteInput('${athlete.id}', '${dayId}', this)"
                        onblur="flushCheckinNoteSave('${athlete.id}', '${dayId}', this)"
                        onkeydown="if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){this.blur();}"
                        placeholder="${escapeHtml(checkinPlaceholder)}"
                        class="w-full px-3 py-2 pr-16 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 resize-y min-h-[2.75rem]"
                    >${escapeHtml(checkin.note)}</textarea>
                    <span id="checkin-saved-${athlete.id}-${dayId}" class="pointer-events-none absolute right-2.5 bottom-2 text-[10px] font-semibold text-brand-400 opacity-0 transition-opacity duration-300">
                        Saved
                    </span>
                </div>
            </div>
        </div>
    `;
}

// ---------- Unified Coach Board (Multi-Athlete Matrix View) ----------

function renderUnifiedCoachBoard(selectedAthletes, dayId) {
    // Group drills across selected athletes by normalized text + section index bucket
    const rowsMap = new Map();

    selectedAthletes.forEach((athlete) => {
        const day = athlete.workoutPlan.find((d) => d.id === dayId);
        if (!day) return;

        day.sections.forEach((sec, secIdx) => {
            sec.items.forEach((item) => {
                const key = item.text.trim().toLowerCase();
                if (!rowsMap.has(key)) {
                    rowsMap.set(key, {
                        key,
                        text: item.text,
                        sectionTitle: sec.title,
                        secOrder: secIdx,
                        duration: item.duration,
                        sets: item.sets,
                        reps: item.reps,
                        note: item.note,
                        restSec: item.restSec,
                        assignments: [],
                    });
                }
                rowsMap.get(key).assignments.push({
                    athlete,
                    itemId: item.id,
                });
            });
        });
    });

    const rows = Array.from(rowsMap.values()).sort((a, b) => a.secOrder - b.secOrder);
    const dayLabel = dayId.charAt(0).toUpperCase() + dayId.slice(1);

    const rowsHtml = rows
        .map((row) => {
            const allChecked = row.assignments.every((asg) => isItemCompleted(asg.athlete.id, asg.itemId));
            const assignmentPairs = JSON.stringify(row.assignments.map((a) => [a.athlete.id, a.itemId])).replace(/"/g, '&quot;');
            const quickSec = row.restSec || null;
            const quickLabel = quickSec ? (quickSec >= 60 && quickSec % 60 === 0 ? `${quickSec / 60}m` : `${quickSec}s`) : '';

            const athletePills = row.assignments
                .map(({ athlete, itemId }) => {
                    const checked = isItemCompleted(athlete.id, itemId);
                    const color = getAthleteColor(athlete.color);
                    return `
                        <button
                            type="button"
                            onclick="toggleDrill('${athlete.id}', '${itemId}')"
                            class="px-3 py-1.5 rounded-xl border text-xs font-semibold transition flex items-center gap-1.5 ${
                                checked
                                    ? color.pillActive
                                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                            }"
                        >
                            <span class="w-2 h-2 rounded-full ${color.dot}"></span>
                            <span>${escapeHtml(athlete.name)}</span>
                            <i class="fa-solid ${checked ? 'fa-circle-check' : 'fa-circle'} text-[11px] ${checked ? '' : 'opacity-30'}"></i>
                        </button>
                    `;
                })
                .join('');

            return `
                <div class="p-4 rounded-2xl border transition ${
                    allChecked ? 'bg-brand-950/30 border-brand-500/40' : 'bg-slate-950/60 border-slate-800'
                }">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div class="space-y-1.5">
                            <div class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                                ${escapeHtml(row.sectionTitle)}
                            </div>
                            <div class="text-sm font-semibold ${allChecked ? 'line-through text-slate-400' : 'text-white'}">
                                ${escapeHtml(row.text)}
                            </div>
                            <div class="flex flex-wrap items-center gap-1.5">
                                ${row.duration ? `<span class="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">${escapeHtml(row.duration)}</span>` : ''}
                                ${row.sets ? `<span class="text-[11px] px-2 py-0.5 rounded bg-slate-900 text-emerald-300 border border-slate-800">${escapeHtml(row.sets)}</span>` : ''}
                                ${row.reps ? `<span class="text-[11px] px-2 py-0.5 rounded bg-slate-900 text-sky-300 border border-slate-800">${escapeHtml(row.reps)}</span>` : ''}
                                ${row.note ? `<span class="text-[11px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">${escapeHtml(row.note)}</span>` : ''}
                            </div>
                        </div>

                        <div class="flex flex-wrap items-center gap-2 shrink-0">
                            ${athletePills}
                            ${
                                row.assignments.length > 1
                                    ? `<button type="button" onclick="toggleGroupDrill(${assignmentPairs})" class="px-2.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                                        allChecked
                                            ? 'bg-slate-800 border-slate-700 text-slate-300'
                                            : 'bg-brand-600 hover:bg-brand-500 border-brand-500 text-white'
                                      }">
                                        ${allChecked ? 'Uncheck All' : 'All Done'}
                                      </button>`
                                    : ''
                            }
                            ${
                                quickSec
                                    ? `<button type="button" onclick="startQuickTimer(${quickSec}, 'Group ${quickLabel}')" class="px-2.5 py-1.5 rounded-xl bg-brand-500/15 hover:bg-brand-500/25 text-brand-300 border border-brand-500/30 text-xs font-mono font-semibold transition">
                                        <i class="fa-solid fa-play text-[10px] mr-1"></i>${quickLabel}
                                       </button>`
                                    : ''
                            }
                        </div>
                    </div>
                </div>
            `;
        })
        .join('');

    return `
        <div class="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                    <div class="text-xs font-bold uppercase tracking-wider text-brand-400">Coach Group Board</div>
                    <h2 class="text-xl sm:text-2xl font-extrabold text-white">${escapeHtml(dayLabel)} — Multi-Athlete Checklist</h2>
                    <p class="text-xs text-slate-400 mt-0.5">Tap individual athlete pills to check off drills, or use "All Done" for shared blocks.</p>
                </div>
                <button type="button" onclick="setMultiLayout('split')" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition">
                    <i class="fa-solid fa-columns mr-1.5"></i> Switch to Split Cards
                </button>
            </div>

            <div class="space-y-3">
                ${rowsHtml}
            </div>
        </div>
    `;
}

// ---------- Drill Toggling ----------

function toggleDrill(athleteId, itemId) {
    if (!appState.progress[athleteId]) {
        appState.progress[athleteId] = {};
    }
    const next = !appState.progress[athleteId][itemId];
    if (next) {
        appState.progress[athleteId][itemId] = true;
    } else {
        delete appState.progress[athleteId][itemId];
    }
    saveAppState(appState);
    renderAll();

    const athlete = getAthleteById(athleteId);
    showToast(next ? `${athlete ? athlete.name : 'Athlete'}: drill completed!` : 'Drill unchecked.');
}

function toggleGroupDrill(pairs) {
    const allChecked = pairs.every(([athleteId, itemId]) => isItemCompleted(athleteId, itemId));
    pairs.forEach(([athleteId, itemId]) => {
        if (!appState.progress[athleteId]) appState.progress[athleteId] = {};
        if (allChecked) {
            delete appState.progress[athleteId][itemId];
        } else {
            appState.progress[athleteId][itemId] = true;
        }
    });
    saveAppState(appState);
    renderAll();
    showToast(allChecked ? 'Unchecked drill for group.' : 'Marked complete for all selected athletes!');
}

function markDayCompleteForAthlete(athleteId, dayId) {
    const athlete = getAthleteById(athleteId);
    if (!athlete) return;
    const day = athlete.workoutPlan.find((d) => d.id === dayId);
    if (!day) return;

    if (!appState.progress[athleteId]) appState.progress[athleteId] = {};
    day.sections.forEach((sec) => {
        sec.items.forEach((item) => {
            appState.progress[athleteId][item.id] = true;
        });
    });

    saveAppState(appState);
    renderAll();
    showToast(`${athlete.name}: ${day.name} marked 100% complete!`);
}

function resetSelectedProgress() {
    const selected = getSelectedAthletes();
    const label = selected.length === 1 ? selected[0].name : `${selected.length} selected athletes`;
    if (!confirm(`Reset all weekly workout checkmarks for ${label}?`)) return;

    selected.forEach((athlete) => {
        appState.progress[athlete.id] = {};
    });
    saveAppState(appState);
    renderAll();
    showToast(`Weekly progress reset for ${label}.`);
}

function ensureCheckinEntry(athleteId, dayId) {
    if (!appState.checkins[athleteId]) appState.checkins[athleteId] = {};
    if (!appState.checkins[athleteId][dayId]) {
        appState.checkins[athleteId][dayId] = { knee: null, rpe: null, note: '' };
    }
    return appState.checkins[athleteId][dayId];
}

function normalizeCheckinOptionValue(raw) {
    if (typeof raw === 'number') return raw;
    const trimmed = String(raw).trim();
    if (trimmed !== '' && !Number.isNaN(Number(trimmed))) {
        return Number(trimmed);
    }
    return trimmed;
}

function setAthleteCheckin(athleteId, dayId, field, value) {
    const current = ensureCheckinEntry(athleteId, dayId);
    if (field === 'knee' || field === 'rpe') {
        const normalized = normalizeCheckinOptionValue(value);
        current[field] = current[field] !== null && current[field] !== undefined && String(current[field]) === String(normalized)
            ? null
            : normalized;
        saveAppState(appState);
        renderDayView();
    } else {
        current[field] = value;
        saveAppState(appState);
        showToast('Session note saved.');
    }
}

function showCheckinSavedIndicator(athleteId, dayId) {
    const badge = document.getElementById(`checkin-saved-${athleteId}-${dayId}`);
    if (!badge) return;
    badge.classList.remove('opacity-0');
    clearTimeout(badge._hideTimer);
    badge._hideTimer = setTimeout(() => {
        badge.classList.add('opacity-0');
    }, 1500);
}

function handleCheckinNoteInput(athleteId, dayId, textarea) {
    const current = ensureCheckinEntry(athleteId, dayId);
    current.note = textarea.value;
    clearTimeout(checkinSaveTimeout);
    checkinSaveTimeout = setTimeout(() => {
        saveAppState(appState);
        showCheckinSavedIndicator(athleteId, dayId);
    }, 250);
}

function flushCheckinNoteSave(athleteId, dayId, textarea) {
    clearTimeout(checkinSaveTimeout);
    const current = ensureCheckinEntry(athleteId, dayId);
    current.note = textarea.value;
    saveAppState(appState);
    showCheckinSavedIndicator(athleteId, dayId);
}

// ---------- Check-In Configuration Modal ----------

function openCheckinModal(athleteId) {
    const athlete = getAthleteById(athleteId);
    if (!athlete) return;

    const cfg = getCheckinConfig(athlete);
    document.getElementById('checkin-athlete-id').value = athlete.id;
    document.getElementById('checkin-modal-subtitle').textContent = `Customize check-in box for ${athlete.name}`;
    document.getElementById('checkin-title').value = cfg.title;
    document.getElementById('checkin-m1-label').value = cfg.metric1Label;
    document.getElementById('checkin-m1-options').value = cfg.metric1Options.join(', ');
    document.getElementById('checkin-m2-label').value = cfg.metric2Label;
    document.getElementById('checkin-m2-options').value = cfg.metric2Options.join(', ');
    document.getElementById('checkin-note-placeholder').value = cfg.notePlaceholder;
    document.getElementById('checkin-apply-all').checked = false;

    document.getElementById('checkin-modal').classList.remove('hidden');
}

function closeCheckinModal() {
    document.getElementById('checkin-modal').classList.add('hidden');
}

function parseCheckinOptions(raw) {
    return raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);
}

function saveCheckinForm(event) {
    event.preventDefault();
    const athleteId = document.getElementById('checkin-athlete-id').value;
    const athlete = getAthleteById(athleteId);
    if (!athlete) return;

    const m1Options = parseCheckinOptions(document.getElementById('checkin-m1-options').value);
    const m2Options = parseCheckinOptions(document.getElementById('checkin-m2-options').value);
    if (m1Options.length === 0 || m2Options.length === 0) {
        showToast('Please enter at least one option for each metric.', true);
        return;
    }

    const nextConfig = {
        title: document.getElementById('checkin-title').value.trim(),
        metric1Label: document.getElementById('checkin-m1-label').value.trim() || DEFAULT_CHECKIN_CONFIG.metric1Label,
        metric1Options: m1Options,
        metric2Label: document.getElementById('checkin-m2-label').value.trim() || DEFAULT_CHECKIN_CONFIG.metric2Label,
        metric2Options: m2Options,
        notePlaceholder: document.getElementById('checkin-note-placeholder').value.trim(),
    };

    const applyAll = document.getElementById('checkin-apply-all').checked;
    if (applyAll) {
        appState.athletes.forEach((a) => {
            a.checkinConfig = deepClone(nextConfig);
        });
        showToast('Updated check-in box for all athletes.');
    } else {
        athlete.checkinConfig = nextConfig;
        showToast(`Updated check-in box for ${athlete.name}.`);
    }

    saveAppState(appState);
    closeCheckinModal();
    renderDayView();
}

function resetCheckinConfigToDefault() {
    document.getElementById('checkin-title').value = DEFAULT_CHECKIN_CONFIG.title;
    document.getElementById('checkin-m1-label').value = DEFAULT_CHECKIN_CONFIG.metric1Label;
    document.getElementById('checkin-m1-options').value = DEFAULT_CHECKIN_CONFIG.metric1Options.join(', ');
    document.getElementById('checkin-m2-label').value = DEFAULT_CHECKIN_CONFIG.metric2Label;
    document.getElementById('checkin-m2-options').value = DEFAULT_CHECKIN_CONFIG.metric2Options.join(', ');
    document.getElementById('checkin-note-placeholder').value = DEFAULT_CHECKIN_CONFIG.notePlaceholder;
}

// ---------- Team Overview / Analytics ----------

function renderTeamOverview() {
    const view = document.getElementById('overview-view');
    const selectedSet = new Set(appState.selectedAthleteIds);
    const overviewDayIds = getOrderedDayIdsForAthletes(appState.athletes);

    const dayHeaders = overviewDayIds
        .map((dayId) => {
            const idx = ATHLETIC_DAY_IDS.indexOf(dayId);
            const label = idx !== -1 ? `M${idx + 1}` : dayId.charAt(0).toUpperCase() + dayId.slice(1, 3);
            return `<th class="pb-3 px-2 text-center font-bold ${idx !== -1 ? 'text-amber-400' : ''}">${label}</th>`;
        })
        .join('');

    const rowsHtml = appState.athletes
        .map((athlete) => {
            const color = getAthleteColor(athlete.color);
            const week = getAthleteWeekStats(athlete);
            const isSelected = selectedSet.has(athlete.id);

            const dayCells = overviewDayIds.map((dayId) => {
                const st = getAthleteDayStats(athlete, dayId);
                if (!st.day) {
                    return `<td class="px-2 py-2.5 text-center text-xs font-mono text-slate-600">—</td>`;
                }
                let cellBg = 'bg-slate-950 text-slate-500 border-slate-800';
                if (st.pct === 100) cellBg = 'bg-brand-500/25 text-brand-300 border-brand-500/40';
                else if (st.pct > 0) cellBg = 'bg-amber-500/15 text-amber-300 border-amber-500/30';

                return `
                    <td class="px-2 py-2.5 text-center">
                        <button onclick="jumpToAthleteDay('${athlete.id}', '${dayId}')" class="w-full py-1.5 rounded-lg border text-xs font-mono font-bold transition hover:brightness-110 ${cellBg}" title="Open ${escapeHtml(athlete.name)}'s ${st.day.name}">
                            ${st.pct}%
                        </button>
                    </td>
                `;
            }).join('');

            // Average Knee Feel & RPE across logged days
            const logs = Object.values(appState.checkins[athlete.id] || {});
            const knees = logs.map((l) => l.knee).filter((v) => typeof v === 'number');
            const rpes = logs.map((l) => l.rpe).filter((v) => typeof v === 'number');
            const avgKnee = knees.length ? (knees.reduce((a, b) => a + b, 0) / knees.length).toFixed(1) : '—';
            const avgRpe = rpes.length ? (rpes.reduce((a, b) => a + b, 0) / rpes.length).toFixed(1) : '—';

            return `
                <tr class="border-t border-slate-800/80 hover:bg-slate-950/40 transition">
                    <td class="py-3 pr-3">
                        <div class="flex items-center gap-2.5">
                            <span class="w-2.5 h-2.5 rounded-full ${color.dot} shrink-0"></span>
                            <div>
                                <div class="font-bold text-sm text-white flex items-center gap-2">
                                    ${escapeHtml(athlete.name)}
                                    ${isSelected ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-brand-500/20 text-brand-300 border border-brand-500/30">Active</span>' : ''}
                                </div>
                                <div class="text-[11px] text-slate-400">${escapeHtml(athlete.position)} • ${week.completed}/${week.total} drills</div>
                            </div>
                        </div>
                    </td>
                    ${dayCells}
                    <td class="px-3 py-2.5 text-center font-mono text-xs text-amber-300">${avgKnee}</td>
                    <td class="px-3 py-2.5 text-center font-mono text-xs text-sky-300">${avgRpe}</td>
                    <td class="pl-3 py-2.5 text-right">
                        <div class="inline-flex items-center gap-2">
                            <div class="w-16 h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800 hidden sm:block">
                                <div class="${color.bar} h-full" style="width: ${week.pct}%"></div>
                            </div>
                            <span class="font-mono font-bold text-sm ${color.text}">${week.pct}%</span>
                        </div>
                    </td>
                </tr>
            `;
        })
        .join('');

    view.innerHTML = `
        <div class="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 class="text-xl font-extrabold text-white">Roster Weekly Heatmap &amp; Readiness</h2>
                    <p class="text-xs text-slate-400 mt-0.5">Click any day percentage cell to jump directly into that athlete's session.</p>
                </div>
                <button onclick="switchWorkspaceView('workouts')" class="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold transition">
                    <i class="fa-solid fa-arrow-left mr-1.5"></i> Back to Workouts
                </button>
            </div>

            <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse min-w-[640px]">
                    <thead>
                        <tr class="text-[11px] uppercase tracking-wider text-slate-400">
                            <th class="pb-3 pr-3 font-bold">Athlete</th>
                            ${dayHeaders}
                            <th class="pb-3 px-3 text-center font-bold">Avg Knee</th>
                            <th class="pb-3 px-3 text-center font-bold">Avg RPE</th>
                            <th class="pb-3 pl-3 text-right font-bold">Week</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function jumpToAthleteDay(athleteId, dayId) {
    appState.selectedAthleteIds = [athleteId];
    appState.currentDayId = dayId;
    appState.workspaceView = 'workouts';
    saveAppState(appState);
    renderAll();
}

// ---------- Athlete CRUD Modal ----------

function renderColorPicker() {
    const picker = document.getElementById('athlete-color-picker');
    picker.innerHTML = Object.entries(ATHLETE_COLORS)
        .map(([key, cfg]) => {
            const active = formSelectedColor === key;
            return `
                <button type="button" onclick="selectFormColor('${key}')" class="px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${
                    active ? `${cfg.ring} text-white` : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }">
                    <span class="w-2.5 h-2.5 rounded-full ${cfg.dot}"></span>
                    ${cfg.label}
                </button>
            `;
        })
        .join('');
}

function selectFormColor(key) {
    formSelectedColor = key;
    renderColorPicker();
}

function toggleAthleticMovementOptions() {
    const checkbox = document.getElementById('athlete-athletic-enabled');
    const optionsWrap = document.getElementById('athlete-athletic-options');
    if (!checkbox || !optionsWrap) return;
    optionsWrap.classList.toggle('hidden', !checkbox.checked);
}

function openAthleteModal(athleteId = null) {
    const modal = document.getElementById('athlete-modal');
    const title = document.getElementById('athlete-modal-title');
    const deleteBtn = document.getElementById('delete-athlete-btn');
    const templateWrap = document.getElementById('athlete-template-wrapper');
    const athleticCheckbox = document.getElementById('athlete-athletic-enabled');
    const athleticDaysSelect = document.getElementById('athlete-athletic-days');

    if (athleteId) {
        const athlete = getAthleteById(athleteId);
        if (!athlete) return;
        title.textContent = `Edit ${athlete.name}`;
        document.getElementById('athlete-form-id').value = athlete.id;
        document.getElementById('athlete-name').value = athlete.name;
        document.getElementById('athlete-nickname').value = athlete.nickname || '';
        document.getElementById('athlete-position').value = athlete.position || 'Attack';
        document.getElementById('athlete-cap').value = athlete.dailyCapMin || 45;
        document.getElementById('athlete-plan-title').value = athlete.planTitle || '';
        document.getElementById('athlete-focus').value = athlete.focus || '';
        formSelectedColor = athlete.color || 'emerald';
        templateWrap.classList.add('hidden');
        const hasMovementDays = Boolean(
            (athlete.athleticMovement && athlete.athleticMovement.enabled) ||
            athlete.workoutPlan.some((d) => d.isAthleticMovement || ATHLETIC_DAY_IDS.includes(d.id))
        );
        const movementCount = (athlete.athleticMovement && athlete.athleticMovement.days === 4) ||
            athlete.workoutPlan.some((d) => d.id === 'am_day3' || d.id === 'am_day4')
            ? '4'
            : '2';
        if (athleticCheckbox) athleticCheckbox.checked = hasMovementDays;
        if (athleticDaysSelect) athleticDaysSelect.value = movementCount;
        if (appState.athletes.length > 1) {
            deleteBtn.classList.remove('hidden');
        } else {
            deleteBtn.classList.add('hidden');
        }
    } else {
        title.textContent = 'Add Athlete';
        document.getElementById('athlete-form-id').value = '';
        document.getElementById('athlete-form').reset();
        document.getElementById('athlete-cap').value = 45;
        formSelectedColor = 'emerald';
        if (athleticCheckbox) athleticCheckbox.checked = false;
        if (athleticDaysSelect) athleticDaysSelect.value = '2';
        templateWrap.classList.remove('hidden');
        deleteBtn.classList.add('hidden');
    }

    toggleAthleticMovementOptions();
    renderColorPicker();
    modal.classList.remove('hidden');
}

function closeAthleteModal() {
    document.getElementById('athlete-modal').classList.add('hidden');
}

function saveAthleteForm(event) {
    event.preventDefault();
    const id = document.getElementById('athlete-form-id').value;
    const name = document.getElementById('athlete-name').value.trim();
    if (!name) return;

    const nickname = document.getElementById('athlete-nickname').value.trim();
    const position = document.getElementById('athlete-position').value;
    const dailyCapMin = Math.max(15, Math.min(120, parseInt(document.getElementById('athlete-cap').value, 10) || 45));
    const planTitle = document.getElementById('athlete-plan-title').value.trim() || `${name}'s ${position} Dev Plan`;
    const focus = document.getElementById('athlete-focus').value.trim() || 'Stickwork, Conditioning & Knee Care';
    const templateKey = document.getElementById('athlete-template').value;
    const athleticEnabled = Boolean(document.getElementById('athlete-athletic-enabled')?.checked);
    const athleticDays = parseInt(document.getElementById('athlete-athletic-days')?.value, 10) === 4 ? 4 : 2;

    if (id) {
        const athlete = getAthleteById(id);
        if (athlete) {
            athlete.name = name;
            athlete.nickname = nickname;
            athlete.position = position;
            athlete.dailyCapMin = dailyCapMin;
            athlete.planTitle = planTitle;
            athlete.focus = focus;
            athlete.color = formSelectedColor;
            syncAthleteAthleticMovementDays(athlete, athleticEnabled, athleticDays);
        }
        showToast(`Updated ${name}'s profile.`);
    } else {
        const newId = `ath_${Date.now().toString(36)}`;
        const newAthlete = {
            id: newId,
            name,
            nickname,
            position,
            planTitle,
            focus,
            dailyCapMin,
            color: formSelectedColor,
            isOriginal: false,
            workoutPlan: getPlanTemplateByKey(templateKey),
        };
        syncAthleteAthleticMovementDays(newAthlete, athleticEnabled, athleticDays);
        appState.athletes.push(newAthlete);
        appState.selectedAthleteIds.push(newId);
        showToast(`Added ${name} and selected for training!`);
    }

    saveAppState(appState);
    closeAthleteModal();
    renderAll();
}

function deleteEditingAthlete() {
    const id = document.getElementById('athlete-form-id').value;
    if (!id || appState.athletes.length <= 1) return;
    const athlete = getAthleteById(id);
    if (!athlete) return;

    if (!confirm(`Remove ${athlete.name} and their saved workout progress?`)) return;

    appState.athletes = appState.athletes.filter((a) => a.id !== id);
    appState.selectedAthleteIds = appState.selectedAthleteIds.filter((sid) => sid !== id);
    if (appState.selectedAthleteIds.length === 0) {
        appState.selectedAthleteIds = [appState.athletes[0].id];
    }
    delete appState.progress[id];
    delete appState.checkins[id];

    saveAppState(appState);
    closeAthleteModal();
    renderAll();
    showToast(`Removed ${athlete.name}.`);
}

// ---------- Section Box CRUD Modal ----------

function isLockedSection(section) {
    const title = stripSectionMinutesPrefix(section && section.title ? section.title : '').toLowerCase();
    return title === 'plyometrics & dynamic prep' || title === 'stretching & cool-down';
}

function populateSectionDbSelect(selectedTitle = '') {
    const selectEl = document.getElementById('section-title-select');
    if (!selectEl) return;

    const blocks = typeof DrillsDB !== 'undefined' ? DrillsDB.getBlocksForPosition('ALL') : [];
    const uniqueBlocks = Array.from(
        new Set(blocks.map((b) => stripSectionMinutesPrefix(b)).filter((b) => b && !isLockedSection({ title: b })))
    );

    selectEl.innerHTML = [
        '<option value="">-- Select a section from database --</option>',
        ...uniqueBlocks.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`),
    ].join('');

    const cleanSelected = stripSectionMinutesPrefix(selectedTitle || '');
    const exactMatch = uniqueBlocks.find((b) => b === cleanSelected)
        || uniqueBlocks.find((b) => b.toLowerCase() === cleanSelected.toLowerCase());
    selectEl.value = exactMatch || '';
}

async function syncSectionDbOptions() {
    if (typeof DrillsDB === 'undefined') return;
    const btn = document.getElementById('section-db-sync-btn');
    const selectEl = document.getElementById('section-title-select');
    const hintEl = document.getElementById('section-db-hint');
    const currentVal = selectEl ? selectEl.value : '';

    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Syncing...';
    }

    const res = await DrillsDB.syncFromGoogleSheets();
    renderDrillDbStatus();
    populateSectionDbSelect(currentVal);

    if (hintEl) {
        if (!res.ok && res.error) {
            hintEl.textContent = `Live Sheet sync note: ${res.error}`;
            hintEl.classList.remove('hidden');
        } else {
            hintEl.classList.add('hidden');
        }
    }

    if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-rotate"></i> Sync Sheet';
    }

    if (res.ok) {
        showToast(`Synced sections from Google Sheets (${res.count} drills).`);
    } else {
        showToast(res.error || 'Could not reach live Sheet; using cached drills DB.', true);
    }
}

function openSectionModal(athleteId, dayId, sectionIdx = -1) {
    const athlete = getAthleteById(athleteId);
    if (!athlete) return;
    const day = athlete.workoutPlan.find((d) => d.id === dayId);
    if (!day) return;

    document.getElementById('section-athlete-id').value = athleteId;
    document.getElementById('section-day-id').value = dayId;
    document.getElementById('section-idx').value = sectionIdx;

    const titleEl = document.getElementById('section-modal-title');
    const subtitleEl = document.getElementById('section-modal-subtitle');
    const selectEl = document.getElementById('section-title-select');
    const deleteBtn = document.getElementById('delete-section-btn');

    if (sectionIdx >= 0 && day.sections[sectionIdx]) {
        const section = day.sections[sectionIdx];
        if (isLockedSection(section)) {
            showToast('This section is locked; only its drills can be edited.', true);
            return;
        }
        titleEl.textContent = 'Edit Section Box';
        subtitleEl.textContent = `${athlete.name} • ${day.name}`;
        populateSectionDbSelect(section.title || '');
        if (day.sections.length > 1) {
            deleteBtn.classList.remove('hidden');
        } else {
            deleteBtn.classList.add('hidden');
        }
    } else {
        titleEl.textContent = 'Add Section Box';
        subtitleEl.textContent = `${athlete.name} • ${day.name}`;
        populateSectionDbSelect('');
        deleteBtn.classList.add('hidden');
    }

    document.getElementById('section-modal').classList.remove('hidden');
    setTimeout(() => selectEl.focus(), 50);
}

function closeSectionModal() {
    document.getElementById('section-modal').classList.add('hidden');
}

function saveSectionForm(event) {
    event.preventDefault();
    const athleteId = document.getElementById('section-athlete-id').value;
    const dayId = document.getElementById('section-day-id').value;
    const sectionIdx = parseInt(document.getElementById('section-idx').value, 10);
    const title = stripSectionMinutesPrefix(document.getElementById('section-title-select').value.trim());

    if (!title) return;
    const athlete = getAthleteById(athleteId);
    if (!athlete) return;
    const day = athlete.workoutPlan.find((d) => d.id === dayId);
    if (!day) return;

    if (sectionIdx >= 0 && day.sections[sectionIdx]) {
        if (isLockedSection(day.sections[sectionIdx])) {
            showToast('This section is locked; only its drills can be edited.', true);
            closeSectionModal();
            return;
        }
        day.sections[sectionIdx].title = title;
        showToast('Section box updated.');
    } else {
        const lastSec = day.sections[day.sections.length - 1];
        const lastTitle = lastSec ? stripSectionMinutesPrefix(lastSec.title).toLowerCase() : '';
        if (lastTitle === 'stretching & cool-down') {
            day.sections.splice(day.sections.length - 1, 0, { title, items: [] });
        } else {
            day.sections.push({ title, items: [] });
        }
        showToast('New section box added.');
    }

    saveAppState(appState);
    closeSectionModal();
    renderAll();
}

function deleteEditingSection() {
    const athleteId = document.getElementById('section-athlete-id').value;
    const dayId = document.getElementById('section-day-id').value;
    const sectionIdx = parseInt(document.getElementById('section-idx').value, 10);

    const athlete = getAthleteById(athleteId);
    if (!athlete) return;
    const day = athlete.workoutPlan.find((d) => d.id === dayId);
    if (!day || !day.sections[sectionIdx] || day.sections.length <= 1) return;

    const section = day.sections[sectionIdx];
    if (isLockedSection(section)) {
        showToast('This section is locked and cannot be deleted.', true);
        return;
    }
    if (!confirm(`Delete "${section.title}" and its ${section.items.length} drill(s)?`)) return;

    if (appState.progress[athleteId]) {
        section.items.forEach((item) => {
            delete appState.progress[athleteId][item.id];
        });
    }
    day.sections.splice(sectionIdx, 1);

    saveAppState(appState);
    closeSectionModal();
    renderAll();
    showToast('Section box removed.');
}

// ---------- Drill CRUD Modal & Drills Database ----------

let currentDbFilteredDrills = [];

function renderDrillDbStatus() {
    if (typeof DrillsDB === 'undefined') return;
    const meta = DrillsDB.getMeta();
    const badge = document.getElementById('drill-db-status-badge');
    const hint = document.getElementById('drill-db-hint');
    const link = document.getElementById('drill-db-open-link');

    if (link) {
        link.href = DrillsDB.getSheetUrl();
    }

    if (badge) {
        if (meta.source === 'google_sheets') {
            badge.textContent = `Google Sheets (${meta.count})`;
            badge.className = 'text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
        } else {
            badge.textContent = `App DB (${meta.count})`;
            badge.className = 'text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700';
        }
    }

    if (hint) {
        if (meta.lastError) {
            hint.textContent = `Live Sheet sync note: ${meta.lastError} Using built-in drills database.`;
            hint.classList.remove('hidden');
        } else {
            hint.classList.add('hidden');
        }
    }
}

function populateDrillDbPositions(defaultPosition) {
    const posSelect = document.getElementById('drill-db-position');
    if (!posSelect || typeof DrillsDB === 'undefined') return;

    const positions = DrillsDB.getPositions();
    posSelect.innerHTML = [
        '<option value="ALL">All Positions</option>',
        ...positions.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`),
    ].join('');

    if (defaultPosition && positions.includes(defaultPosition)) {
        posSelect.value = defaultPosition;
    } else {
        posSelect.value = 'ALL';
    }
}

function populateDrillDbBlocks(preferredBlockTitle = '') {
    const posSelect = document.getElementById('drill-db-position');
    const blockSelect = document.getElementById('drill-db-block');
    if (!posSelect || !blockSelect || typeof DrillsDB === 'undefined') return;

    const blocks = DrillsDB.getBlocksForPosition(posSelect.value);
    blockSelect.innerHTML = [
        '<option value="ALL">All Blocks / Sections</option>',
        ...blocks.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`),
    ].join('');

    if (preferredBlockTitle && blocks.includes(preferredBlockTitle)) {
        blockSelect.value = preferredBlockTitle;
    } else {
        blockSelect.value = 'ALL';
    }
}

function populateDrillDbOptions() {
    const posSelect = document.getElementById('drill-db-position');
    const blockSelect = document.getElementById('drill-db-block');
    const drillSelect = document.getElementById('drill-db-select');
    const countEl = document.getElementById('drill-db-count');
    if (!posSelect || !blockSelect || !drillSelect || typeof DrillsDB === 'undefined') return;

    currentDbFilteredDrills = DrillsDB.getDrills({
        position: posSelect.value,
        block: blockSelect.value,
    });

    if (countEl) {
        countEl.textContent = `(${currentDbFilteredDrills.length} option${currentDbFilteredDrills.length === 1 ? '' : 's'})`;
    }

    drillSelect.innerHTML = [
        '<option value="">-- Choose a drill to auto-fill below --</option>',
        ...currentDbFilteredDrills.map((d, idx) => `<option value="${idx}">${escapeHtml(d.text)}</option>`),
    ].join('');
}

function onDrillDbPositionChange() {
    populateDrillDbBlocks();
    populateDrillDbOptions();
}

function onDrillDbBlockChange() {
    populateDrillDbOptions();
}

function applySelectedDbDrill(idxStr) {
    if (idxStr === '') return;
    const idx = parseInt(idxStr, 10);
    const drill = currentDbFilteredDrills[idx];
    if (!drill) return;

    document.getElementById('drill-text').value = drill.text || '';
    const setsStr = (drill.sets || '').trim();
    const repsStr = (drill.reps || '').trim();
    let combinedReps = setsStr || repsStr;
    if (setsStr && repsStr) {
        if (setsStr === '1') {
            combinedReps = repsStr;
        } else if (/^\d+$/.test(setsStr)) {
            combinedReps = `${setsStr} sets × ${repsStr}`;
        } else {
            combinedReps = `${setsStr} × ${repsStr}`;
        }
    }
    document.getElementById('drill-reps').value = combinedReps;
    document.getElementById('drill-duration').value = drill.duration || '';
    document.getElementById('drill-rest').value = drill.restSec || '';
    document.getElementById('drill-note').value = drill.note || '';
}

async function syncDrillsDatabase() {
    if (typeof DrillsDB === 'undefined') return;
    const btn = document.getElementById('drill-db-sync-btn');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Syncing...';
    }

    const res = await DrillsDB.syncFromGoogleSheets();
    renderDrillDbStatus();

    const currentPos = document.getElementById('drill-db-position')?.value || 'ALL';
    const currentBlock = document.getElementById('drill-db-block')?.value || 'ALL';
    populateDrillDbPositions(currentPos);
    populateDrillDbBlocks(currentBlock);
    populateDrillDbOptions();

    if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-rotate"></i> Sync Sheet';
    }

    if (res.ok) {
        showToast(`Synced ${res.count} drills from Google Sheets!`);
    } else {
        showToast('Could not reach live Sheet; using built-in drills DB.', true);
    }
}

function openDrillModal(athleteId, dayId, sectionIdx) {
    const athlete = getAthleteById(athleteId);
    if (!athlete) return;
    const day = athlete.workoutPlan.find((d) => d.id === dayId);
    if (!day || !day.sections[sectionIdx]) return;

    const section = day.sections[sectionIdx];
    document.getElementById('drill-athlete-id').value = athleteId;
    document.getElementById('drill-day-id').value = dayId;
    document.getElementById('drill-section-idx').value = sectionIdx;
    document.getElementById('drill-modal-subtitle').textContent = `${athlete.name} • ${day.name} • ${section.title}`;
    document.getElementById('drill-modal-title').textContent = 'Add Drill';
    document.getElementById('drill-form').reset();

    renderDrillDbStatus();
    const defaultPos = day.isAthleticMovement ? 'All Positions' : athlete.position;
    populateDrillDbPositions(defaultPos);
    populateDrillDbBlocks(section.title);
    populateDrillDbOptions();

    document.getElementById('drill-modal').classList.remove('hidden');
}

function closeDrillModal() {
    document.getElementById('drill-modal').classList.add('hidden');
}

function saveDrillForm(event) {
    event.preventDefault();
    const athleteId = document.getElementById('drill-athlete-id').value;
    const dayId = document.getElementById('drill-day-id').value;
    const sectionIdx = parseInt(document.getElementById('drill-section-idx').value, 10);

    const athlete = getAthleteById(athleteId);
    if (!athlete) return;
    const day = athlete.workoutPlan.find((d) => d.id === dayId);
    if (!day || !day.sections[sectionIdx]) return;

    const text = document.getElementById('drill-text').value.trim();
    if (!text) return;
    const repsOrSets = document.getElementById('drill-reps').value.trim();
    const duration = document.getElementById('drill-duration').value.trim();
    const restVal = parseInt(document.getElementById('drill-rest').value, 10);
    const note = document.getElementById('drill-note').value.trim();

    const payload = {
        id: `custom_${Date.now().toString(36)}`,
        text,
    };
    if (repsOrSets) {
        if (repsOrSets.toLowerCase().includes('set')) payload.sets = repsOrSets;
        else payload.reps = repsOrSets;
    }
    if (duration) payload.duration = duration;
    if (restVal > 0) payload.restSec = restVal;
    if (note) payload.note = note;

    day.sections[sectionIdx].items.push(payload);
    showToast('New drill added.');

    saveAppState(appState);
    closeDrillModal();
    renderAll();
}

// ---------- Warm-Up Modal ----------

let isWarmUpEditMode = false;
let warmUpDraft = null;

function getWarmUpGuide() {
    if (!appState.warmUpGuide) {
        appState.warmUpGuide = getDefaultWarmUpGuide();
    }
    return appState.warmUpGuide;
}

function openKneeGuide() {
    isWarmUpEditMode = false;
    warmUpDraft = null;
    renderWarmUpModal();
    document.getElementById('knee-guide-modal').classList.remove('hidden');
}

function closeKneeGuide() {
    isWarmUpEditMode = false;
    warmUpDraft = null;
    document.getElementById('knee-guide-modal').classList.add('hidden');
}

function toggleWarmUpEditMode() {
    if (isWarmUpEditMode) {
        isWarmUpEditMode = false;
        warmUpDraft = null;
    } else {
        isWarmUpEditMode = true;
        warmUpDraft = deepClone(getWarmUpGuide());
    }
    renderWarmUpModal();
}

function renderWarmUpItemsList(items, isPre) {
    if (!items || items.length === 0) {
        return '<p class="text-xs text-slate-500 italic">No exercises added yet.</p>';
    }
    return `
        <ul class="space-y-3">
            ${items
                .map((item) => {
                    const leading = item.badge
                        ? `<span class="bg-brand-500/20 text-brand-300 font-mono text-xs px-2 py-0.5 rounded mt-0.5 shrink-0">${escapeHtml(item.badge)}</span>`
                        : isPre
                            ? '<i class="fa-solid fa-fire text-amber-400/80 mt-1 shrink-0"></i>'
                            : '<i class="fa-solid fa-circle-check text-brand-500 mt-1 shrink-0"></i>';
                    const detailHtml = item.detail ? ` <span class="text-slate-300">${escapeHtml(item.detail)}</span>` : '';
                    return `
                        <li class="flex items-start gap-3">
                            ${leading}
                            <div><strong class="text-white">${escapeHtml(item.title)}</strong>${detailHtml}</div>
                        </li>
                    `;
                })
                .join('')}
        </ul>
    `;
}

function renderWarmUpEditRows(items, sectionKey) {
    if (!items || items.length === 0) {
        return '<p class="text-xs text-slate-500 italic py-2">No exercises yet. Click "+ Add Exercise" below.</p>';
    }
    return items
        .map(
            (item, idx) => `
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                <div class="sm:col-span-2">
                    <input type="text" value="${escapeHtml(item.badge)}" maxlength="16" placeholder="${sectionKey === 'preItems' ? '0-3m' : 'Tag (opt)'}"
                        oninput="updateWarmUpDraftItem('${sectionKey}', ${idx}, 'badge', this.value)"
                        aria-label="Time or tag"
                        class="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white font-mono focus:outline-none focus:border-brand-500">
                </div>
                <div class="sm:col-span-5">
                    <input type="text" value="${escapeHtml(item.title)}" required maxlength="80" placeholder="Exercise name *"
                        oninput="updateWarmUpDraftItem('${sectionKey}', ${idx}, 'title', this.value)"
                        aria-label="Exercise name"
                        class="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-brand-500">
                </div>
                <div class="sm:col-span-4">
                    <input type="text" value="${escapeHtml(item.detail)}" maxlength="100" placeholder="Reps / hold / notes"
                        oninput="updateWarmUpDraftItem('${sectionKey}', ${idx}, 'detail', this.value)"
                        aria-label="Exercise details"
                        class="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-brand-500">
                </div>
                <div class="sm:col-span-1 flex justify-end">
                    <button type="button" onclick="removeWarmUpDraftItem('${sectionKey}', ${idx})" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition" title="Remove exercise" aria-label="Remove exercise">
                        <i class="fa-solid fa-trash-can text-xs"></i>
                    </button>
                </div>
            </div>
        `
        )
        .join('');
}

function renderWarmUpModal() {
    const guide = getWarmUpGuide();
    const titleEl = document.getElementById('knee-guide-title');
    const subtitleEl = document.getElementById('knee-guide-subtitle');
    const toggleBtn = document.getElementById('warmup-edit-toggle-btn');
    const bodyEl = document.getElementById('knee-guide-body');
    const footerEl = document.getElementById('knee-guide-footer');

    if (!titleEl || !subtitleEl || !toggleBtn || !bodyEl || !footerEl) return;

    titleEl.textContent = guide.title;
    subtitleEl.textContent = guide.subtitle || '';
    subtitleEl.classList.toggle('hidden', !guide.subtitle);

    if (!isWarmUpEditMode) {
        toggleBtn.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Edit';
        toggleBtn.className = 'px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition flex items-center gap-1.5';

        const preSec = guide.preTimerMinutes * 60;
        const postSec = guide.postTimerMinutes * 60;

        bodyEl.innerHTML = `
            <div class="bg-slate-950/60 p-5 rounded-2xl border border-slate-800/80">
                <div class="flex items-center justify-between gap-3 mb-3 flex-wrap">
                    <h3 class="text-brand-400 font-bold text-base flex items-center gap-2">
                        <i class="fa-solid fa-fire text-amber-400"></i> ${escapeHtml(guide.preTitle)}
                    </h3>
                    <button type="button" onclick="startQuickTimer(${preSec}, '${escapeHtml(guide.preTitle)}')" class="px-3 py-1 rounded-lg bg-brand-500/15 hover:bg-brand-500/25 text-brand-300 border border-brand-500/30 text-xs font-semibold transition flex items-center gap-1.5">
                        <i class="fa-solid fa-play"></i> Start ${guide.preTimerMinutes}m Timer
                    </button>
                </div>
                ${renderWarmUpItemsList(guide.preItems, true)}
            </div>

            <div class="bg-slate-950/60 p-5 rounded-2xl border border-slate-800/80">
                <div class="flex items-center justify-between gap-3 mb-3 flex-wrap">
                    <h3 class="text-brand-400 font-bold text-base flex items-center gap-2">
                        <i class="fa-solid fa-snowflake text-sky-400"></i> ${escapeHtml(guide.postTitle)}
                    </h3>
                    <button type="button" onclick="startQuickTimer(${postSec}, '${escapeHtml(guide.postTitle)}')" class="px-3 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-xs font-semibold transition flex items-center gap-1.5">
                        <i class="fa-solid fa-play"></i> Start ${guide.postTimerMinutes}m Timer
                    </button>
                </div>
                ${renderWarmUpItemsList(guide.postItems, false)}
            </div>
        `;

        footerEl.className = 'p-4 border-t border-slate-800 bg-slate-900/50 flex justify-end';
        footerEl.innerHTML = `
            <button type="button" onclick="closeKneeGuide()" class="bg-slate-800 hover:bg-slate-700 text-white font-semibold px-5 py-2.5 rounded-xl transition text-sm">
                Got it
            </button>
        `;
        return;
    }

    const draft = warmUpDraft || deepClone(guide);
    warmUpDraft = draft;

    toggleBtn.innerHTML = '<i class="fa-solid fa-eye"></i> Preview';
    toggleBtn.className = 'px-3 py-1.5 rounded-lg bg-brand-500/20 hover:bg-brand-500/30 text-brand-300 border border-brand-500/30 text-xs font-semibold transition flex items-center gap-1.5';

    bodyEl.innerHTML = `
        <form id="warmup-edit-form" onsubmit="saveWarmUpForm(event)" class="space-y-5">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label for="warmup-title-input" class="block text-xs font-semibold text-slate-300 mb-1.5">Box Title *</label>
                    <input id="warmup-title-input" type="text" required maxlength="60" value="${escapeHtml(draft.title)}"
                        oninput="warmUpDraft.title = this.value"
                        class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-brand-500">
                </div>
                <div>
                    <label for="warmup-subtitle-input" class="block text-xs font-semibold text-slate-300 mb-1.5">Subtitle</label>
                    <input id="warmup-subtitle-input" type="text" maxlength="100" value="${escapeHtml(draft.subtitle)}"
                        oninput="warmUpDraft.subtitle = this.value"
                        placeholder="Optional subtitle"
                        class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-brand-500">
                </div>
            </div>

            <!-- Pre-Workout Section -->
            <div class="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 space-y-3">
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div class="sm:col-span-8">
                        <label for="warmup-pre-title" class="block text-xs font-semibold text-amber-300 mb-1">Pre-Workout Section Title *</label>
                        <input id="warmup-pre-title" type="text" required maxlength="60" value="${escapeHtml(draft.preTitle)}"
                            oninput="warmUpDraft.preTitle = this.value"
                            class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-brand-500">
                    </div>
                    <div class="sm:col-span-4">
                        <label for="warmup-pre-mins" class="block text-xs font-semibold text-amber-300 mb-1">Timer (mins) *</label>
                        <input id="warmup-pre-mins" type="number" min="1" max="120" required value="${draft.preTimerMinutes}"
                            oninput="warmUpDraft.preTimerMinutes = Math.max(1, parseInt(this.value, 10) || 1)"
                            class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono focus:outline-none focus:border-brand-500">
                    </div>
                </div>

                <div class="space-y-2">
                    ${renderWarmUpEditRows(draft.preItems, 'preItems')}
                </div>

                <button type="button" onclick="addWarmUpDraftItem('preItems')" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-brand-300 border border-slate-700 text-xs font-semibold transition flex items-center gap-1.5">
                    <i class="fa-solid fa-plus"></i> Add Pre-Workout Exercise
                </button>
            </div>

            <!-- Post-Workout Section -->
            <div class="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 space-y-3">
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div class="sm:col-span-8">
                        <label for="warmup-post-title" class="block text-xs font-semibold text-sky-300 mb-1">Post-Workout Section Title *</label>
                        <input id="warmup-post-title" type="text" required maxlength="60" value="${escapeHtml(draft.postTitle)}"
                            oninput="warmUpDraft.postTitle = this.value"
                            class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-brand-500">
                    </div>
                    <div class="sm:col-span-4">
                        <label for="warmup-post-mins" class="block text-xs font-semibold text-sky-300 mb-1">Timer (mins) *</label>
                        <input id="warmup-post-mins" type="number" min="1" max="120" required value="${draft.postTimerMinutes}"
                            oninput="warmUpDraft.postTimerMinutes = Math.max(1, parseInt(this.value, 10) || 1)"
                            class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono focus:outline-none focus:border-brand-500">
                    </div>
                </div>

                <div class="space-y-2">
                    ${renderWarmUpEditRows(draft.postItems, 'postItems')}
                </div>

                <button type="button" onclick="addWarmUpDraftItem('postItems')" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 text-xs font-semibold transition flex items-center gap-1.5">
                    <i class="fa-solid fa-plus"></i> Add Post-Workout Exercise
                </button>
            </div>
        </form>
    `;

    footerEl.className = 'p-4 border-t border-slate-800 bg-slate-900/50 flex items-center justify-between gap-3';
    footerEl.innerHTML = `
        <button type="button" onclick="resetWarmUpToDefault()" class="px-3.5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold transition">
            Reset Default
        </button>
        <div class="flex items-center gap-2 ml-auto">
            <button type="button" onclick="toggleWarmUpEditMode()" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition">
                Cancel
            </button>
            <button type="submit" form="warmup-edit-form" class="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs transition shadow-lg shadow-brand-600/25">
                Save Warm-Up
            </button>
        </div>
    `;
}

function updateWarmUpDraftItem(sectionKey, idx, field, value) {
    if (!warmUpDraft || !Array.isArray(warmUpDraft[sectionKey]) || !warmUpDraft[sectionKey][idx]) return;
    warmUpDraft[sectionKey][idx][field] = value;
}

function addWarmUpDraftItem(sectionKey) {
    if (!warmUpDraft) return;
    if (!Array.isArray(warmUpDraft[sectionKey])) {
        warmUpDraft[sectionKey] = [];
    }
    warmUpDraft[sectionKey].push({ badge: '', title: '', detail: '' });
    renderWarmUpModal();
}

function removeWarmUpDraftItem(sectionKey, idx) {
    if (!warmUpDraft || !Array.isArray(warmUpDraft[sectionKey])) return;
    warmUpDraft[sectionKey].splice(idx, 1);
    renderWarmUpModal();
}

function saveWarmUpForm(event) {
    event.preventDefault();
    if (!warmUpDraft) return;

    const cleanedPre = (warmUpDraft.preItems || [])
        .map((item) => ({
            badge: (item.badge || '').trim(),
            title: (item.title || '').trim(),
            detail: (item.detail || '').trim(),
        }))
        .filter((item) => item.title);

    const cleanedPost = (warmUpDraft.postItems || [])
        .map((item) => ({
            badge: (item.badge || '').trim(),
            title: (item.title || '').trim(),
            detail: (item.detail || '').trim(),
        }))
        .filter((item) => item.title);

    appState.warmUpGuide = normalizeWarmUpGuide({
        ...warmUpDraft,
        preItems: cleanedPre,
        postItems: cleanedPost,
    });

    saveAppState(appState);
    isWarmUpEditMode = false;
    warmUpDraft = null;
    renderWarmUpModal();
    showToast('Daily Warm-Up updated!');
}

function resetWarmUpToDefault() {
    appState.warmUpGuide = getDefaultWarmUpGuide();
    saveAppState(appState);
    warmUpDraft = deepClone(appState.warmUpGuide);
    isWarmUpEditMode = false;
    renderWarmUpModal();
    showToast('Daily Warm-Up reset to default.');
}

// ---------- Timer Modal & Controls ----------

function openTimerModal() {
    document.getElementById('timer-modal').classList.remove('hidden');
}

function closeTimerModal() {
    document.getElementById('timer-modal').classList.add('hidden');
}

function startQuickTimerForAthlete(seconds, athleteId, quickLabel) {
    const athlete = getAthleteById(athleteId);
    const label = athlete ? `${athlete.name}: ${quickLabel}` : quickLabel;
    startQuickTimer(seconds, label);
}

function startQuickTimer(seconds, label) {
    closeKneeGuide();
    setTimerDuration(seconds, label);
    openTimerModal();
    if (!isTimerRunning) {
        toggleTimer();
    }
}

function setTimerDuration(seconds, label = 'Custom Timer') {
    pauseTimer();
    timerSeconds = Math.max(5, seconds);
    timerRemaining = timerSeconds;
    timerLabel = label;
    document.getElementById('timer-label').textContent = timerLabel;
    document.getElementById('timer-display').classList.remove('timer-complete-pulse');
    updateTimerDisplay();
}

function addTimerSeconds(delta) {
    timerRemaining = Math.max(5, timerRemaining + delta);
    if (!isTimerRunning) {
        timerSeconds = timerRemaining;
    }
    updateTimerDisplay();
}

function toggleTimer() {
    if (isTimerRunning) {
        pauseTimer();
    } else {
        if (timerRemaining <= 0) {
            timerRemaining = timerSeconds;
        }
        isTimerRunning = true;
        updateTimerButtonUI();
        updateHeaderTimerBadge();

        timerInterval = setInterval(() => {
            timerRemaining -= 1;
            updateTimerDisplay();

            if (timerRemaining <= 0) {
                pauseTimer();
                document.getElementById('timer-display').classList.add('timer-complete-pulse');
                if (appState.soundEnabled) {
                    SoundFX.playChime();
                }
                showToast(`${timerLabel} complete! Back to work.`);
            }
        }, 1000);
    }
}

function pauseTimer() {
    isTimerRunning = false;
    clearInterval(timerInterval);
    timerInterval = null;
    updateTimerButtonUI();
    updateHeaderTimerBadge();
}

function resetTimer() {
    pauseTimer();
    timerRemaining = timerSeconds;
    document.getElementById('timer-display').classList.remove('timer-complete-pulse');
    updateTimerDisplay();
}

function toggleTimerSound() {
    appState.soundEnabled = !appState.soundEnabled;
    saveAppState(appState);
    updateSoundIcon();
    showToast(appState.soundEnabled ? 'Timer chime enabled.' : 'Timer chime muted.', !appState.soundEnabled);
}

function updateSoundIcon() {
    const btn = document.getElementById('timer-sound-btn');
    if (!btn) return;
    btn.innerHTML = appState.soundEnabled
        ? '<i class="fa-solid fa-volume-high text-brand-400"></i>'
        : '<i class="fa-solid fa-volume-xmark text-slate-500"></i>';
}

function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updateTimerDisplay() {
    const display = document.getElementById('timer-display');
    if (display) {
        display.textContent = formatTime(Math.max(0, timerRemaining));
    }
    updateHeaderTimerBadge();
}

function updateHeaderTimerBadge() {
    const badge = document.getElementById('header-timer-badge');
    if (!badge) return;
    if (isTimerRunning) {
        badge.textContent = formatTime(timerRemaining);
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

function updateTimerButtonUI() {
    const icon = document.getElementById('timer-icon');
    const text = document.getElementById('timer-btn-text');
    const btn = document.getElementById('timer-start-btn');
    if (!icon || !text || !btn) return;

    if (isTimerRunning) {
        icon.className = 'fa-solid fa-pause';
        text.textContent = 'Pause Timer';
        btn.className = 'flex-1 bg-amber-600 hover:bg-amber-500 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-amber-600/30 flex items-center justify-center gap-2';
    } else {
        icon.className = 'fa-solid fa-play';
        text.textContent = 'Start Timer';
        btn.className = 'flex-1 bg-brand-600 hover:bg-brand-500 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-brand-600/30 flex items-center justify-center gap-2';
    }
}

// ---------- Data Archive, Export/Import & Print ----------

function openDataModal() {
    renderWeekHistory();
    document.getElementById('data-modal').classList.remove('hidden');
}

function closeDataModal() {
    document.getElementById('data-modal').classList.add('hidden');
}

function renderWeekHistory() {
    const listEl = document.getElementById('week-history-list');
    if (!appState.weekHistory || appState.weekHistory.length === 0) {
        listEl.innerHTML = '<div class="text-xs text-slate-500 bg-slate-950/40 border border-slate-800 rounded-2xl p-4 text-center">No archived weeks yet. Complete a week and click "Archive & Start New Week" to keep a training log.</div>';
        return;
    }

    listEl.innerHTML = appState.weekHistory
        .slice()
        .reverse()
        .map((entry) => {
            const pills = entry.summary
                .map((s) => `<span class="text-[11px] px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">${escapeHtml(s.name)}: <strong class="text-brand-400 font-mono">${s.pct}%</strong></span>`)
                .join('');
            return `
                <div class="bg-slate-950/60 border border-slate-800 rounded-2xl p-3.5 space-y-2">
                    <div class="flex items-center justify-between text-xs">
                        <span class="font-bold text-white">${escapeHtml(entry.label)}</span>
                        <span class="text-slate-400 font-mono">${new Date(entry.archivedAt).toLocaleDateString()}</span>
                    </div>
                    <div class="flex flex-wrap gap-1.5">${pills}</div>
                </div>
            `;
        })
        .join('');
}

function archiveCurrentWeek() {
    if (!confirm('Archive current completion stats for all athletes and start a fresh week?')) return;

    const summary = appState.athletes.map((athlete) => {
        const st = getAthleteWeekStats(athlete);
        return {
            athleteId: athlete.id,
            name: athlete.name,
            position: athlete.position,
            completed: st.completed,
            total: st.total,
            pct: st.pct,
        };
    });

    appState.weekHistory.push({
        id: `wk_${Date.now().toString(36)}`,
        archivedAt: new Date().toISOString(),
        label: `Week #${appState.weekHistory.length + 1}`,
        summary,
    });

    appState.progress = {};
    appState.checkins = {};
    saveAppState(appState);
    renderWeekHistory();
    renderAll();
    showToast('Week archived and fresh week started!');
}

function printWorkoutCard() {
    closeDataModal();
    setTimeout(() => window.print(), 150);
}

async function syncDrillsFromDataModal() {
    if (typeof DrillsDB === 'undefined') return;
    const btn = document.getElementById('data-sync-drills-btn');
    const icon = btn ? btn.querySelector('i') : null;
    if (btn) btn.disabled = true;
    if (icon) icon.classList.add('fa-spin');

    const res = await DrillsDB.syncFromGoogleSheets();
    renderDrillDbStatus();

    if (icon) icon.classList.remove('fa-spin');
    if (btn) btn.disabled = false;

    if (res.ok) {
        showToast(`Synced ${res.count} drills from Google Sheets!`);
    } else {
        showToast(res.error || 'Could not reach live Sheet; using cached drills DB.', true);
    }
}

function exportDataJson() {
    const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lax-performance-hub-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded.');
}

function importDataJson(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const parsed = JSON.parse(e.target.result);
            if (!parsed || !Array.isArray(parsed.athletes) || parsed.athletes.length === 0) {
                throw new Error('Invalid backup format');
            }
            const validIds = new Set(parsed.athletes.map((a) => a.id));
            const selected = Array.isArray(parsed.selectedAthleteIds)
                ? parsed.selectedAthleteIds.filter((id) => validIds.has(id))
                : [];
            const validDayIds = new Set([...DAY_IDS, ...ATHLETIC_DAY_IDS]);
            const currentDayId = validDayIds.has(parsed.currentDayId) ? parsed.currentDayId : 'monday';

            appState = {
                ...createDefaultState(),
                ...parsed,
                athletes: normalizeAthletesPlans(parsed.athletes),
                currentDayId,
                selectedAthleteIds: selected.length > 0 ? selected : [parsed.athletes[0].id],
                progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
                checkins: parsed.checkins && typeof parsed.checkins === 'object' ? parsed.checkins : {},
                weekHistory: Array.isArray(parsed.weekHistory) ? parsed.weekHistory : [],
                warmUpGuide: normalizeWarmUpGuide(parsed.warmUpGuide),
            };
            saveAppState(appState);
            renderWeekHistory();
            renderAll();
            showToast('Backup restored successfully!');
        } catch (err) {
            showToast('Could not import file: invalid backup JSON.', true);
        } finally {
            event.target.value = '';
        }
    };
    reader.readAsText(file);
}

function factoryResetAll() {
    if (!confirm('Restore default athletes (Mo, Maya, Jax, Chloe) and clear all custom data?')) return;
    appState = createDefaultState();
    saveAppState(appState);
    closeDataModal();
    renderAll();
    showToast('Restored default roster and plans.');
}

// ---------- Keyboard Shortcuts ----------

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeKneeGuide();
        closeTimerModal();
        closeAthleteModal();
        closeDrillModal();
        closeSectionModal();
        closeCheckinModal();
        closeDataModal();
    }
});

document.addEventListener('DOMContentLoaded', init);
