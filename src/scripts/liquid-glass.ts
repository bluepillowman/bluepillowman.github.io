const surfaces =
	".liquid-card:not([data-liquid-static]), .float-panel, .author-panel";
const namespace = "http://www.w3.org/2000/svg";
const filterScale = 60;

interface Lens {
	filter: SVGFilterElement;
	map: SVGFEImageElement;
	width: number;
	height: number;
	radius: number;
}

function makeRefractionMap(
	width: number,
	height: number,
	radius: number,
): string | undefined {
	const canvas = document.createElement("canvas");
	const sampling = Math.min(1, 440 / width, 280 / height);
	canvas.width = Math.ceil(width * sampling);
	canvas.height = Math.ceil(height * sampling);
	const ctx = canvas.getContext("2d");
	if (!ctx) return;

	const pixels = ctx.createImageData(canvas.width, canvas.height);
	const halfWidth = width / 2;
	const halfHeight = height / 2;
	const bevel = Math.min(34, radius + 7, halfHeight);
	const amplitude = Math.min(26, bevel * 0.92);

	// The rounded edge bends the sample inward. The centre is almost unchanged.
	for (let row = 0; row < canvas.height; row++) {
		const y = ((row + 0.5) * height) / canvas.height - halfHeight;
		const qy = Math.abs(y) - halfHeight + radius;
		const sy = Math.sign(y);
		for (let column = 0; column < canvas.width; column++) {
			const x = ((column + 0.5) * width) / canvas.width - halfWidth;
			const qx = Math.abs(x) - halfWidth + radius;
			const sx = Math.sign(x);
			const outerX = Math.max(qx, 0);
			const outerY = Math.max(qy, 0);
			const outerLength = Math.hypot(outerX, outerY);
			const distance = outerLength + Math.min(Math.max(qx, qy), 0) - radius;
			const edge = Math.min(1, Math.max(0, 1 + distance / bevel));
			const refraction = amplitude * edge * edge;
			const normalX = outerLength
				? (sx * outerX) / outerLength
				: qx > qy
					? sx
					: 0;
			const normalY = outerLength
				? (sy * outerY) / outerLength
				: qx <= qy
					? sy
					: 0;
			const index = (row * canvas.width + column) * 4;
			pixels.data[index] = 127.5 - (normalX * refraction * 255) / filterScale;
			pixels.data[index + 1] =
				127.5 - (normalY * refraction * 255) / filterScale;
			pixels.data[index + 2] = 127;
			pixels.data[index + 3] = 255;
		}
	}

	ctx.putImageData(pixels, 0, 0);
	return canvas.toDataURL("image/png");
}

function installLenses() {
	// Reference filters in backdrop-filter are currently reliable on Chromium.
	if (
		!/\b(?:Chrome|Chromium)\//.test(navigator.userAgent) ||
		!CSS.supports("backdrop-filter", 'url("#liquid-probe")') ||
		document.getElementById("liquid-lenses")
	)
		return;

	const root = document.createElementNS(namespace, "svg");
	root.id = "liquid-lenses";
	root.setAttribute("width", "0");
	root.setAttribute("height", "0");
	root.setAttribute("aria-hidden", "true");
	root.style.position = "absolute";

	const defs = document.createElementNS(namespace, "defs");
	root.append(defs);
	document.body.append(root);

	const lenses = new Map<HTMLElement, Lens>();
	let nextId = 0;

	function observeCard(card: HTMLElement) {
		const filter = document.createElementNS(namespace, "filter");
		filter.id = `liquid-lens-${++nextId}`;
		filter.setAttribute("x", "0%");
		filter.setAttribute("y", "0%");
		filter.setAttribute("width", "100%");
		filter.setAttribute("height", "100%");
		filter.setAttribute("color-interpolation-filters", "sRGB");

		const map = document.createElementNS(namespace, "feImage");
		map.setAttribute("x", "0");
		map.setAttribute("y", "0");
		map.setAttribute("preserveAspectRatio", "none");
		map.setAttribute("result", "normalMap");

		const displacement = document.createElementNS(
			namespace,
			"feDisplacementMap",
		);
		displacement.setAttribute("in", "SourceGraphic");
		displacement.setAttribute("in2", "normalMap");
		displacement.setAttribute("scale", String(filterScale));
		displacement.setAttribute("xChannelSelector", "R");
		displacement.setAttribute("yChannelSelector", "G");

		filter.append(map, displacement);
		defs.append(filter);
		lenses.set(card, { filter, map, width: 0, height: 0, radius: 0 });
		observer.observe(card);
	}

	const observer = new ResizeObserver((entries) => {
		for (const { target } of entries) {
			if (!(target instanceof HTMLElement)) continue;
			const lens = lenses.get(target);
			const { offsetWidth: width, offsetHeight: height } = target;
			if (!lens || width < 2 || height < 2 || height > 1200) continue;

			const radius = Math.min(
				Number.parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0,
				width / 2,
				height / 2,
			);
			if (
				lens.width === width &&
				lens.height === height &&
				lens.radius === radius
			)
				continue;

			const image = makeRefractionMap(width, height, radius);
			if (!image) continue;

			Object.assign(lens, { width, height, radius });
			lens.map.setAttribute("width", String(width));
			lens.map.setAttribute("height", String(height));
			lens.map.setAttribute("href", image);
			target.style.setProperty(
				"--liquid-refraction",
				`url("#${lens.filter.id}")`,
			);
			target.dataset.liquidRefraction = "";
		}
	});

	function syncCards() {
		for (const [card, lens] of lenses) {
			if (!card.isConnected) {
				observer.unobserve(card);
				lens.filter.remove();
				lenses.delete(card);
			}
		}
		for (const card of document.querySelectorAll<HTMLElement>(surfaces)) {
			if (!lenses.has(card)) observeCard(card);
		}
	}

	document.addEventListener("swup:page:view", syncCards);
	syncCards();
}

installLenses();
