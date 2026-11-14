import { startJoinRedirect } from './join-redirect.js'
import { showLatestVersion } from './releases.js'
import './nav.js'

const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('active')
        observer.unobserve(entry.target)
    }
}, { threshold: 0.05 })

for (const el of document.querySelectorAll('.reveal')) observer.observe(el)

startJoinRedirect()
showLatestVersion()

const dl = document.getElementById('download-latest')
const dlIcon = dl.querySelector('.btn-icon')

dl.addEventListener('click', () => {
    dlIcon.classList.remove('downloading')
    void dlIcon.offsetWidth
    dlIcon.classList.add('downloading')
})
dlIcon.addEventListener('animationend', () => dlIcon.classList.remove('downloading'))