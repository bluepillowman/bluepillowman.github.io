const root = document.documentElement;

function syncComments() {
	for (const widget of document.querySelectorAll("giscus-widget")) {
		const mode = root.classList.contains("dark") ? "dark" : "light";
		const base =
			location.protocol === "https:"
				? widget.dataset.glassThemeBase
				: widget.dataset.previewThemeBase;
		const theme = base
			? new URL(`glass-${mode}.css`, new URL(base, location.href)).href
			: mode;
		if (widget.getAttribute("theme") !== theme) {
			widget.setAttribute("theme", theme);
		}
	}
	if (
		document.querySelector("giscus-widget") &&
		!customElements.get("giscus-widget")
	) {
		void import("giscus").catch((error: unknown) => {
			console.error("Unable to load the comments widget", error);
		});
	}
}

document.addEventListener("swup:page:view", syncComments);
new MutationObserver(syncComments).observe(root, {
	attributes: true,
	attributeFilter: ["class"],
});
syncComments();
