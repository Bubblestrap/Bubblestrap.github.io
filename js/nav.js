const links = [...document.querySelectorAll('nav ul li a[href^="#"]')]

addEventListener('hashchange', () => {
    for (const l of links) l.classList.toggle('active', l.hash === location.hash)
})