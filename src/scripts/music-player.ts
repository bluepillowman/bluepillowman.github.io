import "../vendor/mini-music-player.js";

interface NeteaseSourceConfig {
	id: string;
	name?: string;
	limit?: number;
}

interface RemoteTrack {
	title: string;
	artist?: string;
	src: string;
	cover?: string;
	lyrics?: string;
	lyricFile?: string;
	playlistId?: string | null;
	skipId3?: boolean;
}

interface RemotePlaylistFolder {
	id: string;
	name: string;
}

export interface MusicLyricState {
	playing: boolean;
	loading: boolean;
	pureMusic: boolean;
	line: string;
	trans: string;
	lineIndex: number;
	progress: number;
	hasDuration: boolean;
	title: string;
}

export interface ProgressDropInfo {
	panelOpen: boolean;
	barRect: DOMRect | null;
	wrapRect: DOMRect | null;
	musicRect: DOMRect | null;
}

interface MiniMusicController {
	ensureStyles?(): void;
	getLyricState?(): MusicLyricState;
	getProgressDropInfo?(): ProgressDropInfo;
	setPetDragHover?(active: boolean): void;
	setPetPerched?(perched: boolean): void;
	setLoading(label?: string): void;
	setEmptyError(label?: string): void;
	appendRemoteTracks(
		tracks: RemoteTrack[],
		playlists?: RemotePlaylistFolder[],
	): void;
}

interface MetingPlaylistItem {
	name?: string;
	title?: string;
	artist?: string;
	author?: string;
	url?: string;
	pic?: string;
	cover?: string;
	lrc?: string;
}

declare global {
	interface Window {
		__bluedreamMiniMusic?: MiniMusicController;
	}
}

const METING_CACHE_PREFIX = "bluedream-meting-v1:";
const METING_CACHE_TTL_MS = 30 * 60 * 1000;
const DEFAULT_LIMIT = 1000;

const host = document.getElementById("bluedream-mini-music");
const music = host?.querySelector<HTMLElement>(".music");
const drawer = host?.querySelector<HTMLElement>(".expand-panel");
const expand = host?.querySelector<HTMLButtonElement>(".expand-btn");
const audio = host?.querySelector("audio");

if (host && music && drawer && expand && audio) {
	const cover = music.querySelector<HTMLElement>(".music-box");
	const play = music.querySelector<HTMLButtonElement>("button.play-btn");
	const songTitle = music.querySelector<HTMLElement>(".song-title");

	const syncDisclosure = () => {
		const open = drawer.classList.contains("open");
		expand.setAttribute("aria-expanded", String(open));
		drawer.inert = !open;
	};
	new MutationObserver(syncDisclosure).observe(drawer, {
		attributes: true,
		attributeFilter: ["class"],
	});
	syncDisclosure();

	music.tabIndex = 0;
	music.setAttribute("aria-label", "播放器控制");
	music.addEventListener("focusin", (event) => {
		if (event.target !== music || matchMedia("(hover: none)").matches) return;
		music.dispatchEvent(new MouseEvent("mouseenter"));
		cover?.dispatchEvent(new MouseEvent("mouseenter"));
	});
	host.addEventListener("focusout", (event) => {
		if (
			event.relatedTarget instanceof Node &&
			host.contains(event.relatedTarget)
		)
			return;
		music.dispatchEvent(new MouseEvent("mouseleave"));
	});

	const syncPlayLabel = () => {
		play?.setAttribute("aria-label", audio.paused ? "播放" : "暂停");
	};
	audio.addEventListener("play", syncPlayLabel);
	audio.addEventListener("pause", syncPlayLabel);

	const broadcastMusicState = () => {
		const playing = !audio.paused && !audio.ended;
		const loading = !audio.paused && audio.readyState < 2;
		window.dispatchEvent(
			new CustomEvent("bluedream:music-state", {
				detail: {
					playing,
					loading,
					title: songTitle?.dataset.baseText || "",
				},
			}),
		);
	};

	for (const eventName of [
		"play",
		"playing",
		"pause",
		"waiting",
		"canplay",
		"ended",
		"emptied",
		"error",
	]) {
		audio.addEventListener(eventName, broadcastMusicState);
	}
	if (songTitle) {
		new MutationObserver(broadcastMusicState).observe(songTitle, {
			attributes: true,
			attributeFilter: ["data-base-text"],
		});
	}
	host.addEventListener("bluedream:music-error", (event) => {
		const detail = event instanceof CustomEvent ? event.detail : { title: "" };
		window.dispatchEvent(new CustomEvent("bluedream:music-error", { detail }));
	});
	host.addEventListener("bluedream:music-lyric", (event) => {
		const detail = event instanceof CustomEvent ? event.detail : null;
		if (detail) {
			window.dispatchEvent(
				new CustomEvent("bluedream:music-lyric", { detail }),
			);
		}
	});
	host.addEventListener("bluedream:music-panel-closed", () => {
		window.dispatchEvent(new CustomEvent("bluedream:music-panel-closed"));
	});
	broadcastMusicState();

	document.addEventListener("swup:page:view", () => {
		window.__bluedreamMiniMusic?.ensureStyles?.();
	});

	if (play) installMusicIsland(host, music, drawer, audio, play);
	void hydrateNeteasePlaylists(host);
}

