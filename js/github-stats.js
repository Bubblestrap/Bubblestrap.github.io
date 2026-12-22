const REPO = 'https://api.github.com/repos/ItzBloxxy/Bubblestrap';
const CACHE_TTL = 30 * 60 * 1000;

async function fetchJSON(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
        const response = await fetch(url, {
            headers: { Accept: 'application/vnd.github+json' },
            signal: controller.signal,
        });
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        return await response.json();
    } finally {
        clearTimeout(timer);
    }
}

function isCount(value) {
    return Number.isSafeInteger(value) && value >= 0;
}

function readCache(key) {
    try {
        const item = JSON.parse(localStorage.getItem(key));
        if (item && isCount(item.count) && Number.isFinite(item.at) && item.at <= Date.now()) return item;
    } catch {
        // Storage is optional, including in private browsing.
    }
    return null;
}

function writeCache(key, count) {
    try {
        localStorage.setItem(key, JSON.stringify({ count, at: Date.now() }));
    } catch {
        // A storage failure must not hide a successful API response.
    }
}

async function getStars() {
    const repo = await fetchJSON(REPO);
    if (!isCount(repo.stargazers_count)) throw new Error('Invalid star count');
    return repo.stargazers_count;
}

// Include every page and every published release asset, including prereleases.
export async function getReleaseDownloadTotal() {
    let total = 0;
    const seen = new Set();
    for (let page = 1; ; page++) {
        const releases = await fetchJSON(`${REPO}/releases?per_page=100&page=${page}`);
        if (!Array.isArray(releases)) throw new Error('Invalid release response');
        for (const release of releases) {
            if (release.draft || seen.has(release.id)) continue;
            seen.add(release.id);
            if (!Array.isArray(release.assets)) throw new Error('Invalid asset response');
            for (const asset of release.assets) {
                if (!isCount(asset.download_count)) throw new Error('Invalid asset count');
                total += asset.download_count;
                if (!isCount(total)) throw new Error('Invalid download total');
            }
        }
        if (releases.length < 100) return total;
    }
}

async function showCount(id, load) {
    const label = document.getElementById(`github-${id}`);
    if (!label) return;
    const key = `bubblestrap:github:${id}:v1`;
    const cached = readCache(key);
    const render = (count) => {
        label.textContent = new Intl.NumberFormat('en').format(count);
    };
    if (cached) {
        render(cached.count);
        if (Date.now() - cached.at < CACHE_TTL) return;
    }
    try {
        const count = await load();
        render(count);
        writeCache(key, count);
    } catch {
        // Preserve cached counts; never show a fake zero after a failed request.
        if (!cached) {
            label.textContent = '—';
            label.title = 'GitHub statistics unavailable';
        }
    }
}

export async function showGitHubStats() {
    await Promise.all([
        showCount('stars', getStars),
        showCount('downloads', getReleaseDownloadTotal),
    ]);
}
