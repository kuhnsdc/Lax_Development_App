// Roster Picker & PIN Gate (Athlete Mode & Coach Mode)

import { COLOR_TOKENS } from '../config.js';
import { getLevelInfo } from '../gamification.js';
import { escapeHtml, getState, setState } from '../state.js';

export function renderAuthView(container, { openModal, closeModal, showToast }) {
    const state = getState();

    container.innerHTML = `
        <section class="max-w-3xl mx-auto space-y-6 animate-pop-in">
            <div class="text-center space-y-2 pt-2">
                <span class="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-brand-500/15 text-brand-300 border border-brand-500/30">
                    <i class="fa-solid fa-mobile-screen"></i> Athlete &amp; Coach Access
                </span>
                <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Who's Training Today?</h1>
                <p class="text-sm text-slate-400">Tap your profile to start your workout, earn XP, and log readiness.</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3" id="auth-athlete-grid">
                ${state.athletes
                    .map((athlete) => {
                        const tok = COLOR_TOKENS[athlete.color] || COLOR_TOKENS.emerald;
                        const lvl = getLevelInfo(athlete.xp);
                        const hasPin = Boolean(athlete.pin && athlete.pin.trim());
                        return `
                            <button type="button" data-athlete-id="${escapeHtml(athlete.id)}"
                                class="auth-athlete-btn text-left p-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 transition group flex items-center justify-between gap-3 shadow-lg">
                                <div class="flex items-center gap-3.5 min-w-0">
                                    <div class="w-11 h-11 rounded-2xl ${tok.ring} border flex items-center justify-center shrink-0">
                                        <span class="w-3.5 h-3.5 rounded-full ${tok.dot}"></span>
                                    </div>
                                    <div class="min-w-0">
                                        <div class="font-bold text-base text-white truncate flex items-center gap-2">
                                            ${escapeHtml(athlete.name)}
                                            ${hasPin ? '<i class="fa-solid fa-lock text-[11px] text-slate-500" title="PIN protected"></i>' : ''}
                                        </div>
                                        <div class="text-xs text-slate-400 flex items-center gap-2">
                                            <span>${escapeHtml(athlete.position)}</span>
                                            <span>•</span>
                                            <span class="${tok.text} font-semibold">Lv.${lvl.level} ${escapeHtml(lvl.name)}</span>
                                        </div>
                                    </div>
                                </div>
                                <div class="text-right shrink-0">
                                    <div class="text-xs font-bold text-amber-400 flex items-center justify-end gap-1">
                                        <i class="fa-solid fa-fire"></i> ${athlete.streak || 0}d
                                    </div>
                                    <div class="text-[11px] text-slate-400 font-mono">${athlete.xp || 0} XP</div>
                                </div>
                            </button>
                        `;
                    })
                    .join('')}
            </div>

            <div class="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-brand-400">
                        <i class="fa-solid fa-clipboard-user"></i>
                    </div>
                    <div>
                        <div class="text-sm font-bold text-white">Coach Dashboard</div>
                        <div class="text-xs text-slate-400">Team readiness alerts, roster &amp; schedule builder, and archives</div>
                    </div>
                </div>
                <button id="auth-coach-btn" type="button"
                    class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition flex items-center gap-2">
                    <i class="fa-solid fa-shield-halved text-brand-400"></i> Unlock Coach Mode
                </button>
            </div>
        </section>
    `;

    container.querySelectorAll('.auth-athlete-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const athleteId = btn.dataset.athleteId;
            const athlete = getState().athletes.find((a) => a.id === athleteId);
            if (!athlete) return;

            if (athlete.pin && athlete.pin.trim()) {
                promptPin({
                    title: `Enter PIN for ${athlete.name}`,
                    subtitle: '4-digit athlete PIN',
                    expectedPin: athlete.pin.trim(),
                    openModal,
                    closeModal,
                    showToast,
                    onSuccess: () => enterAthleteMode(athlete.id),
                });
            } else {
                enterAthleteMode(athlete.id);
            }
        });
    });

    const coachBtn = document.getElementById('auth-coach-btn');
    if (coachBtn) {
        coachBtn.addEventListener('click', () => {
            const expected = getState().settings.coachPin || '1234';
            promptPin({
                title: 'Coach Mode PIN',
                subtitle: expected === '1234' ? 'Default PIN is 1234 (changeable in Coach Settings)' : 'Enter your Coach PIN',
                expectedPin: expected,
                openModal,
                closeModal,
                showToast,
                onSuccess: () => {
                    setState((prev) => ({
                        ...prev,
                        session: {
                            ...prev.session,
                            mode: 'coach',
                            activeTab: 'coach',
                            unlockedCoach: true,
                        },
                    }));
                },
            });
        });
    }
}

function enterAthleteMode(athleteId) {
    setState((prev) => ({
        ...prev,
        session: {
            ...prev.session,
            mode: 'athlete',
            activeTab: 'workouts',
            activeAthleteId: athleteId,
        },
    }));
}

export function promptPin({ title, subtitle, expectedPin, openModal, closeModal, showToast, onSuccess }) {
    openModal(`
        <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4 animate-pop-in">
            <div class="flex items-center justify-between">
                <div>
                    <h3 class="text-lg font-bold text-white">${escapeHtml(title)}</h3>
                    <p class="text-xs text-slate-400">${escapeHtml(subtitle)}</p>
                </div>
                <button type="button" id="pin-close-btn" class="text-slate-400 hover:text-white p-1">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
            <form id="pin-form" class="space-y-3">
                <input id="pin-input" type="password" inputmode="numeric" maxlength="8" autocomplete="off" autofocus
                    placeholder="••••"
                    class="w-full text-center tracking-[0.5em] text-2xl font-mono px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-brand-500">
                <button type="submit"
                    class="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold transition shadow-lg shadow-brand-600/20">
                    Unlock
                </button>
            </form>
        </div>
    `);

    document.getElementById('pin-close-btn')?.addEventListener('click', closeModal);
    const input = document.getElementById('pin-input');
    input?.focus();

    document.getElementById('pin-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const entered = (input?.value || '').trim();
        if (entered === expectedPin) {
            closeModal();
            onSuccess();
        } else {
            showToast('Incorrect PIN', true);
            if (input) {
                input.value = '';
                input.focus();
            }
        }
    });
}
