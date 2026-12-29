'use strict';

/**
 * Rhythm Chef: The Melody Cafe
 * Core game foundation: Canvas 2D initialization, game loop, and state management.
 */

const CONFIG = {
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 500,
    BPM: 120,
    TIMERS: {
        perfectWindowMs: 60,
        goodWindowMs: 130,
        hitWindowMs: 180,
        feedbackDurationMs: 450,
        maxDeltaTime: 0.1
    },
    HEALTH: {
        maxHealth: 100,
        startingHealth: 100,
        hitRecovery: 2,
        missPenalty: 5,
        hazardPenalty: 15
    },
    SCORING: {
        PERFECT: 100,
        GOOD: 50,
        GOLDEN_PERFECT: 200,
        HAZARD_AVOIDANCE: 25,
        COMBO_BONUS_PER_STEP: 5,
        MAX_COMBO_BONUS: 100
    },
    DIFFICULTIES: {
        easy: {
            label: 'Easy',
            windowMultiplier: 1.4,
            penaltyMultiplier: 0.4,
            scoreMultiplier: 1.0
        },
        normal: {
            label: 'Normal',
            windowMultiplier: 1.0,
            penaltyMultiplier: 1.0,
            scoreMultiplier: 1.25
        },
        hard: {
            label: 'Hard',
            windowMultiplier: 0.8,
            penaltyMultiplier: 1.35,
            scoreMultiplier: 1.6
        },
        master: {
            label: 'Master',
            windowMultiplier: 0.65,
            penaltyMultiplier: 1.6,
            scoreMultiplier: 2.0
        }
    },
    COOKING_ACTIONS: {
        chop: { label: 'CHOP', icon: '🔪', color: '#f28482' },
        stir: { label: 'STIR', icon: '🥣', color: '#f6bd60' },
        fry: { label: 'FRY', icon: '🍳', color: '#f5cac3' },
        flip: { label: 'FLIP', icon: '🥞', color: '#84a59d' },
        serve: { label: 'SERVE', icon: '🍽️', color: '#b5838d' }
    },
    COOKING_PATTERNS: {
        croissantPrep: ['chop', 'stir', 'fry', 'flip', 'serve'],
        afternoonRush: ['chop', 'stir', 'fry', 'flip', 'stir', 'fry', 'flip', 'serve'],
        espressoFinale: [
            'chop', 'stir', 'fry', 'flip', 'chop', 'stir',
            'fry', 'flip', 'stir', 'fry', 'flip', 'serve'
        ],
        midnightPatisserie: [
            'chop', 'stir', 'fry', 'flip', 'chop',
            'stir', 'fry', 'flip', 'chop', 'stir',
            'fry', 'flip', 'stir', 'flip', 'serve'
        ]
    },
    LEVELS: {
        morning: {
            id: 'morning',
            name: 'Morning Croissants',
            description: 'Beginner-friendly shift: 5 gentle cooking steps with no hazards or burn mechanics.',
            bpm: 90,
            durationSeconds: 75,
            health: 100,
            difficulty: 'easy',
            pattern: 'croissantPrep',
            beatInterval: 2,
            pointsPerHit: 100,
            minQualifyingScore: 1000,
            mechanics: {
                hazards: false,
                obstacles: false,
                burn: false,
                bonusCues: false
            },
            unlocked: true
        },
        afternoon: {
            id: 'afternoon',
            name: 'Afternoon Rush',
            description: '8 cooking steps with moving obstacles, hazards, and a 12.5s burn timer.',
            bpm: 112,
            durationSeconds: 80,
            health: 100,
            difficulty: 'normal',
            pattern: 'afternoonRush',
            beatInterval: 2,
            pointsPerHit: 150,
            minQualifyingScore: 2000,
            mechanics: {
                hazards: true,
                hazardProbability: 0.12,
                obstacles: true,
                burn: true,
                burnTimerSeconds: 12.5,
                bonusCues: false
            },
            unlocked: false
        },
        evening: {
            id: 'evening',
            name: 'Evening Espresso',
            description: 'Faster 132 BPM rhythm with 12 steps, 25% hazards, 24% bonus cues, and a 10s burn timer.',
            bpm: 132,
            durationSeconds: 90,
            health: 100,
            difficulty: 'hard',
            pattern: 'espressoFinale',
            pointsPerHit: 200,
            minQualifyingScore: 5000,
            mechanics: {
                hazards: true,
                hazardProbability: 0.25,
                obstacles: true,
                burn: true,
                burnTimerSeconds: 10,
                bonusCues: true,
                bonusProbability: 0.24
            },
            unlocked: false
        },
        midnight: {
            id: 'midnight',
            name: 'Midnight Patisserie',
            description: '152 BPM master showcase: 15 steps, 80 health, max 5 mistakes, 28% hazards/bonus, 8.5s burn timer.',
            bpm: 152,
            durationSeconds: 100,
            health: 80,
            maxMistakes: 5,
            difficulty: 'master',
            pattern: 'midnightPatisserie',
            pointsPerHit: 250,
            minQualifyingScore: 7500,
            mechanics: {
                hazards: true,
                hazardProbability: 0.28,
                obstacles: true,
                burn: true,
                burnTimerSeconds: 8.5,
                bonusCues: true,
                bonusProbability: 0.28
            },
            unlocked: false
        }
    },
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

/**
 * Retrieve a level configuration by id, falling back to 'afternoon'.
 * @param {string} levelId
 */
function getLevelConfig(levelId) {
    return CONFIG.LEVELS[levelId] || CONFIG.LEVELS.afternoon;
}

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
    level: document.getElementById('levelDisplay'),
    score: document.getElementById('scoreDisplay'),
    combo: document.getElementById('comboDisplay'),
    health: document.getElementById('healthDisplay'),
    timer: document.getElementById('timerDisplay'),
    bpm: document.getElementById('bpmDisplay'),
    finalScore: document.getElementById('finalScoreDisplay'),
    accuracy: document.getElementById('accuracyDisplay'),
    perfectHits: document.getElementById('perfectHitsDisplay'),
    goodHits: document.getElementById('goodHitsDisplay'),
    misses: document.getElementById('missesDisplay'),
    starRating: document.getElementById('starRatingDisplay'),
    endedTitle: document.getElementById('endedTitle'),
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
    nextLevelBtn: document.getElementById('nextLevelBtn'),
    playAgainBtn: document.getElementById('playAgainBtn'),
    endedToMenuBtn: document.getElementById('endedToMenuBtn'),
    levelGrid: document.getElementById('levelGrid')
};

