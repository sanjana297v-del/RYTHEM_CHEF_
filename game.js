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

const UI = {
    score: document.getElementById('scoreDisplay'),
    combo: document.getElementById('comboDisplay'),
    bpm: document.getElementById('bpmDisplay'),
    overlay: document.getElementById('startOverlay'),
    startBtn: document.getElementById('startBtn')
};

const gameState = {
    isRunning: false,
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

    if (UI.startBtn) {
        UI.startBtn.addEventListener('click', startGame);
    }

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('keydown', handleKeyDown);

    render();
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
 * Start the game loop and hide the start overlay.
 */
function startGame() {
    if (gameState.isRunning || gameState.animationFrameId !== null) {
        return;
    }

    gameState.isRunning = true;
    gameState.lastTimestamp = performance.now();

    if (UI.overlay) {
        UI.overlay.classList.add('hidden');
    }

    gameState.animationFrameId = requestAnimationFrame(gameLoop);
}

/**
 * Handle keyboard input.
 * @param {KeyboardEvent} event
 */
function handleKeyDown(event) {
    if (event.code === 'Space' && !gameState.isRunning) {
        event.preventDefault();
        startGame();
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