function extractNeteasePlaylistId(input: string): string | null {
	const raw = input.trim();
	if (!raw) return null;
	if (/^\d+$/.test(raw)) return raw;
	const paramMatch = raw.match(/[?&#]id=(\d+)/);
	if (paramMatch?.[1]) return paramMatch[1];
	const pathMatch = raw.match(/playlist\/(\d+)/);
	return pathMatch?.[1] ?? null;
}

function buildMetingUrl(
	apiTemplate: string,
	type: "playlist" | "song",
	id: string,
): string {
	if (
		apiTemplate.includes(":server") ||
		apiTemplate.includes(":type") ||
		apiTemplate.includes(":id")
	) {
		return apiTemplate
			.replace(/:server\b/g, "netease")
			.replace(/:type\b/g, type)
			.replace(/:id\b/g, encodeURIComponent(id));
	}
	const endpoint = new URL(apiTemplate, window.location.href);
	endpoint.searchParams.set("server", "netease");
	endpoint.searchParams.set("type", type);
	endpoint.searchParams.set("id", id);
	return endpoint.href;
}

function upgradeHttpsAsset(rawUrl: string | undefined): string | undefined {
	if (!rawUrl) return undefined;
	if (
		/^http:\/\/[^/]*(?:music\.126\.net|music\.163\.com|injahow\.cn)/i.test(
			rawUrl,
		)
	) {
		return `https://${rawUrl.slice(7)}`;
	}
	return rawUrl;
}

function normalizeCoverUrl(rawUrl: string | undefined): string | undefined {
	const secure = upgradeHttpsAsset(rawUrl);
	if (!secure) return undefined;
	if (/music\.126\.net/i.test(secure) && !secure.includes("?")) {
		return `${secure}?param=200y200`;
	}
	return secure;
}

function readCachedPlaylist(playlistId: string): MetingPlaylistItem[] | null {
	try {
		const raw = sessionStorage.getItem(`${METING_CACHE_PREFIX}${playlistId}`);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as {
			ts?: number;
			items?: MetingPlaylistItem[];
		};
		if (
			typeof parsed.ts !== "number" ||
			Date.now() - parsed.ts > METING_CACHE_TTL_MS ||
			!Array.isArray(parsed.items)
		) {
			return null;
		}
		return parsed.items;
	} catch {
		return null;
	}
}

function writeCachedPlaylist(playlistId: string, items: MetingPlaylistItem[]) {
	try {
		sessionStorage.setItem(
			`${METING_CACHE_PREFIX}${playlistId}`,
			JSON.stringify({ ts: Date.now(), items }),
		);
	} catch {
		// Ignore quota or storage restrictions.
	}
}

async function fetchMetingPlaylist(
	apiTemplate: string,
	playlistId: string,
): Promise<MetingPlaylistItem[]> {
	const cached = readCachedPlaylist(playlistId);
	if (cached) return cached;

	const endpoint = buildMetingUrl(apiTemplate, "playlist", playlistId);
	const response = await fetch(endpoint, {
		signal: AbortSignal.timeout(9000),
	});
	if (!response.ok) {
		throw new Error(`Meting playlist request failed: ${response.status}`);
	}
	const payload: unknown = await response.json();
	if (!Array.isArray(payload)) {
		throw new Error("Unexpected Meting playlist payload");
	}
	const items = payload as MetingPlaylistItem[];
	writeCachedPlaylist(playlistId, items);
	return items;
}

async function hydrateNeteasePlaylists(hostEl: HTMLElement) {
	const controller = window.__bluedreamMiniMusic;
	if (!controller) return;

	const apiTemplate =
		hostEl.dataset.metingApi || "https://api.injahow.cn/meting/";
	let configured: NeteaseSourceConfig[] = [];
	try {
		const parsed: unknown = JSON.parse(hostEl.dataset.neteasePlaylists || "[]");
		if (Array.isArray(parsed)) {
			configured = parsed as NeteaseSourceConfig[];
		}
	} catch {
		configured = [];
	}

	const queryNetease = new URLSearchParams(window.location.search).get(
		"netease",
	);
	const sources: Array<{ id: string; name?: string; limit: number }> = [];
	const seenIds = new Set<string>();

	for (const item of configured) {
		if (!item || typeof item.id !== "string") continue;
		const resolved = extractNeteasePlaylistId(item.id);
		if (!resolved || seenIds.has(resolved)) continue;
		seenIds.add(resolved);
		sources.push({
			id: resolved,
			name: item.name,
			limit:
				typeof item.limit === "number" && item.limit > 0
					? item.limit
					: DEFAULT_LIMIT,
		});
	}

	if (queryNetease) {
		const queryId = extractNeteasePlaylistId(queryNetease);
		if (queryId && !seenIds.has(queryId)) {
			seenIds.add(queryId);
			sources.push({
				id: queryId,
				name: "预览歌单",
				limit: DEFAULT_LIMIT,
			});
		}
	}

	if (!sources.length) return;

	let localCount = 0;
	try {
		const localParsed: unknown = JSON.parse(hostEl.dataset.tracks || "[]");
		localCount = Array.isArray(localParsed) ? localParsed.length : 0;
	} catch {
		localCount = 0;
	}

	const useFolders = sources.length > 1 || localCount > 0;
	controller.setLoading("正在同步网易云歌单...");

	const resolvedTracks: RemoteTrack[] = [];
	const folders: RemotePlaylistFolder[] = [];

	const results = await Promise.allSettled(
		sources.map(async (source, index) => {
			const items = await fetchMetingPlaylist(apiTemplate, source.id);
			const folderId = `netease_${source.id}`;
			const folderName = source.name?.trim() || `网易云歌单 ${index + 1}`;
			const sliced = items.slice(0, source.limit);
			const mapped: RemoteTrack[] = [];

			for (const entry of sliced) {
				const src = upgradeHttpsAsset(entry.url);
				if (!src) continue;
				const lrcValue = upgradeHttpsAsset(entry.lrc);
				const isLyricUrl = Boolean(lrcValue && /^https?:\/\//i.test(lrcValue));
				mapped.push({
					title: (entry.name || entry.title || "未知曲目").trim(),
					artist: (entry.artist || entry.author || "").trim() || undefined,
					src,
					cover: normalizeCoverUrl(entry.pic || entry.cover),
					lyrics: !isLyricUrl ? lrcValue : undefined,
					lyricFile: isLyricUrl ? lrcValue : undefined,
					playlistId: useFolders ? folderId : null,
					skipId3: true,
				});
			}

			return { folderId, folderName, mapped };
		}),
	);

	for (const result of results) {
		if (result.status !== "fulfilled" || !result.value.mapped.length) continue;
		if (useFolders) {
			folders.push({
				id: result.value.folderId,
				name: result.value.folderName,
			});
		}
		resolvedTracks.push(...result.value.mapped);
	}

	if (!resolvedTracks.length) {
		controller.setEmptyError("网易云歌单同步失败");
		return;
	}

	controller.appendRemoteTracks(resolvedTracks, folders);
}

function installMusicIsland(
	host: HTMLElement,
	music: HTMLElement,
	drawer: HTMLElement,
	audio: HTMLAudioElement,
	play: HTMLButtonElement,
) {
	const navbar = document.getElementById("navbar");
	const navbarRow = navbar?.querySelector<HTMLElement>(
		"[data-navbar-main-row]",
	);
	const island = navbar?.querySelector<HTMLElement>("[data-music-island]");
	const trackTitle = music.querySelector<HTMLElement>(".song-title");
	const trackCover = music.querySelector<HTMLImageElement>(".music-img");
	const mobileToggle =
		host.querySelector<HTMLButtonElement>(".music-toggle-btn");
	const islandTitle = island?.querySelector("[data-island-title]");
	const islandCover = island?.querySelector<HTMLImageElement>(
		"[data-island-cover]",
	);
	const islandPlay =
		island?.querySelector<HTMLButtonElement>("[data-island-play]");
	const returnButton = island?.querySelector<HTMLButtonElement>(
		"[data-island-return]",
	);
	if (
		!navbarRow ||
		!island ||
		!trackTitle ||
		!trackCover ||
		!mobileToggle ||
		!islandTitle ||
		!islandCover ||
		!islandPlay ||
		!returnButton
	)
		return;

	const syncTrack = () => {
		islandTitle.textContent = trackTitle.dataset.baseText || "未配置音乐";
		const src = trackCover.getAttribute("src");
		islandCover.hidden = !src;
		if (src && islandCover.getAttribute("src") !== src) islandCover.src = src;
	};
	const trackObserver = new MutationObserver(syncTrack);
	trackObserver.observe(trackTitle, {
		attributes: true,
		attributeFilter: ["data-base-text"],
	});
	trackObserver.observe(trackCover, {
		attributes: true,
		attributeFilter: ["src"],
	});
	syncTrack();

	const syncPlayback = () => {
		const playing = !audio.paused && !audio.ended;
		island.toggleAttribute("data-playing", playing);
		islandPlay.setAttribute("aria-label", playing ? "暂停" : "播放");
		islandPlay.disabled = play.disabled;
	};
	for (const event of ["play", "pause", "ended", "emptied"]) {
		audio.addEventListener(event, syncPlayback);
	}
	host.addEventListener("bluedream:music-tracks-updated", () => {
		syncTrack();
		syncPlayback();
	});
	syncPlayback();

	const mobileBarHidden = () =>
		getComputedStyle(mobileToggle).display !== "none" &&
		!music.classList.contains("expanded");

	let frame = 0;
	const syncVisibility = () => {
		frame = 0;
		const isHome = document.body.classList.contains("blog-home");
		const player = mobileBarHidden() ? mobileToggle : music;
		const drawerBottom = drawer.classList.contains("open")
			? drawer.getBoundingClientRect().bottom
			: 0;
		const playerBottom = Math.max(
			player.getBoundingClientRect().bottom,
			drawerBottom,
		);
		const show =
			!isHome || (window.scrollY > 0 && playerBottom <= navbarRow.offsetHeight);
		if (island.hidden === show) island.hidden = !show;
		if (document.body.classList.contains("has-music-island") !== show) {
			document.body.classList.toggle("has-music-island", show);
		}
	};
	const schedule = () => {
		if (!frame) frame = requestAnimationFrame(syncVisibility);
	};

	const layoutObserver = new MutationObserver(schedule);
	layoutObserver.observe(document.body, {
		attributes: true,
		attributeFilter: ["class"],
	});
	layoutObserver.observe(music, {
		attributes: true,
		attributeFilter: ["class"],
	});
	layoutObserver.observe(drawer, {
		attributes: true,
		attributeFilter: ["class"],
	});
	for (const part of [music, drawer])
		part.addEventListener("transitionend", schedule);
	window.addEventListener("scroll", schedule, { passive: true });
	window.addEventListener("resize", schedule);
	window.addEventListener("pageshow", schedule);
	document.addEventListener("swup:page:view", schedule);
	schedule();

	islandPlay.addEventListener("click", () => {
		if (audio.paused) play.click();
		else audio.pause();
	});
	returnButton.addEventListener("click", () => {
		if (!document.body.classList.contains("blog-home")) {
			const homeLink =
				navbar?.querySelector<HTMLAnchorElement>(".navbar-brand");
			if (homeLink) {
				homeLink.click();
				return;
			}
		}
		const reduced = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
		(mobileBarHidden() ? mobileToggle : music).focus({ preventScroll: true });
	});
}
