const toggle = document.getElementById('sidebar-toggle');
const sidebar = document.getElementById('sidebar');
const closeButton = document.getElementById('sidebar-close');
const links = [...sidebar.querySelectorAll('.section-links a')];
const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let closing = false;
let closeTimer;
let focusAfterClose = toggle;
let scrollFrame;
let navigatingTo;
let navigationTimer;

// Pin the sidebar highlight to the clicked destination while the page scrolls.
function finishNavigation() {
    clearTimeout(navigationTimer);
    navigatingTo = undefined;
    syncCurrentSection();
}

function beginNavigation(id) {
    clearTimeout(navigationTimer);
    navigatingTo = id;
    setCurrentSection(id);
    // Also release the lock when clicking a section already in view.
    navigationTimer = setTimeout(finishNavigation, 1500);
}

function finishClose() {
    clearTimeout(closeTimer);
    sidebar.close();
    sidebar.classList.remove('is-closing', 'is-opening');
    toggle.setAttribute('aria-expanded', 'false');
    closing = false;
    focusAfterClose.focus({ preventScroll: true });
}

function closeSidebar(focusTarget = toggle) {
    if (!sidebar.open) return;
    focusAfterClose = focusTarget;
    if (closing) return;
    closing = true;

    if (reducedMotion.matches) {
        finishClose();
        return;
    }

    sidebar.classList.add('is-closing');
    // Fallback if a transition is interrupted or transitionend is unavailable.
    closeTimer = setTimeout(finishClose, 350);
}

function openSidebar() {
    if (sidebar.open) return;
    sidebar.classList.add('is-opening');
    sidebar.show();
    sidebar.getBoundingClientRect();
    sidebar.classList.remove('is-opening');
    toggle.setAttribute('aria-expanded', 'true');
}

function setCurrentSection(id) {
    for (const link of links) {
        if (link.hash === `#${id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
    }
}

function syncCurrentSection() {
    scrollFrame = undefined;
    if (navigatingTo) return;
    let current = sections[0];

    for (const section of sections) {
        if (section.getBoundingClientRect().top <= 110) current = section;
    }

    // Short sections may never reach the top before the document ends.
    if (window.scrollY > 0 && window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
        current = sections[sections.length - 1];
    }

    setCurrentSection(current.id);
}

function syncHash() {
    const id = location.hash.slice(1);
    if (sections.some((section) => section.id === id)) setCurrentSection(id);
    else syncCurrentSection();
}

toggle.addEventListener('click', openSidebar);
closeButton.addEventListener('click', () => closeSidebar());
sidebar.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeSidebar();
});
sidebar.addEventListener('transitionend', (event) => {
    if (event.target === sidebar && event.propertyName === 'clip-path' && closing) finishClose();
});
reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && closing) finishClose();
});

// Preserve native anchor navigation, URL history, and modified-click behavior.
sidebar.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    if (links.includes(link)) {
        const target = document.getElementById(link.hash.slice(1));
        target.setAttribute('tabindex', '-1');
        beginNavigation(target.id);
    }
});

document.addEventListener('click', (event) => {
    if (sidebar.open && !sidebar.contains(event.target) && !toggle.contains(event.target)) {
        // Leave focus on an outside control when the user clicked one.
        const active = document.activeElement;
        closeSidebar(active !== document.body && !sidebar.contains(active) ? active : toggle);
    }
});
document.addEventListener('keydown', (event) => {
    if (sidebar.open && event.key === 'Escape') {
        event.preventDefault();
        closeSidebar();
    }
});
window.addEventListener('scroll', () => {
    if (navigatingTo) {
        clearTimeout(navigationTimer);
        navigationTimer = setTimeout(finishNavigation, 180);
    }
    if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(syncCurrentSection);
}, { passive: true });
window.addEventListener('scrollend', finishNavigation);
// Manual page scrolling can interrupt an in-progress navigation.
for (const type of ['wheel', 'touchstart']) {
    document.addEventListener(type, (event) => {
        if (navigatingTo && !sidebar.contains(event.target)) finishNavigation();
    }, { passive: true });
}
document.addEventListener('keydown', (event) => {
    if (navigatingTo && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
        finishNavigation();
    }
});
window.addEventListener('resize', syncCurrentSection);
window.addEventListener('hashchange', syncHash);
syncHash();
