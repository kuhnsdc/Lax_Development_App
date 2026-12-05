// Rest & Interval Timer Controller

import { playChime, playStart, playTick } from './audio.js';
import { getState, setState } from './state.js';

let totalSeconds = 45;
let remainingSeconds = 45;
let timerLabel = 'Rest Timer';
let intervalId = null;
let isRunning = false;
let onTickCallback = null;

export function formatSeconds(sec) {
    const s = Math.max(0, Math.round(sec));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function getTimerSnapshot() {
    return {
        totalSeconds,
        remainingSeconds,
        timerLabel,
        isRunning,
        formatted: formatSeconds(remainingSeconds),
        pct: totalSeconds > 0 ? Math.round((remainingSeconds / totalSeconds) * 100) : 0,
    };
}

export function setTimerListener(fn) {
    onTickCallback = fn;
}

function notifyUI() {
    const badge = document.getElementById('header-timer-badge');
    if (badge) {
        if (isRunning || remainingSeconds !== totalSeconds) {
            badge.textContent = formatSeconds(remainingSeconds);
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }
    if (typeof onTickCallback === 'function') {
        onTickCallback(getTimerSnapshot());
    }
}

export function setTimerDuration(seconds, label = 'Custom Timer', autoStart = false) {
    pauseTimer();
    const safeSec = Math.max(5, Math.round(Number(seconds) || 45));
    totalSeconds = safeSec;
    remainingSeconds = safeSec;
    timerLabel = label;
    notifyUI();
    if (autoStart) startTimer();
}

export function adjustTimerSeconds(delta) {
    remainingSeconds = Math.max(5, remainingSeconds + delta);
    if (remainingSeconds > totalSeconds) totalSeconds = remainingSeconds;
    notifyUI();
}

export function startTimer() {
    if (isRunning) return;
    if (remainingSeconds <= 0) remainingSeconds = totalSeconds;
    isRunning = true;
    playStart();
    notifyUI();

    intervalId = setInterval(() => {
        remainingSeconds -= 1;
        if (remainingSeconds <= 3 && remainingSeconds > 0) {
            playTick();
        }
        if (remainingSeconds <= 0) {
            remainingSeconds = 0;
            pauseTimer();
            playChime();
            window.dispatchEvent(new CustomEvent('lax-timer-complete', { detail: { label: timerLabel } }));
        }
        notifyUI();
    }, 1000);
}

export function pauseTimer() {
    isRunning = false;
    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
    }
    notifyUI();
}

export function resetTimer() {
    pauseTimer();
    remainingSeconds = totalSeconds;
    notifyUI();
}

export function toggleTimerSound() {
    setState((prev) => ({
        ...prev,
        settings: {
            ...prev.settings,
            soundEnabled: !prev.settings.soundEnabled,
        },
    }));
    return getState().settings.soundEnabled;
}
