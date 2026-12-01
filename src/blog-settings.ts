interface BlogLink {
	name: string;
	github: string;
	avatar?: string;
	university?: string;
	url: string;
	description?: string;
}

interface Author {
	name: string;
	github: string;
	avatar?: string;
	signature: string;
	university: string;
	major: string;
}

interface PlatformAccount {
	platform: "github" | "x" | "gmail" | "bilibili" | "douyin" | "qq";
	name: string;
	handle?: string;
	href?: string;
}

export const author: Author = {
	name: "枕头人",
	github: "bluepillowman",
	avatar: "/avatar.png",
	signature: "有期废物",
	university: "同济大学",
	major: "信息安全（在读）",
};

export const blogLinks: BlogLink[] = [
	{
		name: "芝士雾汐",
		github: "onnisama",
		avatar: "/friends/onnisama.png",
		university: "同济大学",
		url: "https://wuxio.top/",
		description: "多来看看我的主页吧~",
	},
];

export const platformAccounts: PlatformAccount[] = [
	{
		platform: "github",
		name: "GitHub",
		handle: "@bluepillowman",
		href: "https://github.com/bluepillowman",
	},
	{
		platform: "x",
		name: "X",
		handle: "@wxr776242",
		href: "https://x.com/wxr776242",
	},
	{
		platform: "gmail",
		name: "Gmail",
		handle: "wxr776242@gmail.com",
		href: "mailto:wxr776242@gmail.com",
	},
	{ platform: "bilibili", name: "哔哩哔哩", href: "https://b23.tv/gjJiYMF" },
	{
		platform: "douyin",
		name: "抖音",
		href: "https://v.douyin.com/jqEF4elDr-E/",
	},
	{ platform: "qq", name: "QQ", handle: "2505210569" },
];

export interface MusicTrack {
	title: string;
	artist?: string;
	src: string;
	cover?: string;
	lyrics?: string;
	lyricFile?: string;
}

export interface NeteasePlaylist {
	id: string;
	name?: string;
	limit?: number;
}

export const neteaseMetingApi =
	import.meta.env.PUBLIC_METING_API ?? "https://api.injahow.cn/meting/";

// 填入网易云歌单 ID 或歌单链接即可自动同步到首页播放器。
const extraPlaylists = (import.meta.env.PUBLIC_NETEASE_PLAYLIST ?? "")
	.split(",")
	.map((item: string) => item.trim())
	.filter(Boolean)
	.map((id: string) => ({ id }));

export const neteasePlaylists: NeteasePlaylist[] = [
	{ id: "https://music.163.com/playlist?id=6855919858" },
	...extraPlaylists,
];

export const musicTracks: MusicTrack[] = [];

export const comments = {
	enabled: (import.meta.env.PUBLIC_GISCUS_ENABLED ?? "1") !== "0",
	repo: "bluepillowman/pillow-dream-comments",
	repoId: "R_kgDOWDCFSA",
	category: "General",
	categoryId: "DIC_kwDOWDCFSM4DMaOR",
};

export function githubAvatar(login: string, size = 88) {
	return `https://github.com/${encodeURIComponent(login)}.png?size=${size}`;
}
