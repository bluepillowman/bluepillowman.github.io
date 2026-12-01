const root = document.documentElement;
const FALLBACK_BASE = "https://bluepillowman.github.io";

function resolveGiscusTheme(isDark: boolean): string {
	const base =
		window.location.protocol === "https:"
			? window.location.origin
			: FALLBACK_BASE;
	return `${base}/giscus/${isDark ? "glass-dark.css" : "glass-light.css"}`;
}

function loadComments() {
	const widgets = document.querySelectorAll("giscus-widget");
	if (!widgets.length) return;
	const theme = resolveGiscusTheme(root.classList.contains("dark"));
	for (const widget of widgets) {
		widget.setAttribute("theme", theme);
		const frame = widget.shadowRoot?.querySelector<HTMLIFrameElement>("iframe");
		frame?.contentWindow?.postMessage(
			{ giscus: { setConfig: { theme } } },
			"https://giscus.app",
		);
	}
	void import("giscus").catch((error: unknown) => {
		console.error("Unable to load the comments widget", error);
	});
}

if (!root.dataset.commentsReady) {
	root.dataset.commentsReady = "1";
	document.addEventListener("swup:page:view", loadComments);
	new MutationObserver(loadComments).observe(root, {
		attributes: true,
		attributeFilter: ["class"],
	});
	loadComments();
}
