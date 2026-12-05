// Web Audio API Sound Cues (no external audio assets required)

import { getState } from './state.js';

let ctx = null;

function getAudioContext() {
    if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
    }
    return ctx;
}

function playTone(freq, durationSec, startOffset = 0, gainPeak = 0.14, type = 'sine') {
    if (!getState().settings.soundEnabled) return;
    try {
        const audioCtx = getAudioContext();
        if (!audioCtx) return;
        const now = audioCtx.currentTime + startOffset;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + durationSec + 0.02);
    } catch {
        // Ignore browser autoplay restrictions
    }
}

export function playTick() {
    playTone(880, 0.07, 0, 0.08, 'triangle');
}

export function playStart() {
    playTone(523.25, 0.12, 0, 0.12, 'sine');
    playTone(659.25, 0.16, 0.1, 0.14, 'sine');
}

export function playChime() {
    playTone(587.33, 0.32, 0, 0.16, 'sine');
    playTone(783.99, 0.32, 0.13, 0.16, 'sine');
    playTone(1046.5, 0.42, 0.26, 0.18, 'sine');
}

export function playLevelUp() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        playTone(freq, 0.28, i * 0.11, 0.16, 'triangle');
    });
}
