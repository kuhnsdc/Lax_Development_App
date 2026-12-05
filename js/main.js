// App Bootstrap, Navigation, Timer Modal & Toasts for Lax Performance Hub v2

import { escapeHtml, getActiveAthlete, getState, setState, subscribe } from './state.js';
import { syncAll, syncDrillsFromSheet } from './sync.js';
import {
    adjustTimerSeconds,
    getTimerSnapshot,
    pauseTimer,
    resetTimer,
    setTimerDuration,
    setTimerListener,
    startTimer,
    toggleTimerSound,
} from './timer.js';
import { renderAuthView } from './views/authView.js';
import { renderCoachView } from './views/coachView.js';
import { renderLeaderboardView } from './views/leaderboardView.js';
import { renderWarmupView, renderWorkoutView } from './views/workoutView.js';

const appRoot = document.getElementById('app-root');
const modalRoot = document.getElementById('modal-root');
const toastRoot = document.getElementById('toast-root');
const desktopNav = document.getElementById('desktop-nav');
const mobileNav = document.getElementById('mobile-nav');
const mobileNavItems = document.getElementById('mobile-nav-items');

export function showToast(message, isWarning = false) {
    if (!toastRoot) return;
    const el = document.createElement('div');
    el.className = `pointer-events-auto px-4 py-2.5 rounded-2xl border text-xs font-bold shadow-xl animate-pop-in ${
        isWarning
            ? 'bg-rose-950/95 border-rose-500/40 text-rose-200'
            : 'bg-slate-900/95 border-brand-500/40 text-brand-200'
    }`;
    el.textContent = message;
    toastRoot.appendChild(el);
    setTimeout(() => el.remove(), 3200);
}

export function openModal(html) {
    if (!modalRoot) return;
    modalRoot.innerHTML = html;
    modalRoot.classList.remove('hidden');
    modalRoot.classList.add('flex');
}

export function closeModal() {
    if (!modalRoot) return;
    modalRoot.classList.add('hidden');
    modalRoot.classList.remove('flex');
    modalRoot.innerHTML = '';
}

export function openTimerModal() {
    const snap = getTimerSnapshot();
    const soundOn = getState().settings.soundEnabled;

    openModal(`
        <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-5 shadow-2xl animate-pop-in">
            <div class="flex items-center justify-between">
                <div>
                    <h3 id="modal-timer-label" class="text-sm font-bold text-white">${escapeHtml(snap.timerLabel)}</h3>
                    <p class="text-[11px] text-slate-400">Interval &amp; Rest Timer</p>
                </div>
                <div class="flex items-center gap-2">
                    <button id="timer-sound-btn" type="button" class="text-slate-400 hover:text-white p-1.5 rounded-lg bg-slate-800">
                        <i class="fa-solid ${soundOn ? 'fa-volume-high text-brand-400' : 'fa-volume-xmark'}"></i>
                    </button>
                    <button id="timer-close-btn" type="button" class="text-slate-400 hover:text-white p-1.5">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </div>

            <div class="text-center py-3 bg-slate-950/70 border border-slate-800 rounded-2xl">
                <div id="modal-timer-display" class="text-5xl font-black font-mono tracking-tight text-white">${snap.formatted}</div>
            </div>

            <div class="grid grid-cols-4 gap-2">
                ${[30, 45, 60, 120]
                    .map(
                        (s) => `
                    <button type="button" data-preset="${s}"
                        class="timer-preset-btn py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700">
                        ${s >= 60 ? `${s / 60}m` : `${s}s`}
                    </button>
                `
                    )
                    .join('')}
            </div>

            <div class="flex items-center gap-2">
                <button id="timer-minus-btn" type="button" class="px-3 py-2.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-200">-15s</button>
                <button id="timer-toggle-btn" type="button"
                    class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold shadow-lg shadow-brand-600/20">
                    ${snap.isRunning ? 'Pause' : 'Start'}
                </button>
                <button id="timer-plus-btn" type="button" class="px-3 py-2.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-200">+15s</button>
                <button id="timer-reset-btn" type="button" class="px-3 py-2.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-400 hover:text-white" title="Reset">
                    <i class="fa-solid fa-rotate-left"></i>
                </button>
            </div>
        </div>
    `);

    const syncModalDisplay = (s) => {
        const disp = document.getElementById('modal-timer-display');
        const lbl = document.getElementById('modal-timer-label');
        const tog = document.getElementById('timer-toggle-btn');
        if (disp) disp.textContent = s.formatted;
        if (lbl) lbl.textContent = s.timerLabel;
        if (tog) tog.textContent = s.isRunning ? 'Pause' : 'Start';
    };
    setTimerListener(syncModalDisplay);

    document.getElementById('timer-close-btn')?.addEventListener('click', () => {
        setTimerListener(null);
        closeModal();
    });
    document.getElementById('timer-sound-btn')?.addEventListener('click', (e) => {
        const on = toggleTimerSound();
        e.currentTarget.innerHTML = `<i class="fa-solid ${on ? 'fa-volume-high text-brand-400' : 'fa-volume-xmark'}"></i>`;
    });
    document.getElementById('timer-toggle-btn')?.addEventListener('click', () => {
        if (getTimerSnapshot().isRunning) pauseTimer();
        else startTimer();
    });
    document.getElementById('timer-reset-btn')?.addEventListener('click', resetTimer);
    document.getElementById('timer-minus-btn')?.addEventListener('click', () => adjustTimerSeconds(-15));
    document.getElementById('timer-plus-btn')?.addEventListener('click', () => adjustTimerSeconds(15));
    modalRoot.querySelectorAll('.timer-preset-btn').forEach((btn) => {
        btn.addEventListener('click', () => setTimerDuration(Number(btn.dataset.preset), 'Rest Timer', false));
    });
}

