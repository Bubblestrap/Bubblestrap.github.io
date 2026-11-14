const API = 'https://api.github.com/repos/ItzBloxxy/Bubblestrap/releases/latest'

export async function showLatestVersion() {
    const label = document.getElementById('download-version')

    try {
        const res = await fetch(API)
        const data = await res.json()
        if (data.tag_name) label.textContent = data.tag_name
    } catch {}
}