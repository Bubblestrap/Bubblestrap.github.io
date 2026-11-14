export function startJoinRedirect() {
    const params = new URLSearchParams(location.search)
    const placeId = params.get('placeId')
    if (!placeId || !/^\d+$/.test(placeId)) return

    const overlay = document.getElementById('join-overlay')
    const main = document.getElementById('main-site')
    const manual = document.getElementById('manualJoinButton')

    let url = `roblox://placeId=${placeId}`
    const accessCode = params.get('accessCode')
    const gameInstanceId = params.get('gameInstanceId')
    if (accessCode) url += `&accessCode=${encodeURIComponent(accessCode)}`
    else if (gameInstanceId) url += `&gameInstanceId=${encodeURIComponent(gameInstanceId)}`

    main.style.display = 'none'
    overlay.style.display = 'flex'
    manual.href = url

    const timer = setTimeout(() => manual.click(), 800)
    manual.addEventListener('click', () => clearTimeout(timer), { once: true })
}