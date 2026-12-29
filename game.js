'use strict';

/**
 * Rhythm Chef: The Melody Cafe
 * Core game foundation: Canvas 2D initialization, game loop, and state management.
 */

const CONFIG = {
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 500,
    BPM: 120,
    COLORS: {
        background: '#2a1a11',
        counter: '#4e3121',
        counterHighlight: '#6b442e',
        lane: 'rgba(255, 246, 236, 0.08)',
        beatRing: '#c87d4b',
        text: '#fdf6ec',
        accent: '#4ea88a'
    }
};

const canvas = document.getElementById('gameCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

const SCREENS = {
    MENU: 'MENU',
    LEVEL_SELECT: 'LEVEL_SELECT',
    HOW_TO_PLAY: 'HOW_TO_PLAY',
    CREDITS: 'CREDITS',
    GAMEPLAY: 'GAMEPLAY',
    PAUSED: 'PAUSED',
    ENDED: 'ENDED'
};

const UI = {
    score: document.getElementById('scoreDisplay'),
    combo: document.getElementById('comboDisplay'),
    bpm: document.getElementById('bpmDisplay'),
    finalScore: document.getElementById('finalScoreDisplay'),
    overlay: document.getElementById('startOverlay'),
    startBtn: document.getElementById('startBtn'),
    howToPlayBtn: document.getElementById('howToPlayBtn'),
    creditsBtn: document.getElementById('creditsBtn'),
    soundBtn: document.getElementById('soundBtn'),
    howToPlayModal: document.getElementById('howToPlayModal'),
    creditsModal: document.getElementById('creditsModal'),
    levelSelectModal: document.getElementById('levelSelectModal'),
    pausedModal: document.getElementById('pausedModal'),
    endedModal: document.getElementById('endedModal'),
    closeHowToPlayBtn: document.getElementById('closeHowToPlayBtn'),
    closeCreditsBtn: document.getElementById('closeCreditsBtn'),
    closeLevelSelectBtn: document.getElementById('closeLevelSelectBtn'),
    resumeBtn: document.getElementById('resumeBtn'),
    restartBtn: document.getElementById('restartBtn'),
    pauseToMenuBtn: document.getElementById('pauseToMenuBtn'),
    playAgainBtn: document.getElementById('playAgainBtn'),
    endedToMenuBtn: document.getElementById('endedToMenuBtn'),
    levelBtns: document.querySelectorAll('.level-btn')
};

const gameState = {
    currentScreen: SCREENS.MENU,
    isRunning: false,
    soundEnabled: true,
    listenersBound: false,
    animationFrameId: null,
    score: 0,
    combo: 0,
    bpm: CONFIG.BPM,
    lastTimestamp: 0,
    elapsedTime: 0,
    beatProgress: 0
};

/**
 * Initialize canvas dimensions, UI values, and event listeners.
 */
function init() {
    if (!canvas || !ctx) {
        console.error('Canvas 2D context could not be initialized.');
        return;
    }

    resizeCanvas();

    if (UI.bpm) {
        UI.bpm.textContent = String(gameState.bpm);
    }

    bindEvents();
    setScreen(SCREENS.MENU);
}

/**
 * Bind all UI and window event listeners once to avoid duplicates.
 */
function bindEvents() {
    if (gameState.listenersBound) {
        return;
    }
    gameState.listenersBound = true;

    if (UI.startBtn) {
        UI.startBtn.addEventListener('click', () => {
            playUiSound(523.25);
            setScreen(SCREENS.LEVEL_SELECT);
        });
    }

    if (UI.howToPlayBtn) {
        UI.howToPlayBtn.addEventListener('click', () => {
            playUiSound(440);
            setScreen(SCREENS.HOW_TO_PLAY);
        });
    }

    if (UI.creditsBtn) {
        UI.creditsBtn.addEventListener('click', () => {
            playUiSound(440);
            setScreen(SCREENS.CREDITS);
        });
    }

    if (UI.soundBtn) {
        UI.soundBtn.addEventListener('click', toggleSound);
    }

    if (UI.closeHowToPlayBtn) {
        UI.closeHowToPlayBtn.addEventListener('click', () => {
            playUiSound(392);
            setScreen(SCREENS.MENU);
        });
    }

    if (UI.closeCreditsBtn) {
        UI.closeCreditsBtn.addEventListener('click', () => {
            playUiSound(392);
            setScreen(SCREENS.MENU);
        });
    }

    if (UI.closeLevelSelectBtn) {
        UI.closeLevelSelectBtn.addEventListener('click', () => {
            playUiSound(392);
            setScreen(SCREENS.MENU);
        });
    }

    UI.levelBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const selectedBpm = Number(btn.dataset.bpm) || CONFIG.BPM;
            gameState.bpm = selectedBpm;
            if (UI.bpm) {
                UI.bpm.textContent = String(selectedBpm);
            }
            playUiSound(587.33);
            startGame(true);
        });
    });

    if (UI.resumeBtn) {
        UI.resumeBtn.addEventListener('click', () => {
            playUiSound(523.25);
            startGame(false);
        });
    }

    if (UI.restartBtn) {
        UI.restartBtn.addEventListener('click', () => {
            playUiSound(523.25);
            startGame(true);
        });
    }

    if (UI.pauseToMenuBtn) {
        UI.pauseToMenuBtn.addEventListener('click', () => {
            playUiSound(392);
            setScreen(SCREENS.MENU);
        });
    }

    if (UI.playAgainBtn) {
        UI.playAgainBtn.addEventListener('click', () => {
            playUiSound(523.25);
            startGame(true);
        });
    }

    if (UI.endedToMenuBtn) {
        UI.endedToMenuBtn.addEventListener('click', () => {
            playUiSound(392);
            setScreen(SCREENS.MENU);
        });
    }

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('keydown', handleKeyDown);
}