const KEY_ACTION_MAP = {
    KeyA: 'chop',
    KeyS: 'stir',
    KeyD: 'fry',
    KeyF: 'flip',
    Space: 'serve'
};

const STORAGE_KEY = 'rhythmChefSaveData_v1';

const gameState = {
    currentScreen: SCREENS.MENU,
    currentLevelId: 'afternoon',
    isRunning: false,
    soundEnabled: true,
    highScore: 0,
    bestScores: {},
    listenersBound: false,
    animationFrameId: null,
    score: 0,
    combo: 0,
    maxCombo: 0,
    perfectHits: 0,
    goodHits: 0,
    misses: 0,
    mistakes: 0,
    health: CONFIG.HEALTH.startingHealth,
    bpm: CONFIG.BPM,
    beatDuration: 60 / CONFIG.BPM,
    nextCueBeat: 2,
    patternIndex: 0,
    cues: [],
    obstacles: [],
    particles: [],
    floatingPopups: [],
    levelTimer: 0,
    burnTimer: 0,
    lastTimestamp: 0,
    elapsedTime: 0,
    beatProgress: 0,
    feedbackText: '',
    feedbackColor: '#fff9f2',
    feedbackTimer: 0
};

/**
 * Initialize canvas dimensions, UI values, and event listeners.
 */
function init() {
    if (!canvas || !ctx) {
        console.error('Canvas 2D context could not be initialized.');
        return;
    }

    loadProgress();
    resizeCanvas();
    updateSoundButtonUI();

    if (UI.bpm) {
        UI.bpm.textContent = String(gameState.bpm);
    }

    renderLevelSelect();
    bindEvents();
    setScreen(SCREENS.MENU);
}

/**
 * Safely load saved progress (high score, per-level bests, unlocked levels, sound)
 * from localStorage.
 */
function loadProgress() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            return;
        }
        const data = JSON.parse(raw);
        if (!data || typeof data !== 'object') {
            return;
        }

        if (typeof data.highScore === 'number') {
            gameState.highScore = data.highScore;
        }
        if (data.bestScores && typeof data.bestScores === 'object') {
            gameState.bestScores = data.bestScores;
        }
        if (typeof data.soundEnabled === 'boolean') {
            gameState.soundEnabled = data.soundEnabled;
        }
        if (Array.isArray(data.unlockedLevels)) {
            data.unlockedLevels.forEach((levelId) => {
                if (CONFIG.LEVELS[levelId]) {
                    CONFIG.LEVELS[levelId].unlocked = true;
                }
            });
        }
    } catch (err) {
        console.warn('Could not load saved progress:', err);
    }
}

/**
 * Safely save current progress to localStorage.
 */