function renderNavigation(state) {
    const activeAthlete = getActiveAthlete(state);
    const profileLabel = document.getElementById('header-profile-label');
    if (profileLabel) {
        if (state.session.mode === 'coach') profileLabel.textContent = 'Coach';
        else if (activeAthlete) profileLabel.textContent = activeAthlete.name;
        else profileLabel.textContent = 'Sign In';
    }

    if (state.session.mode === 'auth') {
        desktopNav.innerHTML = '';
        mobileNav.classList.add('hidden');
        return;
    }

    const tabs =
        state.session.mode === 'coach'
            ? [
                  { id: 'coach', label: 'Coach', icon: 'fa-clipboard-user' },
                  { id: 'leaderboard', label: 'Leaders', icon: 'fa-trophy' },
                  { id: 'warmup', label: 'Warm-Up', icon: 'fa-shield-heart' },
              ]
            : [
                  { id: 'workouts', label: 'Workouts', icon: 'fa-bolt' },
                  { id: 'leaderboard', label: 'Leaders', icon: 'fa-trophy' },
                  { id: 'warmup', label: 'Warm-Up', icon: 'fa-shield-heart' },
              ];

    desktopNav.innerHTML = tabs
        .map(
            (t) => `
        <button type="button" data-nav-tab="${t.id}"
            class="nav-tab-btn px-3 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${state.session.activeTab === t.id ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'}">
            <i class="fa-solid ${t.icon}"></i> ${t.label}
        </button>
    `
        )
        .join('');

    mobileNav.classList.remove('hidden');
    mobileNavItems.className = `grid grid-cols-${tabs.length + 1} gap-1 px-2 pt-1.5`;
    mobileNavItems.innerHTML =
        tabs
            .map(
                (t) => `
        <button type="button" data-nav-tab="${t.id}"
            class="nav-tab-btn py-1.5 rounded-xl flex flex-col items-center gap-0.5 text-[11px] font-semibold ${state.session.activeTab === t.id ? 'text-brand-400' : 'text-slate-400'}">
            <i class="fa-solid ${t.icon} text-base"></i>
            <span>${t.label}</span>
        </button>
    `
            )
            .join('') +
        `
        <button id="mobile-switch-btn" type="button"
            class="py-1.5 rounded-xl flex flex-col items-center gap-0.5 text-[11px] font-semibold text-slate-400">
            <i class="fa-solid fa-users text-base"></i>
            <span>Switch</span>
        </button>
    `;

    document.querySelectorAll('.nav-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.navTab;
            setState((prev) => ({ ...prev, session: { ...prev.session, activeTab: tab } }));
        });
    });

    document.getElementById('mobile-switch-btn')?.addEventListener('click', () => {
        setState((prev) => ({ ...prev, session: { ...prev.session, mode: 'auth' } }));
    });
}

function renderApp() {
    const state = getState();
    renderNavigation(state);

    const ctx = { openModal, closeModal, openTimerModal, showToast };

    if (state.session.mode === 'auth') {
        renderAuthView(appRoot, ctx);
        return;
    }

    if (state.session.mode === 'coach' && state.session.activeTab === 'coach') {
        renderCoachView(appRoot, ctx);
        return;
    }

    if (state.session.activeTab === 'leaderboard') {
        renderLeaderboardView(appRoot);
    } else if (state.session.activeTab === 'warmup') {
        renderWarmupView(appRoot, ctx);
    } else {
        renderWorkoutView(appRoot, ctx);
    }
}

// Global header controls
document.getElementById('header-timer-btn')?.addEventListener('click', openTimerModal);
document.getElementById('header-switch-btn')?.addEventListener('click', () => {
    setState((prev) => ({ ...prev, session: { ...prev.session, mode: 'auth' } }));
});
document.getElementById('header-sync-btn')?.addEventListener('click', async () => {
    const icon = document.getElementById('header-sync-icon');
    icon?.classList.add('fa-spin');
    try {
        const res = await syncAll();
        showToast(`Synced ${res.drillsResult.count} drills (${res.drillsResult.source})`);
    } catch (err) {
        showToast(`Sync failed: ${err.message}`, true);
    } finally {
        icon?.classList.remove('fa-spin');
    }
});

window.addEventListener('lax-timer-complete', (e) => {
    showToast(`Timer done: ${e.detail?.label || 'Rest'}`);
});

// Register PWA service worker
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
}

subscribe(renderApp);
renderApp();
syncDrillsFromSheet().catch(() => {});