/**
 * Centralized screen manager: ensures only the target screen is visible
 * and manages the game loop state cleanly.
 * @param {string} nextScreen
 */
function setScreen(nextScreen) {
    gameState.currentScreen = nextScreen;

    const screenElements = {
        [SCREENS.MENU]: UI.overlay,
        [SCREENS.LEVEL_SELECT]: UI.levelSelectModal,
        [SCREENS.HOW_TO_PLAY]: UI.howToPlayModal,
        [SCREENS.CREDITS]: UI.creditsModal,
        [SCREENS.PAUSED]: UI.pausedModal,
        [SCREENS.ENDED]: UI.endedModal
    };

    Object.values(screenElements).forEach((el) => {
        if (el) {
            el.classList.add('hidden');
        }
    });

    const activeElement = screenElements[nextScreen];
    if (activeElement) {
        activeElement.classList.remove('hidden');
    }

    if (nextScreen !== SCREENS.GAMEPLAY) {
        stopLoop();
        if (nextScreen === SCREENS.ENDED && UI.finalScore) {
            UI.finalScore.textContent = String(gameState.score);
        }
        render();
    }
}

/**
 * Stop the active animation loop if running.
 */
function stopLoop() {
    gameState.isRunning = false;
    if (gameState.animationFrameId !== null) {
        cancelAnimationFrame(gameState.animationFrameId);
        gameState.animationFrameId = null;
    }
}

/**
 * Toggle sound on/off and update the Sound button state.
 */
function toggleSound() {
    gameState.soundEnabled = !gameState.soundEnabled;

    if (UI.soundBtn) {
        UI.soundBtn.textContent = gameState.soundEnabled ? 'Sound: On' : 'Sound: Off';
        UI.soundBtn.setAttribute('aria-pressed', String(gameState.soundEnabled));
        UI.soundBtn.classList.toggle('muted', !gameState.soundEnabled);
    }

    if (gameState.soundEnabled) {
        playUiSound(587.33);
    }
}

/**
 * Play a gentle cafe chime for menu interactions when sound is enabled.
 * @param {number} frequency
 */
function playUiSound(frequency) {
    if (!gameState.soundEnabled) {
        return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
        return;
    }

    const audioCtx = new AudioCtx();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);

    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.14);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.15);
}

/**
 * Open a menu modal after closing any other open modals.
 * @param {HTMLElement|null} modal
 */
function openModal(modal) {
    closeAllModals();
    if (modal) {
        modal.classList.remove('hidden');
    }
}

/**
 * Close all menu modals.
 */
function closeAllModals() {
    if (UI.howToPlayModal) {
        UI.howToPlayModal.classList.add('hidden');
    }
    if (UI.creditsModal) {
        UI.creditsModal.classList.add('hidden');
    }
}

/**
 * Resize the canvas backing store for crisp high-DPI rendering while
 * maintaining the logical 800x500 coordinate system.
 */
function resizeCanvas() {
    if (!canvas || !ctx) {
        return;
    }

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const displayWidth = rect.width || CONFIG.CANVAS_WIDTH;
    const displayHeight = rect.height || CONFIG.CANVAS_HEIGHT;

    canvas.width = Math.round(displayWidth * dpr);
    canvas.height = Math.round(displayHeight * dpr);

    const scaleX = canvas.width / CONFIG.CANVAS_WIDTH;
    const scaleY = canvas.height / CONFIG.CANVAS_HEIGHT;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

    if (!gameState.isRunning) {
        render();
    }
}

