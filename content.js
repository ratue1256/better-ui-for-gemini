console.log("Gemini UI Enhancer: Initializing with LCP optimization...");

// ===== UTILITIES =====
function debounce(func, wait) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            try {
                func.apply(this, args);
            } catch (e) {
                console.error("Gemini UI Enhancer Error:", e);
            }
        }, wait);
    };
}

function addClass(element, className) {
    if (element && !element.classList.contains(className)) {
        element.classList.add(className);
    }
}

// Element cache
const elementCache = {
    sidebar: null,
    input: null,
    main: null,
    lastUpdate: 0
};

// ===== LCP OPTIMIZATION =====
function optimizeLCP() {
    try {
        // Target h1 elements immediately
        const h1Elements = document.querySelectorAll('h1.gds-display-m, .gds-display-m, .logo-pill-label-container span');
        h1Elements.forEach(el => {
            el.style.setProperty('font-family', "'Inter', 'Roboto', sans-serif", 'important');
        });
    } catch (e) { }
}

// ===== HEURISTIC DETECTION =====
function findSidebar() {
    const now = Date.now();
    if (elementCache.sidebar && document.contains(elementCache.sidebar) && (now - elementCache.lastUpdate) < 3000) {
        return elementCache.sidebar;
    }

    let sidebar = document.querySelector('mat-sidenav, [role="navigation"], aside, .input-area-switch-label');

    if (!sidebar) {
        const candidates = document.querySelectorAll('div, section, nav');
        for (const el of candidates) {
            const rect = el.getBoundingClientRect();
            if (rect.left === 0 && rect.width > 200 && rect.width < 450 && rect.height > window.innerHeight * 0.7) {
                sidebar = el;
                break;
            }
        }
    }

    if (sidebar) {
        elementCache.sidebar = sidebar;
        elementCache.lastUpdate = now;
    }
    return sidebar;
}

function findInputArea() {
    const now = Date.now();
    if (elementCache.input && document.contains(elementCache.input) && (now - elementCache.lastUpdate) < 3000) {
        return elementCache.input;
    }

    // Target the specific wrapper seen in the logs
    let inputArea = document.querySelector('.text-input-field') ||
        document.querySelector('.text-input-field_textarea-wrapper') ||
        document.querySelector('[role="textbox"]')?.closest('div');

    if (inputArea) {
        elementCache.input = inputArea;
        elementCache.lastUpdate = now;
    }
    return inputArea;
}

function findMainArea() {
    const now = Date.now();
    if (elementCache.main && document.contains(elementCache.main) && (now - elementCache.lastUpdate) < 3000) {
        return elementCache.main;
    }

    let main = document.querySelector('main, infinite-scroller, .chat-history');

    if (main) {
        elementCache.main = main;
        elementCache.lastUpdate = now;
    }
    return main;
}

// ===== CONVERSATION CARDS =====
function styleConversationCards() {
    try {
        // Only mark top-level containers to avoid nesting bugs
        const userQueries = document.querySelectorAll('user-query:not(.user-query-styled)');
        userQueries.forEach(el => addClass(el, 'user-query-styled'));

        const modelResponses = document.querySelectorAll('model-response:not(.model-response-styled)');
        modelResponses.forEach(el => addClass(el, 'model-response-styled'));

        // Cleanup: remove potential styling from children that might have inherited global classes
        const nestedBoxes = document.querySelectorAll('.user-query-styled .user-query-container .user-query-container');
        nestedBoxes.forEach(el => el.classList.remove('user-query-container'));
    } catch (e) {
        console.warn("Card styling failed", e);
    }
}

// ===== MAIN OPTIMIZATION FUNCTION =====
function optimizeInterface() {
    optimizeLCP();

    const sidebar = findSidebar();
    if (sidebar) addClass(sidebar, 'gemini-ux-sidebar');

    const input = findInputArea();
    if (input) addClass(input, 'gemini-ux-input');

    const main = findMainArea();
    if (main) addClass(main, 'gemini-ux-main');

    styleConversationCards();
}

// ===== INITIALIZATION =====
// Immediate LCP optimization
optimizeLCP();

// Wait for DOM
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(optimizeInterface, 200));
} else {
    setTimeout(optimizeInterface, 200);
}

// ===== MUTATION OBSERVER =====
const observer = new MutationObserver(debounce(() => {
    if (document.visibilityState === 'visible') {
        optimizeInterface();
    }
}, 300));

function startObserver() {
    if (document.body) {
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        optimizeInterface();
    } else {
        // Try again in a bit if body is not ready
        setTimeout(startObserver, 50);
    }
}

// Start carefully
startObserver();

// Pause observer when tab is hidden
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
        observer.disconnect();
    } else {
        startObserver();
    }
});
