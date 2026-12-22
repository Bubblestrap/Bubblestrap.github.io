// Keep the panel height timing separate from the icon rotation in css/faq.css.
const FAQ_DURATION_MS = 320;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function setupAccordion(item) {
    const summary = item.querySelector('summary');
    const answer = item.querySelector('.faq-answer');
    let animation;
    let expanded = item.open;

    function finishAnimation() {
        if (animation) {
            animation.onfinish = null;
            animation.cancel();
            animation = undefined;
        }

        item.open = expanded;
        item.style.height = '';
        item.style.overflow = '';
        item.classList.remove('is-closing');
    }

    function toggleAnswer(event) {
        event.preventDefault();
        const startHeight = item.getBoundingClientRect().height;
        expanded = animation ? !expanded : !item.open;

        if (animation) {
            animation.onfinish = null;
            animation.cancel();
        }

        if (reducedMotion.matches || typeof item.animate !== 'function') {
            finishAnimation();
            return;
        }

        item.open = true;
        item.classList.toggle('is-closing', !expanded);
        const style = getComputedStyle(item);
        const borderHeight = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
        const endHeight = summary.offsetHeight + (expanded ? answer.offsetHeight : 0) + borderHeight;

        item.style.height = `${startHeight}px`;
        item.style.overflow = 'hidden';
        animation = item.animate([
            { height: `${startHeight}px` },
            { height: `${endHeight}px` },
        ], {
            duration: FAQ_DURATION_MS,
            easing: 'cubic-bezier(.22, 1, .36, 1)',
            fill: 'forwards',
        });
        animation.onfinish = finishAnimation;
    }

    summary.addEventListener('click', toggleAnswer);
    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) finishAnimation();
    });
}

for (const item of document.querySelectorAll('.faq details')) {
    setupAccordion(item);
}
