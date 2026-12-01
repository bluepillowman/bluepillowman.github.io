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
