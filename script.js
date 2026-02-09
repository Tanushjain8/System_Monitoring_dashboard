// Configuration parameters for monitoring thresholds
const CONFIG = {
    temp: {
        warning: 70,
        critical: 90,
        min: 20,
        max: 110,
        unit: '°C'
    },
    pressure: {
        warning: 15,
        critical: 22,
        min: 5,
        max: 30,
        unit: 'bar'
    },
    flow: {
        warning: 12,
        critical: 18,
        min: 2,
        max: 25,
        unit: 'L/s'
    },
    updateInterval: 3000 // 3 seconds
};

// Application State
let state = {
    isMonitoring: true,
    data: {
        temp: { current: 42, previous: 42 },
        pressure: { current: 12, previous: 12 },
        flow: { current: 8, previous: 8 }
    },
    timer: null
};

// DOM Elements
const elements = {
    temp: {
        card: document.getElementById('temp-card'),
        value: document.getElementById('temp-value'),
        trend: document.getElementById('temp-trend'),
        status: document.getElementById('temp-status-text')
    },
    pressure: {
        card: document.getElementById('pressure-card'),
        value: document.getElementById('pressure-value'),
        trend: document.getElementById('pressure-trend'),
        status: document.getElementById('pressure-status-text')
    },
    flow: {
        card: document.getElementById('flow-card'),
        value: document.getElementById('flow-value'),
        trend: document.getElementById('flow-trend'),
        status: document.getElementById('flow-status-text')
    },
    toggleBtn: document.getElementById('toggle-btn'),
    timestamp: document.getElementById('timestamp')
};

/**
 * Initialize the application
 */
function init() {
    updateUI();
    startMonitoring();
    
    // Event Listeners
    elements.toggleBtn.addEventListener('click', toggleMonitoring);
}

/**
 * Start the monitoring interval
 */
function startMonitoring() {
    state.isMonitoring = true;
    state.timer = setInterval(updateData, CONFIG.updateInterval);
    updateControlsUI();
}

/**
 * Pause the monitoring interval
 */
function stopMonitoring() {
    state.isMonitoring = false;
    clearInterval(state.timer);
    updateControlsUI();
}

/**
 * Toggle between start and pause
 */
function toggleMonitoring() {
    if (state.isMonitoring) {
        stopMonitoring();
    } else {
        startMonitoring();
    }
}

/**
 * Generate mock data and update state
 */
function updateData() {
    // Helper to generate random value with slight drift
    const getNextValue = (prev, min, max) => {
        const drift = (Math.random() - 0.5) * 10;
        let next = prev + drift;
        return Math.max(min, Math.min(max, next)).toFixed(1);
    };

    // Update state
    for (const key in state.data) {
        state.data[key].previous = state.data[key].current;
        state.data[key].current = parseFloat(getNextValue(
            state.data[key].current, 
            CONFIG[key].min, 
            CONFIG[key].max
        ));
    }

    updateUI();
}

/**
 * Update the entire UI based on current state
 */
function updateUI() {
    const now = new Date();
    elements.timestamp.textContent = now.toLocaleTimeString();

    for (const key in state.data) {
        const current = state.data[key].current;
        const previous = state.data[key].previous;
        const config = CONFIG[key];
        const ui = elements[key];

        // Update Value
        ui.value.textContent = current;

        // Update Trend Indicator
        if (current > previous) {
            ui.trend.textContent = '▲ RISING';
            ui.trend.className = 'trend up';
        } else if (current < previous) {
            ui.trend.textContent = '▼ FALLING';
            ui.trend.className = 'trend down';
        } else {
            ui.trend.textContent = '▬ STEADY';
            ui.trend.className = 'trend';
        }

        // Update Status and Thresholds
        let status = 'normal';
        let statusLabel = 'System Normal';

        if (current >= config.critical) {
            status = 'critical';
            statusLabel = 'Critical Alert';
        } else if (current >= config.warning) {
            status = 'warning';
            statusLabel = 'Warning Threshold';
        }

        ui.card.setAttribute('data-status', status);
        ui.status.textContent = statusLabel;
    }
}

/**
 * Update button appearance based on state
 */
function updateControlsUI() {
    if (state.isMonitoring) {
        elements.toggleBtn.textContent = 'Pause Monitoring';
        elements.toggleBtn.classList.remove('paused');
    } else {
        elements.toggleBtn.textContent = 'Resume Monitoring';
        elements.toggleBtn.classList.add('paused');
    }
}

// Kick off
init();