function saveProgress() {
    try {
        const unlockedLevels = Object.values(CONFIG.LEVELS)
            .filter((lvl) => lvl.unlocked)
            .map((lvl) => lvl.id);

        const payload = {
            highScore: gameState.highScore,
            bestScores: gameState.bestScores,
            unlockedLevels,
            soundEnabled: gameState.soundEnabled
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
        console.warn('Could not save progress:', err);
    }
}

/**
 * Sync the Sound button text and aria-pressed state with gameState.soundEnabled.
 */
function updateSoundButtonUI() {
    if (UI.soundBtn) {
        UI.soundBtn.textContent = gameState.soundEnabled ? 'Sound: On' : 'Sound: Off';
        UI.soundBtn.setAttribute('aria-pressed', String(gameState.soundEnabled));
        UI.soundBtn.classList.toggle('muted', !gameState.soundEnabled);
    }
}

/**
 * Render the 4 level cards into #levelGrid with difficulty badges and lock states.
 */
function renderLevelSelect() {
    if (!UI.levelGrid) {
        return;
    }

    UI.levelGrid.innerHTML = '';

    Object.values(CONFIG.LEVELS).forEach((level) => {
        const diff = CONFIG.DIFFICULTIES[level.difficulty] || CONFIG.DIFFICULTIES.normal;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `level-card${level.unlocked ? '' : ' locked'}`;
        card.disabled = !level.unlocked;

        card.innerHTML = `
            <div class="level-card-header">
                <span class="level-title">${level.name}</span>
                <span class="difficulty-badge difficulty-${level.difficulty}">${diff.label}</span>
            </div>
            <p class="level-desc">${level.description}</p>
            <div class="level-meta">
                <span>${level.bpm} BPM • ${level.durationSeconds}s</span>
                <span>${level.unlocked ? 'Unlocked' : '🔒 Locked'}</span>
            </div>
        `;

        if (level.unlocked) {
            card.addEventListener('click', () => {
                playUiSound(587.33);
                startLevel(level.id);
            });
        }

        UI.levelGrid.appendChild(card);
    });
}

/**
 * Apply a level's configuration and start gameplay.
 * @param {string} levelId
 */
function startLevel(levelId) {
    const level = getLevelConfig(levelId);
    gameState.currentLevelId = level.id;
    gameState.bpm = level.bpm;
    gameState.health = level.health ?? CONFIG.HEALTH.startingHealth;

    if (UI.level) {
        UI.level.textContent = level.name.split(' ')[0];
    }
    if (UI.bpm) {
        UI.bpm.textContent = String(level.bpm);
    }
    updateHealthDisplay();

    startGame(true);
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

    if (UI.nextLevelBtn) {
        UI.nextLevelBtn.addEventListener('click', () => {
            const levelKeys = Object.keys(CONFIG.LEVELS);
            const idx = levelKeys.indexOf(gameState.currentLevelId);
            if (idx !== -1 && idx + 1 < levelKeys.length) {
                playUiSound(587.33);
                startLevel(levelKeys[idx + 1]);
            }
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
        if (nextScreen === SCREENS.ENDED) {
            renderResultScreen();
        }
        render();
    }
}

/**
 * Calculate accuracy and star rating and populate the result screen.
 */
function renderResultScreen() {
    const level = getLevelConfig(gameState.currentLevelId);
    const total = gameState.perfectHits + gameState.goodHits + gameState.misses;
    const accuracy = total > 0
        ? Math.round(((gameState.perfectHits + gameState.goodHits * 0.5) / total) * 100)
        : 0;

    const failed = gameState.health <= 0 || (level.maxMistakes && gameState.mistakes >= level.maxMistakes);
    const qualifyingScore = level.minQualifyingScore || 0;
    const qualified = !failed && gameState.score >= qualifyingScore;

    let stars = 0;
    if (!failed) {
        if (accuracy >= 90) {
            stars = 3;
        } else if (accuracy >= 70) {
            stars = 2;
        } else if (accuracy >= 50) {
            stars = 1;
        }
    }

    if (UI.endedTitle) {
        if (failed) {
            UI.endedTitle.textContent = 'Service Failed!';
        } else if (qualified) {
            UI.endedTitle.textContent = 'Service Complete! Next Level Unlocked!';
        } else {
            UI.endedTitle.textContent = `Need ${qualifyingScore} pts to Unlock Next Level`;
        }
    }
    if (UI.starRating) {
        UI.starRating.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
        UI.starRating.classList.toggle('shine', qualified && stars > 0);
    }
    if (UI.finalScore) {
        UI.finalScore.textContent = String(gameState.score);
    }
    if (UI.accuracy) {
        UI.accuracy.textContent = `${accuracy}%`;
    }
    if (UI.perfectHits) {
        UI.perfectHits.textContent = String(gameState.perfectHits);
    }
    if (UI.goodHits) {
        UI.goodHits.textContent = String(gameState.goodHits);
    }
    if (UI.misses) {
        UI.misses.textContent = String(gameState.misses);
    }

    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
    }
    const prevBest = gameState.bestScores[level.id] || 0;
    if (gameState.score > prevBest) {
        gameState.bestScores[level.id] = gameState.score;
    }

    const levelKeys = Object.keys(CONFIG.LEVELS);
    const idx = levelKeys.indexOf(level.id);
    const hasNextLevel = idx !== -1 && idx + 1 < levelKeys.length;

    if (qualified && hasNextLevel) {
        const nextKey = levelKeys[idx + 1];
        CONFIG.LEVELS[nextKey].unlocked = true;
        renderLevelSelect();
    }

    if (UI.nextLevelBtn) {
        UI.nextLevelBtn.classList.toggle('hidden', !(qualified && hasNextLevel));
    }

    saveProgress();
}

/**
 * Stop the active animation loop if running.
 */
function stopLoop() {
    gameState.isRunning = false;
    audioEngine.stopMusic();
    if (gameState.animationFrameId !== null) {
        cancelAnimationFrame(gameState.animationFrameId);
        gameState.animationFrameId = null;
    }
}

/**
 * Web Audio API engine for BPM-synced background music and cooking SFX.
 */
const audioEngine = {
    ctx: null,
    musicTimerId: null,
    stepIndex: 0,

    ensureContext() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) {
                return null;
            }
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    },

    playTone(freq, duration, type = 'sine', volume = 0.08, filterFreq = 2000) {
        if (!gameState.soundEnabled) {
            return;
        }
        const audioCtx = this.ensureContext();
        if (!audioCtx) {
            return;
        }

        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, now);

        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(now);
        osc.stop(now + duration + 0.02);
    },

    playSfx(type) {
        if (!gameState.soundEnabled) {
            return;
        }
        switch (type) {
            case 'chop':
                this.playTone(320, 0.07, 'triangle', 0.12, 1800);
                break;
            case 'stir':
                this.playTone(440, 0.12, 'sine', 0.08, 1200);
                break;
            case 'fry':
                this.playTone(580, 0.1, 'sawtooth', 0.05, 1400);
                break;
            case 'flip':
                this.playTone(660, 0.11, 'triangle', 0.09, 2200);
                break;
            case 'serve':
                this.playTone(783.99, 0.16, 'sine', 0.1, 3000);
                break;
            case 'miss':
            case 'hazard':
                this.playTone(170, 0.16, 'sawtooth', 0.08, 600);
                break;
            default:
                this.playTone(523.25, 0.12, 'sine', 0.08, 2000);
        }
    },

    startMusic(bpm) {
        this.stopMusic();
        if (!gameState.soundEnabled) {
            return;
        }

        const beatMs = (60 / bpm) * 1000;
        const melody = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 349.23];

        const tick = () => {
            if (!gameState.isRunning || !gameState.soundEnabled) {
                return;
            }
            const note = melody[this.stepIndex % melody.length];
            const isDownbeat = this.stepIndex % 4 === 0;
            this.playTone(note, 0.18, 'triangle', isDownbeat ? 0.05 : 0.035, 1100);
            if (isDownbeat) {
                this.playTone(note / 2, 0.24, 'sine', 0.045, 500);
            }
            this.stepIndex += 1;
        };

        tick();
        this.musicTimerId = setInterval(tick, beatMs);
    },

    stopMusic() {
        if (this.musicTimerId !== null) {
            clearInterval(this.musicTimerId);
            this.musicTimerId = null;
        }
    }
};

/**
 * Toggle sound on/off and update the Sound button state.
 */
function toggleSound() {
    gameState.soundEnabled = !gameState.soundEnabled;
    updateSoundButtonUI();
    saveProgress();

    if (gameState.soundEnabled) {
        playUiSound(587.33);
        if (gameState.isRunning) {
            audioEngine.startMusic(gameState.bpm);
        }
    } else {
        audioEngine.stopMusic();
    }
}

/**
 * Play a gentle cafe chime for menu interactions when sound is enabled.
 * @param {number} frequency
 */
