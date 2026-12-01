type Point = { x: number; y: number };

interface Particle extends Point {
	homeX: number;
	homeY: number;
	ambientX: number;
	ambientY: number;
	driftX: number;
	driftY: number;
	phase: number;
	speed: number;
	size: number;
	proximity: number;
	glow: number;
}

interface Wave extends Point {
	started: number;
}

const AMBIENT_DURATION = 1600;
const INPUT_DURATION = 760;

class BlogParticleScene extends HTMLElement {
	private canvas?: HTMLCanvasElement;
	private context?: CanvasRenderingContext2D;
	private banner?: HTMLElement;
	private listeners?: AbortController;
	private sizeObserver?: ResizeObserver;
	private themeObserver?: MutationObserver;
	private reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
	private particles: Particle[] = [];
	private pointer?: Point;
	private localFocus?: Point & { strength: number };
	private inputWave?: Wave;
	private ambientWave?: Wave;
	private nextAmbient = 0;
	private elapsed = 0;
	private lastFrame?: number;
	private frame = 0;
	private width = 0;
	private height = 0;

	connectedCallback() {
		const canvas = this.querySelector("canvas");
		const context = canvas?.getContext("2d");
		if (!canvas || !context) return;

		this.canvas = canvas;
		this.context = context;
		this.banner = document.getElementById("banner-wrapper") ?? undefined;
		this.listeners = new AbortController();
		const { signal } = this.listeners;

		window.addEventListener("pointermove", this.movePointer, {
			passive: true,
			signal,
		});
		window.addEventListener("pointerdown", this.startRipple, {
			passive: true,
			signal,
		});
		document.documentElement.addEventListener(
			"pointerleave",
			this.clearPointer,
			{ signal },
		);
		window.addEventListener("pointercancel", this.clearPointer, { signal });
		window.addEventListener(
			"pointerup",
			(event) => {
				if (event.pointerType !== "mouse") this.clearPointer();
			},
			{ signal },
		);
		window.addEventListener("blur", this.clearPointer, { signal });
		window.addEventListener("scroll", this.scheduleDraw, {
			passive: true,
			signal,
		});
		document.addEventListener("visibilitychange", this.syncPlayback, {
			signal,
		});
		this.reduced.addEventListener("change", this.syncPlayback, { signal });

		this.sizeObserver = new ResizeObserver(this.resize);
		this.sizeObserver.observe(this);
		this.themeObserver = new MutationObserver(this.scheduleDraw);
		this.themeObserver.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["class"],
		});
		this.resize();
		this.scheduleDraw();
	}

	disconnectedCallback() {
		this.listeners?.abort();
		this.sizeObserver?.disconnect();
		this.themeObserver?.disconnect();
		cancelAnimationFrame(this.frame);
		this.frame = 0;
		this.lastFrame = undefined;
	}

	private resize = () => {
		if (!this.canvas || !this.context) return;
		const { clientWidth: width, clientHeight: height } = this;
		if (!width || !height) return;

		const ratio = Math.min(
			window.devicePixelRatio || 1,
			1.8,
			Math.sqrt(4_000_000 / (width * height)),
		);
		const pixelsWide = Math.round(width * ratio);
		const pixelsHigh = Math.round(height * ratio);
		if (
			width === this.width &&
			height === this.height &&
			pixelsWide === this.canvas.width &&
			pixelsHigh === this.canvas.height
		)
			return;

		this.width = width;
		this.height = height;
		this.canvas.width = pixelsWide;
		this.canvas.height = pixelsHigh;
		this.context.setTransform(
			pixelsWide / width,
			0,
			0,
			pixelsHigh / height,
			0,
			0,
		);

		const columns = Math.min(16, Math.max(5, Math.ceil(width / 112)));
		const rows = Math.min(9, Math.max(5, Math.ceil(height / 106)));
		const cellWidth = width / columns;
		const cellHeight = height / rows;

		this.particles = Array.from({ length: columns * rows }, (_, index) => {
			const x = ((index % columns) + 0.15 + Math.random() * 0.7) * cellWidth;
			const y =
				(Math.floor(index / columns) + 0.15 + Math.random() * 0.7) * cellHeight;
			return {
				x,
				y,
				homeX: x,
				homeY: y,
				ambientX: x,
				ambientY: y,
				driftX: (0.25 + Math.random() * 0.57) * cellWidth,
				driftY: (0.25 + Math.random() * 0.57) * cellHeight,
				phase: Math.random() * Math.PI * 2,
				speed: 0.38 + Math.random() * 0.74,
				size: 0.9 + Math.random() * 1.65,
				proximity: 0,
				glow: 0,
			};
		});
		this.ambientWave = undefined;
		this.nextAmbient = this.elapsed + 300 + Math.random() * 600;
		this.scheduleDraw();
	};

	private movePointer = (event: PointerEvent) => {
		if (this.reduced.matches || !event.isPrimary) return;
		this.pointer = { x: event.clientX, y: event.clientY };
		this.scheduleDraw();
	};

	private startRipple = (event: PointerEvent) => {
		if (this.reduced.matches || !event.isPrimary || event.button !== 0) return;
		this.pointer = { x: event.clientX, y: event.clientY };
		this.inputWave = { ...this.pointer, started: this.elapsed };
		this.scheduleDraw();
	};

	private clearPointer = () => {
		this.pointer = undefined;
	};

	private syncPlayback = () => {
		cancelAnimationFrame(this.frame);
		this.frame = 0;
		this.lastFrame = undefined;
		this.pointer = undefined;
		this.localFocus = undefined;
		this.inputWave = undefined;
		this.scheduleDraw();
	};

	private scheduleDraw = () => {
		if (!this.frame && !document.hidden)
			this.frame = requestAnimationFrame(this.paint);
	};

	private advanceAmbient(delta: number) {
		this.elapsed += delta;
		if (
			this.ambientWave &&
			this.elapsed - this.ambientWave.started >= AMBIENT_DURATION
		) {
			this.ambientWave = undefined;
		}
		if (this.elapsed >= this.nextAmbient) {
			this.ambientWave = {
				x: this.width * (0.07 + Math.random() * 0.86),
				y: this.height * (0.07 + Math.random() * 0.86),
				started: this.elapsed,
			};
			this.nextAmbient = this.elapsed + 2000 + Math.random() * 2200;
		}
	}

	private advanceFocus(delta: number) {
		if (this.pointer && !this.localFocus)
			this.localFocus = { ...this.pointer, strength: 0 };
		if (!this.localFocus) return;

		const ease = 1 - Math.exp(-delta / 52);
		if (this.pointer) {
			this.localFocus.x += (this.pointer.x - this.localFocus.x) * ease;
			this.localFocus.y += (this.pointer.y - this.localFocus.y) * ease;
			this.localFocus.strength += (1 - this.localFocus.strength) * ease;
		} else {
			this.localFocus.strength *= 1 - ease;
			if (this.localFocus.strength < 0.015) this.localFocus = undefined;
		}
	}

	private paint = (time: number) => {
		this.frame = 0;
		const context = this.context;
		if (!context || document.hidden) return;

		const animated = !this.reduced.matches;
		const delta = Math.min(48, time - (this.lastFrame ?? time));
		this.lastFrame = animated ? time : undefined;
		if (animated) {
			this.advanceAmbient(delta);
			this.advanceFocus(delta);
		}

		const rippleProgress = this.inputWave
			? (this.elapsed - this.inputWave.started) / INPUT_DURATION
			: 1;
		if (rippleProgress >= 1) this.inputWave = undefined;
		const ripple = animated ? this.inputWave : undefined;
		const focus = animated ? this.localFocus : undefined;
		const ambient = animated ? this.ambientWave : undefined;
		const ambientProgress = ambient
			? (this.elapsed - ambient.started) / AMBIENT_DURATION
			: 1;
		const ambientRadius =
			10 + ambientProgress * Math.min(230, this.width * 0.42);
		const ambientStrength = Math.sin(Math.PI * ambientProgress);
		const reach = this.width < 640 ? 98 : 155;
		const rippleRadius = 10 + (1 - (1 - rippleProgress) ** 2) * (reach - 10);
		const seconds = this.elapsed / 1000;

		for (const particle of this.particles) {
			const angle = particle.phase + seconds * particle.speed;
			const x = particle.homeX + Math.sin(angle) * particle.driftX;
			const y =
				particle.homeY + Math.cos(angle * 0.87 + 1.15) * particle.driftY;
			particle.ambientX = particle.x = x;
			particle.ambientY = particle.y = y;
			particle.proximity = 0;
			particle.glow = ambient
				? Math.max(
						0,
						1 -
							Math.abs(
								Math.hypot(x - ambient.x, y - ambient.y) - ambientRadius,
							) /
								28,
					) * ambientStrength
				: 0;

			if (focus) {
				const dx = focus.x - x;
				const dy = focus.y - y;
				const proximity =
					Math.max(0, 1 - Math.hypot(dx, dy) / reach) * focus.strength;
				particle.proximity = proximity;
				particle.x += dx * proximity * 0.75;
				particle.y += dy * proximity * 0.75;
			}
			if (ripple) {
				const dx = x - ripple.x;
				const dy = y - ripple.y;
				const distance = Math.hypot(dx, dy);
				if (distance > 1 && distance < reach) {
					const push =
						Math.max(0, 1 - Math.abs(distance - rippleRadius) / 52) *
						(1 - distance / reach) *
						(1 - rippleProgress) *
						100;
					particle.x += (dx / distance) * push;
					particle.y += (dy / distance) * push;
				}
			}
		}

		const heroBottom = this.banner?.getBoundingClientRect().bottom ?? 0;
		const dark = document.documentElement.classList.contains("dark");
		const lightAt = (y: number) => !dark && y > heroBottom;

		context.clearRect(0, 0, this.width, this.height);
		const linkDistance = this.width < 640 ? 104 : 151;
		for (const [index, point] of this.particles.entries()) {
			context.strokeStyle = lightAt(point.y) ? "#6799a9" : "#76aac5";
			for (let next = index + 1; next < this.particles.length; next++) {
				const neighbour = this.particles[next];
				const distance = Math.hypot(
					neighbour.x - point.x,
					neighbour.y - point.y,
				);
				if (distance >= linkDistance) continue;
				context.globalAlpha =
					(1 - distance / linkDistance) * 0.43 + point.glow * 0.115;
				strokeLine(context, point, neighbour);
			}
		}

		for (const particle of this.particles) {
			const { proximity, glow } = particle;
			const light = lightAt(particle.y);
			if (focus && proximity > 0) {
				context.strokeStyle = light ? "#137a82" : "#7ff4e5";
				context.globalAlpha = proximity * 0.92;
				strokeLine(context, focus, particle);
			}

			const accent = particle.size > 2.1 || proximity > 0 || glow > 0.15;
			context.fillStyle = light
				? accent
					? "#22858c"
					: "#548494"
				: accent
					? "#8ff4e6"
					: "#97bfd8";
			context.globalAlpha = Math.min(
				1,
				0.36 + particle.size * 0.13 + proximity * 0.26 + glow * 0.25,
			);
			context.beginPath();
			context.arc(
				particle.x,
				particle.y,
				particle.size + proximity * 1.7 + glow * 0.65,
				0,
				Math.PI * 2,
			);
			context.fill();
		}

		if (ambient)
			strokeRing(
				context,
				ambient,
				ambientRadius,
				ambientStrength * 0.23,
				lightAt(ambient.y),
			);
		if (ripple)
			strokeRing(
				context,
				ripple,
				rippleRadius,
				(1 - rippleProgress) * 0.84,
				lightAt(ripple.y),
			);

		context.globalAlpha = 1;
		if (animated) this.scheduleDraw();
	};
}

function strokeLine(context: CanvasRenderingContext2D, from: Point, to: Point) {
	context.beginPath();
	context.moveTo(from.x, from.y);
	context.lineTo(to.x, to.y);
	context.stroke();
}

function strokeRing(
	context: CanvasRenderingContext2D,
	origin: Point,
	radius: number,
	alpha: number,
	light: boolean,
) {
	context.strokeStyle = light ? "#1a7e88" : "#8ff4e6";
	context.globalAlpha = alpha;
	context.beginPath();
	context.arc(origin.x, origin.y, radius, 0, Math.PI * 2);
	context.stroke();
}

if (!customElements.get("blog-particle-scene")) {
	customElements.define("blog-particle-scene", BlogParticleScene);
}
