// Team Leaderboard View

import { COLOR_TOKENS, POSITIONS } from '../config.js';
import { countTotalCompletedDrills, getLevelInfo } from '../gamification.js';
import { escapeHtml, getActiveAthlete, getDateKey, getState } from '../state.js';

let positionFilter = 'All';

export function renderLeaderboardView(container) {
    const state = getState();
    const activeAthlete = getActiveAthlete(state);
    const dateKey = getDateKey();

    const filtered = state.athletes
        .filter((a) => positionFilter === 'All' || a.position === positionFilter)
        .slice()
        .sort((a, b) => (b.xp || 0) - (a.xp || 0) || (b.streak || 0) - (a.streak || 0));

    container.innerHTML = `
        <div class="space-y-4 animate-pop-in">
            <section class="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 class="text-xl font-extrabold text-white flex items-center gap-2">
                        <i class="fa-solid fa-trophy text-amber-400"></i> Team Leaderboard
                    </h1>
                    <p class="text-xs text-slate-400">Ranked by off-season XP, streaks, and consistency</p>
                </div>

                <div class="flex flex-wrap gap-1.5">
                    ${['All', ...POSITIONS]
                        .map((pos) => {
                            const active = pos === positionFilter;
                            return `
                                <button type="button" data-pos="${pos}"
                                    class="lb-pos-btn px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${active ? 'bg-brand-600 border-brand-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'}">
                                    ${escapeHtml(pos)}
                                </button>
                            `;
                        })
                        .join('')}
                </div>
            </section>

            <section class="space-y-2.5">
                ${filtered
                    .map((athlete, idx) => {
                        const rank = idx + 1;
                        const tok = COLOR_TOKENS[athlete.color] || COLOR_TOKENS.emerald;
                        const lvl = getLevelInfo(athlete.xp);
                        const isMe = activeAthlete && activeAthlete.id === athlete.id;
                        const totalDrills = countTotalCompletedDrills(athlete.id, state);
                        const todayDrills = Object.keys(state.progress?.[athlete.id]?.[dateKey] || {}).length;
                        const rankBadge =
                            rank === 1
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                : rank === 2
                                  ? 'bg-slate-400/20 text-slate-200 border-slate-400/40'
                                  : rank === 3
                                    ? 'bg-orange-500/20 text-orange-300 border-orange-500/40'
                                    : 'bg-slate-800 text-slate-400 border-slate-700';

                        return `
                            <div class="p-4 rounded-2xl border transition flex items-center justify-between gap-3 ${isMe ? 'bg-brand-500/10 border-brand-500/40' : 'bg-slate-900 border-slate-800'}">
                                <div class="flex items-center gap-3 min-w-0">
                                    <div class="w-9 h-9 rounded-xl border font-extrabold text-sm flex items-center justify-center shrink-0 ${rankBadge}">
                                        #${rank}
                                    </div>
                                    <div class="min-w-0">
                                        <div class="font-bold text-sm text-white flex items-center gap-2 truncate">
                                            <span class="w-2.5 h-2.5 rounded-full ${tok.dot} shrink-0"></span>
                                            ${escapeHtml(athlete.name)}
                                            ${isMe ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-brand-500/20 text-brand-300 font-bold">YOU</span>' : ''}
                                        </div>
                                        <div class="text-xs text-slate-400 flex items-center gap-2 flex-wrap">
                                            <span>${escapeHtml(athlete.position)}</span>
                                            <span>•</span>
                                            <span class="${tok.text} font-semibold">Lv.${lvl.level} ${escapeHtml(lvl.name)}</span>
                                            <span>•</span>
                                            <span>${totalDrills} drills (${todayDrills} today)</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="text-right shrink-0">
                                    <div class="text-sm font-extrabold text-white font-mono">${athlete.xp || 0} XP</div>
                                    <div class="text-xs text-amber-400 font-semibold flex items-center justify-end gap-1">
                                        <i class="fa-solid fa-fire"></i> ${athlete.streak || 0}d
                                        <span class="text-slate-500 ml-1">(${(athlete.badges || []).length} <i class="fa-solid fa-medal text-[10px]"></i>)</span>
                                    </div>
                                </div>
                            </div>
                        `;
                    })
                    .join('')}
            </section>
        </div>
    `;

    container.querySelectorAll('.lb-pos-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            positionFilter = btn.dataset.pos;
            renderLeaderboardView(container);
        });
    });
}
