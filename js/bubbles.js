const bubbles = document.querySelector('.background-bubbles');

function updateVisibility() {
    bubbles.classList.toggle('is-paused', document.hidden);
}

// CSS handles the animation; pause it while the tab is hidden.
document.addEventListener('visibilitychange', updateVisibility);
updateVisibility();