function playUiSound(frequency) {
    audioEngine.playTone(frequency, 0.14, 'sine', 0.08, 2400);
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
        const level = getLevelConfig(gameState.currentLevelId);
        gameState.score = 0;
        gameState.combo = 0;
        gameState.maxCombo = 0;
        gameState.perfectHits = 0;
        gameState.goodHits = 0;
        gameState.misses = 0;
        gameState.mistakes = 0;
        gameState.elapsedTime = 0;
        gameState.beatProgress = 0;
        gameState.beatDuration = 60 / gameState.bpm;
        gameState.nextCueBeat = 2;
        gameState.patternIndex = 0;
        gameState.cues = [];
        gameState.obstacles = [];
        gameState.particles = [];
        gameState.floatingPopups = [];
        gameState.levelTimer = level.durationSeconds || 60;
        gameState.burnTimer = level.mechanics?.burn ? level.mechanics.burnTimerSeconds : 0;
        if (UI.score) {
            UI.score.textContent = '0';
        }
        if (UI.combo) {
            UI.combo.textContent = '0x';
        }
        if (UI.timer) {
            UI.timer.textContent = `${Math.ceil(gameState.levelTimer)}s`;
        }
        updateHealthDisplay();
        scheduleUpcomingCues();
        spawnObstacles(level);
    }

    setScreen(SCREENS.GAMEPLAY);

    if (gameState.isRunning || gameState.animationFrameId !== null) {
        return;
    }

    gameState.isRunning = true;
    gameState.lastTimestamp = performance.now();
    audioEngine.startMusic(gameState.bpm);
    gameState.animationFrameId = requestAnimationFrame(gameLoop);
}

/**
 * Handle keyboard input across screens.
 * @param {KeyboardEvent} event
 */
function handleKeyDown(event) {
    if (event.repeat) {
        return;
    }

    if (event.code === 'Escape' || event.code === 'KeyP') {
        if (gameState.currentScreen === SCREENS.GAMEPLAY) {
            setScreen(SCREENS.PAUSED);
        } else if (gameState.currentScreen === SCREENS.PAUSED) {
            startGame(false);
        } else if (
            event.code === 'Escape' &&
            (gameState.currentScreen === SCREENS.HOW_TO_PLAY ||
                gameState.currentScreen === SCREENS.CREDITS ||
                gameState.currentScreen === SCREENS.LEVEL_SELECT)
        ) {
            setScreen(SCREENS.MENU);
        }
        return;
    }

    if (
        event.code === 'KeyR' &&
        (gameState.currentScreen === SCREENS.GAMEPLAY ||
            gameState.currentScreen === SCREENS.PAUSED ||
            gameState.currentScreen === SCREENS.ENDED)
    ) {
        event.preventDefault();
        playUiSound(523.25);
        startLevel(gameState.currentLevelId);
        return;
    }

    if (gameState.currentScreen === SCREENS.GAMEPLAY) {
        const action = KEY_ACTION_MAP[event.code];
        if (action) {
            event.preventDefault();
            handleCookingAction(action);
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
 * Resolve timing windows (in seconds) for a level, using level overrides or
 * difficulty-scaled defaults.
 * @param {object} level
 */
function getLevelTimingWindows(level) {
    const diff = CONFIG.DIFFICULTIES[level.difficulty] || CONFIG.DIFFICULTIES.normal;
    const custom = level.timingWindows || {};

    return {
        perfectSec: (custom.perfectMs ?? CONFIG.TIMERS.perfectWindowMs * diff.windowMultiplier) / 1000,
        goodSec: (custom.goodMs ?? CONFIG.TIMERS.goodWindowMs * diff.windowMultiplier) / 1000,
        missSec: (custom.missMs ?? CONFIG.TIMERS.hitWindowMs * diff.windowMultiplier) / 1000
    };
}

/**
 * Judge player input timing against a cue's target time.
 * @param {number} inputTime
 * @param {number} targetTime
 * @param {object} level
 * @returns {'PERFECT'|'GOOD'|'MISS'}
 */
function judgeTiming(inputTime, targetTime, level) {
    const diffSec = Math.abs(inputTime - targetTime);
    const windows = getLevelTimingWindows(level);

    if (diffSec <= windows.perfectSec) {
        return 'PERFECT';
    }
    if (diffSec <= windows.goodSec) {
        return 'GOOD';
    }
    return 'MISS';
}

/**
 * Evaluate a player's cooking action against the nearest upcoming cue.
 * @param {string} action
 */
function handleCookingAction(action) {
    const level = getLevelConfig(gameState.currentLevelId);
    const diff = CONFIG.DIFFICULTIES[level.difficulty] || CONFIG.DIFFICULTIES.normal;
    const windows = getLevelTimingWindows(level);

    const targetCue = gameState.cues.find(
        (cue) => !cue.hit && Math.abs(cue.targetTime - gameState.elapsedTime) <= windows.missSec
    );

    if (!targetCue) {
        applyJudgement('MISS', level, diff);
        return;
    }

    if (targetCue.isHazard) {
        targetCue.hit = true;
        applyHazardHit();
        return;
    }

    if (targetCue.step !== action) {
        applyJudgement('MISS', level, diff);
        return;
    }

    targetCue.hit = true;
    audioEngine.playSfx(action);
    let judgement = judgeTiming(gameState.elapsedTime, targetCue.targetTime, level);
    if (judgement === 'PERFECT' && targetCue.isGolden) {
        judgement = 'GOLDEN_PERFECT';
    }
    applyJudgement(judgement, level, diff);
}

/**
 * Award points for successfully avoiding a hazard.
 */
function awardHazardAvoidance() {
    const points = CONFIG.SCORING.HAZARD_AVOIDANCE;
    gameState.score += points;
    if (UI.score) {
        UI.score.textContent = String(gameState.score);
    }
    gameState.feedbackText = `AVOIDED +${points}`;
    gameState.feedbackColor = '#4ea88a';
    gameState.feedbackTimer = CONFIG.TIMERS.feedbackDurationMs / 1000;
}

/**
 * Update the health value shown in the HUD.
 */
function updateHealthDisplay() {
    if (UI.health) {
        UI.health.textContent = String(gameState.health);
    }
}

/**
 * Adjust player health within [0, maxHealth] and end the shift if health reaches 0.
 * @param {number} delta
 */
function applyHealthChange(delta) {
    const level = getLevelConfig(gameState.currentLevelId);
    const maxHealth = level.health ?? CONFIG.HEALTH.maxHealth;
    gameState.health = Math.max(0, Math.min(maxHealth, gameState.health + delta));
    updateHealthDisplay();

    if (gameState.health <= 0 && gameState.currentScreen === SCREENS.GAMEPLAY) {
        setScreen(SCREENS.ENDED);
    }
}

/**
 * Apply hazard damage and reset combo.
 */
function applyHazardHit() {
    const level = getLevelConfig(gameState.currentLevelId);
    const diff = CONFIG.DIFFICULTIES[level.difficulty] || CONFIG.DIFFICULTIES.normal;
    const damage = Math.round(CONFIG.HEALTH.hazardPenalty * diff.penaltyMultiplier);

    gameState.combo = 0;
    if (UI.combo) {
        UI.combo.textContent = '0x';
    }
    gameState.feedbackText = `HAZARD -${damage} HP`;
    gameState.feedbackColor = '#f28482';
    gameState.feedbackTimer = CONFIG.TIMERS.feedbackDurationMs / 1000;
    playUiSound(180);
    applyHealthChange(-damage);
}

/**
 * Spawn lightweight burst particles at (x, y) for cooking/judgement feedback.
 * @param {number} x
 * @param {number} y
 * @param {string} color
 * @param {number} count
 */
function spawnParticles(x, y, color, count) {
    if (gameState.particles.length > 60) {
        gameState.particles.splice(0, count);
    }

    for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 55 + Math.random() * 75;
        gameState.particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 20,
            life: 0.45 + Math.random() * 0.2,
            maxLife: 0.65,
            size: 3 + Math.random() * 3,
            color
        });
    }
}

