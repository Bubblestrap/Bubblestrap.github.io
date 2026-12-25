const API = 'https://api.github.com/repos/ItzBloxxy/Bubblestrap/releases/latest';
const CACHE_KEY = 'bubblestrap:github:latest-tag:v1';

export async function showLatestVersion() {
    const label = document.getElementById('download-version');

    try {
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) label.textContent = cached;
    } catch {
    }

    try {
        const response = await fetch(API);
        if (!response.ok) return;

        const release = await response.json();
        if (typeof release.tag_name !== 'string') return;
        label.textContent = release.tag_name;
        localStorage.setItem(CACHE_KEY, release.tag_name);
    } catch {
    }
}
