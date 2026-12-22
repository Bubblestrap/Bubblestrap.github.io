const API = 'https://api.github.com/repos/ItzBloxxy/Bubblestrap/releases/latest';

export async function showLatestVersion() {
    const label = document.getElementById('download-version');

    try {
        const response = await fetch(API);
        if (!response.ok) return;

        const release = await response.json();
        if (typeof release.tag_name === 'string') label.textContent = release.tag_name;
    } catch {
        // The download link still works when release metadata is unavailable.
    }
}