/**
 * Start or resume gameplay and transition to the GAMEPLAY screen.
 * @param {boolean} resetState - Whether to reset score, combo, and timing.
 */
function startGame(resetState = true) {
    if (resetState) {
        gameState.score = 0;
        gameState.combo = 0;
        gameState.elapsedTime = 0;
        gameState.beatProgress = 0;
        if (UI.score) {
            UI.score.textContent = '0';
        }
        if (UI.combo) {
            UI.combo.textContent = '0x';
        }
    }

    setScreen(SCREENS.GAMEPLAY);

    if (gameState.isRunning || gameState.animationFrameId !== null) {
        return;
    }

    gameState.isRunning = true;
    gameState.lastTimestamp = performance.now();
    gameState.animationFrameId = requestAnimationFrame(gameLoop);
}

/**
 * Handle keyboard input across screens.
 * @param {KeyboardEvent} event
 */
function handleKeyDown(event) {
    if (event.code === 'Escape') {
        if (gameState.currentScreen === SCREENS.GAMEPLAY) {
            setScreen(SCREENS.PAUSED);
        } else if (gameState.currentScreen === SCREENS.PAUSED) {
            startGame(false);
        } else if (
            gameState.currentScreen === SCREENS.HOW_TO_PLAY ||
            gameState.currentScreen === SCREENS.CREDITS ||
            gameState.currentScreen === SCREENS.LEVEL_SELECT
        ) {
            setScreen(SCREENS.MENU);
        }
        return;
    }

    if (event.code === 'Space' && gameState.currentScreen === SCREENS.MENU) {
        event.preventDefault();
        playUiSound(523.25);
        setScreen(SCREENS.LEVEL_SELECT);
    }
}

/**
 * Main animation loop.
 * @param {number} timestamp
 */
function gameLoop(timestamp) {
    if (!gameState.isRunning) {
        gameState.animationFrameId = null;
        return;
    }

    const rawDelta = (timestamp - gameState.lastTimestamp) / 1000;
    const deltaTime = Math.min(rawDelta, 0.1);
    gameState.lastTimestamp = timestamp;

    update(deltaTime);
    render();

    gameState.animationFrameId = requestAnimationFrame(gameLoop);
}

/**
 * Update game state and beat timing.
 * @param {number} deltaTime - Seconds since last frame.
 */
function update(deltaTime) {
    gameState.elapsedTime += deltaTime;

    const beatsPerSecond = gameState.bpm / 60;
    gameState.beatProgress = (gameState.elapsedTime * beatsPerSecond) % 1;
}

/**
 * Render the cafe background, counter, and rhythm lane.
 */
function renderBackground() {
    const { CANVAS_WIDTH: width, CANVAS_HEIGHT: height, COLORS } = CONFIG;

    // Warm cafe wall gradient
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, '#24160e');
    bgGradient.addColorStop(1, COLORS.background);
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Subtle decorative wall stripes
    ctx.fillStyle = 'rgba(255, 246, 236, 0.025)';
    for (let x = 0; x < width; x += 64) {
        ctx.fillRect(x, 0, 32, height - 130);
    }

    // Kitchen counter stage
    const counterHeight = 130;
    ctx.fillStyle = COLORS.counter;
    ctx.fillRect(0, height - counterHeight, width, counterHeight);

    ctx.fillStyle = COLORS.counterHighlight;
    ctx.fillRect(0, height - counterHeight, width, 6);

    // Rhythm lane
    const laneY = height * 0.45;
    const laneHeight = 64;
    ctx.fillStyle = COLORS.lane;
    ctx.fillRect(60, laneY - laneHeight / 2, width - 120, laneHeight);
}

/**
 * Render the current frame to the Canvas 2D context.
 */
function render() {
    if (!ctx) {
        return;
    }

    const { CANVAS_WIDTH: width, CANVAS_HEIGHT: height, COLORS } = CONFIG;

    ctx.clearRect(0, 0, width, height);
    renderBackground();

    // Beat pulse indicator
    const laneY = height * 0.45;
    const pulseScale = 1 + Math.sin(gameState.beatProgress * Math.PI) * 0.25;
    const centerX = width / 2;
    const centerY = laneY;

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, 22 * pulseScale, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.beatRing;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.accent;
    ctx.fill();
    ctx.restore();

    // Status label
    ctx.fillStyle = COLORS.text;
    ctx.font = '600 16px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
        gameState.isRunning ? 'Service in progress — Ready for rhythm gameplay!' : 'The Melody Cafe — Ready',
        width / 2,
        height - 55
    );
}

document.addEventListener('DOMContentLoaded', init);