/**
 * Spawn a floating score/feedback popup at (x, y).
 * @param {number} x
 * @param {number} y
 * @param {string} text
 * @param {string} color
 */
function spawnFloatingPopup(x, y, text, color) {
    if (gameState.floatingPopups.length > 12) {
        gameState.floatingPopups.shift();
    }

    gameState.floatingPopups.push({
        x,
        y,
        vy: -48,
        text,
        color,
        life: 0.7,
        maxLife: 0.7
    });
}

/**
 * Apply score, combo bonus, health, and visual/audio feedback for a judgement.
 * @param {'GOLDEN_PERFECT'|'PERFECT'|'GOOD'|'MISS'} judgement
 * @param {object} level
 * @param {object} diff
 */
function applyJudgement(judgement, level, diff) {
    if (judgement === 'GOLDEN_PERFECT' || judgement === 'PERFECT' || judgement === 'GOOD') {
        gameState.combo += 1;
        if (judgement === 'GOOD') {
            gameState.goodHits += 1;
        } else {
            gameState.perfectHits += 1;
        }
        if (gameState.combo > gameState.maxCombo) {
            gameState.maxCombo = gameState.combo;
        }
        const basePoints = CONFIG.SCORING[judgement] || CONFIG.SCORING.GOOD;
        const comboBonus = Math.min(
            (gameState.combo - 1) * CONFIG.SCORING.COMBO_BONUS_PER_STEP,
            CONFIG.SCORING.MAX_COMBO_BONUS
        );
        const totalPoints = Math.round((basePoints + comboBonus) * diff.scoreMultiplier);
        gameState.score += totalPoints;

        if (judgement === 'PERFECT' || judgement === 'GOLDEN_PERFECT') {
            applyHealthChange(CONFIG.HEALTH.hitRecovery);
        }

        if (level.mechanics?.burn) {
            const maxBurn = level.mechanics.burnTimerSeconds;
            gameState.burnTimer = Math.min(maxBurn, gameState.burnTimer + 4.5);
        }

        if (UI.score) {
            UI.score.textContent = String(gameState.score);
        }
        if (UI.combo) {
            UI.combo.textContent = `${gameState.combo}x`;
            UI.combo.classList.remove('combo-pop', 'combo-reset');
            void UI.combo.offsetWidth;
            UI.combo.classList.add('combo-pop');
        }

        const label = judgement === 'GOLDEN_PERFECT' ? 'GOLDEN PERFECT!' : `${judgement}!`;
        const color =
            judgement === 'GOLDEN_PERFECT' ? '#ffd166' : judgement === 'PERFECT' ? '#4ea88a' : '#f6bd60';
        const particleCount = judgement === 'GOLDEN_PERFECT' ? 14 : judgement === 'PERFECT' ? 10 : 6;

        gameState.feedbackText = `${label} +${totalPoints}`;
        gameState.feedbackColor = color;
        gameState.feedbackTimer = CONFIG.TIMERS.feedbackDurationMs / 1000;

        const targetX = CONFIG.CANVAS_WIDTH / 2;
        const targetY = CONFIG.CANVAS_HEIGHT * 0.45;
        spawnParticles(targetX, targetY, color, particleCount);
        spawnFloatingPopup(targetX, targetY - 18, `+${totalPoints}`, color);

        playUiSound(judgement === 'GOLDEN_PERFECT' ? 783.99 : judgement === 'PERFECT' ? 659.25 : 523.25);
    } else {
        gameState.combo = 0;
        gameState.misses += 1;
        if (UI.combo) {
            UI.combo.textContent = '0x';
            UI.combo.classList.remove('combo-pop', 'combo-reset');
            void UI.combo.offsetWidth;
            UI.combo.classList.add('combo-reset');
        }
        gameState.feedbackText = 'MISS';
        gameState.feedbackColor = '#f28482';
        gameState.feedbackTimer = CONFIG.TIMERS.feedbackDurationMs / 1000;

        const targetX = CONFIG.CANVAS_WIDTH / 2;
        const targetY = CONFIG.CANVAS_HEIGHT * 0.45;
        spawnParticles(targetX, targetY, '#f28482', 5);
        spawnFloatingPopup(targetX, targetY - 18, 'MISS', '#f28482');

        playUiSound(220);

        const penalty = Math.round(CONFIG.HEALTH.missPenalty * diff.penaltyMultiplier);
        applyHealthChange(-penalty);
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
 * Schedule cooking cues ahead of the current elapsed time using target beat timing (60 / BPM).
 */
function scheduleUpcomingCues() {
    const level = getLevelConfig(gameState.currentLevelId);
    const pattern = CONFIG.COOKING_PATTERNS[level.pattern] || CONFIG.COOKING_PATTERNS.afternoonRush;
    const beatDuration = 60 / gameState.bpm;
    gameState.beatDuration = beatDuration;

    const lookaheadBeats = 4;
    const lookaheadTime = gameState.elapsedTime + beatDuration * lookaheadBeats;

    while (gameState.nextCueBeat * beatDuration <= lookaheadTime) {
        const targetTime = gameState.nextCueBeat * beatDuration;
        const stepName = pattern[gameState.patternIndex % pattern.length];

        const hazardProb = level.mechanics?.hazards ? (level.mechanics.hazardProbability ?? 0.2) : 0;
        const bonusProb = level.mechanics?.bonusCues ? (level.mechanics.bonusProbability ?? 0.2) : 0;

        const isHazard = hazardProb > 0 && Math.random() < hazardProb;
        const isGolden = !isHazard && bonusProb > 0 && Math.random() < bonusProb;

        gameState.cues.push({
            id: gameState.nextCueBeat,
            step: stepName,
            targetBeat: gameState.nextCueBeat,
            targetTime,
            isHazard,
            isGolden,
            hit: false
        });

        gameState.patternIndex += 1;
        gameState.nextCueBeat += level.beatInterval || 1;
    }
}

/**
 * Update game state, BPM beat progress, and scheduled cooking cues.
 * @param {number} deltaTime - Seconds since last frame.
 */
function update(deltaTime) {
    gameState.elapsedTime += deltaTime;

    const beatDuration = 60 / gameState.bpm;
    gameState.beatDuration = beatDuration;
    gameState.beatProgress = (gameState.elapsedTime % beatDuration) / beatDuration;

    scheduleUpcomingCues();

    const level = getLevelConfig(gameState.currentLevelId);
    const diff = CONFIG.DIFFICULTIES[level.difficulty] || CONFIG.DIFFICULTIES.normal;
    const windows = getLevelTimingWindows(level);

    const remainingCues = [];
    gameState.cues.forEach((cue) => {
        if (cue.hit) {
            return;
        }
        if (gameState.elapsedTime - cue.targetTime > windows.missSec) {
            if (cue.isHazard) {
                awardHazardAvoidance();
            } else {
                applyJudgement('MISS', level, diff);
            }
        } else {
            remainingCues.push(cue);
        }
    });
    gameState.cues = remainingCues;

    if (gameState.feedbackTimer > 0) {
        gameState.feedbackTimer = Math.max(0, gameState.feedbackTimer - deltaTime);
    }

    // Update moving kitchen obstacles
    gameState.obstacles.forEach((obs) => {
        obs.x += obs.vx * deltaTime;
        if (obs.x - obs.radius <= obs.minX) {
            obs.x = obs.minX + obs.radius;
            obs.vx = Math.abs(obs.vx);
        } else if (obs.x + obs.radius >= obs.maxX) {
            obs.x = obs.maxX - obs.radius;
            obs.vx = -Math.abs(obs.vx);
        }
    });

    // Update particles
    gameState.particles = gameState.particles.filter((p) => {
        p.x += p.vx * deltaTime;
        p.y += p.vy * deltaTime;
        p.vy += 120 * deltaTime;
        p.life -= deltaTime;
        return p.life > 0;
    });

    // Update floating score popups
    gameState.floatingPopups = gameState.floatingPopups.filter((pop) => {
        pop.y += pop.vy * deltaTime;
        pop.life -= deltaTime;
        return pop.life > 0;
    });

    // Level timer countdown
    gameState.levelTimer = Math.max(0, gameState.levelTimer - deltaTime);
    if (UI.timer) {
        UI.timer.textContent = `${Math.ceil(gameState.levelTimer)}s`;
    }
    if (gameState.levelTimer <= 0) {
        setScreen(SCREENS.ENDED);
        return;
    }

    // Burn countdown (when enabled for the level)
    if (level.mechanics?.burn) {
        gameState.burnTimer -= deltaTime;
        if (gameState.burnTimer <= 0) {
            gameState.score = Math.max(0, gameState.score - 100);
            gameState.mistakes += 1;
            if (UI.score) {
                UI.score.textContent = String(gameState.score);
            }

            gameState.feedbackText = 'BURNED! -100 PTS / -20 HP';
            gameState.feedbackColor = '#f28482';
            gameState.feedbackTimer = CONFIG.TIMERS.feedbackDurationMs / 1000;
            playUiSound(160);

            applyHealthChange(-20);

            if (level.maxMistakes && gameState.mistakes >= level.maxMistakes && gameState.currentScreen === SCREENS.GAMEPLAY) {
                setScreen(SCREENS.ENDED);
                return;
            }

            if (gameState.currentScreen === SCREENS.GAMEPLAY) {
                gameState.burnTimer = level.mechanics.burnTimerSeconds;
            }
        }
    }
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
 * Render charming kitchen utensils and ingredients on the counter.
 */
function renderKitchenProps() {
    const counterY = CONFIG.CANVAS_HEIGHT - 130;

    // Utensil crock (left side) with wooden spoon & whisk
    ctx.save();
    ctx.fillStyle = '#f4c2c2';
    ctx.fillRect(72, counterY - 38, 34, 38);
    ctx.fillStyle = '#ffe5ec';
    ctx.fillRect(69, counterY - 42, 40, 6);

    // Wooden spoon
    ctx.strokeStyle = '#c88a55';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(82, counterY - 42);
    ctx.lineTo(76, counterY - 68);
    ctx.stroke();
    ctx.fillStyle = '#c88a55';
    ctx.beginPath();
    ctx.ellipse(75, counterY - 72, 6, 9, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Whisk
    ctx.strokeStyle = '#d9d9d9';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(96, counterY - 42);
    ctx.lineTo(102, counterY - 68);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(103, counterY - 72, 6, 8, 0.2, 0, Math.PI * 2);
    ctx.stroke();

    // Flour jar (left-center)
    ctx.fillStyle = 'rgba(255, 249, 242, 0.9)';
    ctx.fillRect(130, counterY - 44, 36, 44);
    ctx.fillStyle = '#f28482';
    ctx.fillRect(128, counterY - 50, 40, 8);
    ctx.fillStyle = '#4a2c2a';
    ctx.font = '700 9px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FLOUR', 148, counterY - 18);

    // Bowl of strawberries (right side)
    ctx.fillStyle = '#fff1e6';
    ctx.beginPath();
    ctx.arc(640, counterY - 16, 26, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#f28482';
    [628, 640, 652].forEach((sx, idx) => {
        ctx.beginPath();
        ctx.arc(sx, counterY - 20 - (idx % 2) * 5, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4ea88a';
        ctx.fillRect(sx - 2, counterY - 28 - (idx % 2) * 5, 4, 3);
        ctx.fillStyle = '#f28482';
    });

    // Steaming pastel teacup (far right)
    ctx.fillStyle = '#ffe5ec';
    ctx.fillRect(700, counterY - 26, 28, 26);
    ctx.strokeStyle = '#ffe5ec';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(728, counterY - 14, 7, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    const steamOffset = Math.sin(gameState.elapsedTime * 3) * 3;
    ctx.strokeStyle = 'rgba(255, 249, 242, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(710, counterY - 32);
    ctx.quadraticCurveTo(710 + steamOffset, counterY - 44, 712, counterY - 54);
    ctx.moveTo(720, counterY - 32);
    ctx.quadraticCurveTo(720 - steamOffset, counterY - 44, 722, counterY - 54);
    ctx.stroke();
    ctx.restore();
}

/**
 * Render Aria Belle, the adult chef, with chocolate-brown hair, hazel eyes,
 * strawberry hair clip, pink chef outfit, and subtle idle animations.
 */
function renderAriaBelle() {
    const baseX = CONFIG.CANVAS_WIDTH / 2;
    const counterY = CONFIG.CANVAS_HEIGHT - 130;
    const idleBob = Math.sin(gameState.elapsedTime * 3.2) * 2.5;
    const y = counterY + idleBob;

    ctx.save();

    // Back chocolate-brown hair
    ctx.fillStyle = '#4b2e23';
    ctx.beginPath();
    ctx.arc(baseX, y - 92, 34, Math.PI, 0);
    ctx.lineTo(baseX + 36, y - 48);
    ctx.lineTo(baseX - 36, y - 48);
    ctx.closePath();
    ctx.fill();

    // Pink chef outfit (jacket)
    ctx.fillStyle = '#f7a1a8';
    ctx.beginPath();
    ctx.roundRect(baseX - 30, y - 62, 60, 62, [14, 14, 0, 0]);
    ctx.fill();

    // Cream apron
    ctx.fillStyle = '#fff9f2';
    ctx.fillRect(baseX - 18, y - 44, 36, 44);

    // Collar & buttons
    ctx.fillStyle = '#ffe5ec';
    ctx.beginPath();
    ctx.moveTo(baseX - 14, y - 62);
    ctx.lineTo(baseX, y - 48);
    ctx.lineTo(baseX + 14, y - 62);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f28482';
    ctx.beginPath();
    ctx.arc(baseX - 8, y - 34, 2.5, 0, Math.PI * 2);
    ctx.arc(baseX + 8, y - 34, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Neck & Head
    ctx.fillStyle = '#fbdcc4';
    ctx.fillRect(baseX - 7, y - 70, 14, 12);
    ctx.beginPath();
    ctx.arc(baseX, y - 90, 26, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(242, 132, 130, 0.45)';
    ctx.beginPath();
    ctx.ellipse(baseX - 14, y - 84, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(baseX + 14, y - 84, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hazel eyes with occasional blink
    const isBlinking = Math.sin(gameState.elapsedTime * 1.4) > 0.97;
    if (isBlinking) {
        ctx.strokeStyle = '#4b2e23';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(baseX - 14, y - 91);
        ctx.lineTo(baseX - 6, y - 91);
        ctx.moveTo(baseX + 6, y - 91);
        ctx.lineTo(baseX + 14, y - 91);
        ctx.stroke();
    } else {
        ctx.fillStyle = '#7c6238';
        ctx.beginPath();
        ctx.arc(baseX - 10, y - 91, 4, 0, Math.PI * 2);
        ctx.arc(baseX + 10, y - 91, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(baseX - 8.5, y - 92.5, 1.4, 0, Math.PI * 2);
        ctx.arc(baseX + 11.5, y - 92.5, 1.4, 0, Math.PI * 2);
        ctx.fill();
    }

    // Gentle smile
    ctx.strokeStyle = '#8c4a47';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(baseX, y - 82, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Chocolate-brown bangs
    ctx.fillStyle = '#4b2e23';
    ctx.beginPath();
    ctx.arc(baseX, y - 96, 26, Math.PI, 0);
    ctx.fill();

    // Strawberry hair clip (right side of her hair)
    ctx.fillStyle = '#f28482';
    ctx.beginPath();
    ctx.arc(baseX + 18, y - 103, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4ea88a';
    ctx.fillRect(baseX + 16, y - 109, 4, 3);

    // Chef toque (hat)
    ctx.fillStyle = '#fff9f2';
    ctx.beginPath();
    ctx.arc(baseX - 10, y - 124, 11, 0, Math.PI * 2);
    ctx.arc(baseX + 10, y - 124, 11, 0, Math.PI * 2);
    ctx.arc(baseX, y - 128, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(baseX - 16, y - 120, 32, 10);

    ctx.restore();
}

/**
 * Spawn patrolling kitchen obstacles with level-dependent speed.
 * @param {object} level
 */
function spawnObstacles(level) {
    gameState.obstacles = [];
    if (!level.mechanics?.obstacles) {
        return;
    }

    const speed = 90 + Math.max(0, level.bpm - 100) * 1.8;
    const laneY = CONFIG.CANVAS_HEIGHT * 0.45 + 52;

    gameState.obstacles.push({
        x: 180,
        y: laneY,
        vx: speed,
        radius: 18,
        minX: 70,
        maxX: CONFIG.CANVAS_WIDTH - 70,
        icon: '🛒'
    });

    if (level.difficulty === 'hard' || level.difficulty === 'master') {
        gameState.obstacles.push({
            x: CONFIG.CANVAS_WIDTH - 180,
            y: laneY,
            vx: -speed * 1.15,
            radius: 18,
            minX: 70,
            maxX: CONFIG.CANVAS_WIDTH - 70,
            icon: '🫖'
        });
    }
}

/**
 * Render moving kitchen obstacles.
 */
function renderObstacles() {
    if (!gameState.obstacles.length) {
        return;
    }

    ctx.save();
    gameState.obstacles.forEach((obs) => {
        ctx.fillStyle = 'rgba(242, 132, 130, 0.25)';
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, obs.radius + 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff1e6';
        ctx.strokeStyle = '#f28482';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, obs.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '16px "Segoe UI Emoji", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(obs.icon, obs.x, obs.y + 1);
    });
    ctx.restore();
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
    renderKitchenProps();
    renderAriaBelle();
    renderObstacles();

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

    // Render scheduled cooking cues moving toward the target beat ring
    const leadTime = gameState.beatDuration * 2;
    const spawnX = width - 80;
    gameState.cues.forEach((cue) => {
        const timeUntilHit = cue.targetTime - gameState.elapsedTime;
        const progress = 1 - timeUntilHit / leadTime;
        if (progress < 0 || progress > 1.15) {
            return;
        }

        const action = CONFIG.COOKING_ACTIONS[cue.step] || CONFIG.COOKING_ACTIONS.chop;
        const cueX = spawnX + (centerX - spawnX) * progress;

        ctx.fillStyle = cue.isHazard ? '#e63946' : cue.isGolden ? '#ffd166' : action.color;
        ctx.beginPath();
        ctx.arc(cueX, centerY, 16, 0, Math.PI * 2);
        ctx.fill();

        if (cue.isGolden || cue.isHazard) {
            ctx.strokeStyle = '#fff9f2';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        ctx.fillStyle = '#24160e';
        ctx.font = '14px "Segoe UI Emoji", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cue.isHazard ? '🔥' : cue.isGolden ? '⭐' : action.icon, cueX, centerY + 1);

        ctx.fillStyle = cue.isHazard ? '#ffb3b3' : cue.isGolden ? '#ffd166' : '#fff9f2';
        ctx.font = '700 10px "Segoe UI", sans-serif';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(cue.isHazard ? 'AVOID!' : action.label, cueX, centerY - 22);
    });

    // Upcoming cues preview strip at top-center
    const upcoming = gameState.cues.filter((c) => !c.hit).slice(0, 4);
    if (upcoming.length > 0) {
        const boxWidth = 76;
        const gap = 8;
        const totalWidth = upcoming.length * boxWidth + (upcoming.length - 1) * gap;
        const startX = (width - totalWidth) / 2;

        upcoming.forEach((cue, idx) => {
            const action = CONFIG.COOKING_ACTIONS[cue.step] || CONFIG.COOKING_ACTIONS.chop;
            const x = startX + idx * (boxWidth + gap);
            const y = 18;

            ctx.fillStyle = idx === 0 ? 'rgba(255, 249, 242, 0.22)' : 'rgba(255, 249, 242, 0.1)';
            ctx.beginPath();
            ctx.roundRect(x, y, boxWidth, 30, 8);
            ctx.fill();

            ctx.fillStyle = action.color;
            ctx.beginPath();
            ctx.arc(x + 14, y + 15, 6, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#fff9f2';
            ctx.font = '700 11px "Segoe UI", sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(action.label, x + 25, y + 15);
        });
    }
    ctx.restore();

    // Hit/miss feedback text
    if (gameState.feedbackTimer > 0 && gameState.feedbackText) {
        ctx.fillStyle = gameState.feedbackColor;
        ctx.font = '800 20px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(gameState.feedbackText, centerX, laneY - 48);
    }

    // Render particles
    if (gameState.particles.length > 0) {
        ctx.save();
        gameState.particles.forEach((p) => {
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.restore();
    }

    // Render floating score popups
    if (gameState.floatingPopups.length > 0) {
        ctx.save();
        ctx.font = '800 16px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        gameState.floatingPopups.forEach((pop) => {
            ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
            ctx.fillStyle = pop.color;
            ctx.fillText(pop.text, pop.x, pop.y);
        });
        ctx.restore();
    }

    // Animated canvas combo badge
    if (gameState.isRunning && gameState.combo >= 2) {
        const comboScale = 1 + Math.min(gameState.feedbackTimer, 0.25) * 0.6;
        ctx.save();
        ctx.translate(centerX, laneY - 76);
        ctx.scale(comboScale, comboScale);
        ctx.fillStyle = '#ffe5ec';
        ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${gameState.combo}x COMBO!`, 0, 0);
        ctx.restore();
    }

    // Level timer & burn countdown display
    if (gameState.isRunning) {
        const level = getLevelConfig(gameState.currentLevelId);
        ctx.fillStyle = '#fff9f2';
        ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`Time: ${Math.ceil(gameState.levelTimer)}s`, 22, 34);

        if (level.mechanics?.burn) {
            const isUrgent = gameState.burnTimer <= 3;
            ctx.fillStyle = isUrgent ? '#f28482' : '#f6bd60';
            ctx.textAlign = 'right';
            ctx.fillText(`Burn: ${gameState.burnTimer.toFixed(1)}s`, width - 22, 34);
        }
    }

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
