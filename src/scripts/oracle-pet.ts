type PetKind = "navi" | "pod";
type PetState = "idle" | "walk" | "hack" | "sleep" | "air";

interface PetActor {
	kind: PetKind;
	el: HTMLElement;
	canvas: HTMLCanvasElement;
	ctx: CanvasRenderingContext2D;
	frameSize: number;
	displayWidth: number;
	displayHeight: number;
	sheet: HTMLImageElement | null;
	x: number;
	y: number;
	vx: number;
	vy: number;
	facing: 1 | -1;
	state: PetState;
	stateTimer: number;
	animPhase: number;
	scaleX: number;
	scaleY: number;
	carrier: PetKind | null;
	dragging: boolean;
	dragOffsetX: number;
	dragOffsetY: number;
	lastPointerX: number;
	lastPointerY: number;
	dragMoved: boolean;
	pointerVx: number;
	pointerVy: number;
}

const HEART_PIXELS = [
	".rr.rr.",
	"rRRrRRr",
	"rRRRRRr",
	".rRRRr.",
	"..rRr..",
	"...r...",
];

const Z_PIXELS = ["zzzz", "..z.", ".z..", "zzzz"];

const LINES = [
	"Oracle 导航上线，支援就交给我吧！",
	"检测到访客信号 ★ 欢迎来到 BlueDream",
	"嘿咻！试着把我叠到浮游机上面？",
	"Mementos 扫描完毕，今天也是好天气~",
	"写代码别忘了保存和喝水 (｡•̀ᴗ-)✧",
	"连击四下会触发全息极光彩蛋哦！",
];

const STORAGE_REST_KEY = "bluedream-oracle-rest";

function loadSprite(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.decoding = "async";
		img.onload = () => resolve(img);
		img.onerror = () => reject(new Error(`Failed to load sprite: ${src}`));
		img.src = src;
	});
}

class BlogOraclePet extends HTMLElement {
	private stage?: HTMLElement;
	private hud?: HTMLElement;
	private hudText?: HTMLElement;
	private toggleBtn?: HTMLButtonElement;
	private actors: Record<PetKind, PetActor> | null = null;
	private reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
	private listeners?: AbortController;
	private rafId = 0;
	private lastTs = 0;
	private idleSeconds = 0;
	private happyTimer = 0;
	private resting = false;
	private overdrive = false;
	private clickTimes: number[] = [];
	private lineIndex = 0;
	private hudTimer = 0;
	private hudTarget: PetKind = "navi";
	private hackBurstTimer = 0;

	connectedCallback() {
		this.stage =
			this.querySelector<HTMLElement>("[data-oracle-stage]") ?? undefined;
		this.hud =
			this.querySelector<HTMLElement>("[data-oracle-hud]") ?? undefined;
		this.hudText =
			this.querySelector<HTMLElement>("[data-oracle-text]") ?? undefined;
		this.toggleBtn =
			this.querySelector<HTMLButtonElement>("[data-oracle-toggle]") ??
			undefined;

		const naviEl = this.querySelector<HTMLElement>('[data-actor="navi"]');
		const podEl = this.querySelector<HTMLElement>('[data-actor="pod"]');
		const naviCanvas = naviEl?.querySelector<HTMLCanvasElement>("canvas");
		const podCanvas = podEl?.querySelector<HTMLCanvasElement>("canvas");
		const naviCtx = naviCanvas?.getContext("2d");
		const podCtx = podCanvas?.getContext("2d");

		if (
			!this.stage ||
			!naviEl ||
			!podEl ||
			!naviCanvas ||
			!podCanvas ||
			!naviCtx ||
			!podCtx
		) {
			return;
		}

		const isMobile = window.innerWidth <= 640;
		const naviDisplay = isMobile ? 68 : 80;
		const podDisplay = isMobile ? 50 : 58;
		const width = window.innerWidth;
		const startX = Math.max(84, Math.min(width - 180, width * 0.16));

		this.actors = {
			navi: {
				kind: "navi",
				el: naviEl,
				canvas: naviCanvas,
				ctx: naviCtx,
				frameSize: 64,
				displayWidth: naviDisplay,
				displayHeight: naviDisplay,
				sheet: null,
				x: startX,
				y: 0,
				vx: 24,
				vy: 0,
				facing: 1,
				state: "walk",
				stateTimer: 3.5,
				animPhase: 0,
				scaleX: 1,
				scaleY: 1,
				carrier: null,
				dragging: false,
				dragOffsetX: 0,
				dragOffsetY: 0,
				lastPointerX: 0,
				lastPointerY: 0,
				dragMoved: false,
				pointerVx: 0,
				pointerVy: 0,
			},
			pod: {
				kind: "pod",
				el: podEl,
				canvas: podCanvas,
				ctx: podCtx,
				frameSize: 48,
				displayWidth: podDisplay,
				displayHeight: podDisplay,
				sheet: null,
				x: Math.min(width - 96, startX + 82),
				y: 0,
				vx: -16,
				vy: 0,
				facing: -1,
				state: "idle",
				stateTimer: 4.2,
				animPhase: 1.1,
				scaleX: 1,
				scaleY: 1,
				carrier: null,
				dragging: false,
				dragOffsetX: 0,
				dragOffsetY: 0,
				lastPointerX: 0,
				lastPointerY: 0,
				dragMoved: false,
				pointerVx: 0,
				pointerVy: 0,
			},
		};

		this.listeners = new AbortController();
		const { signal } = this.listeners;

		this.bindActor(this.actors.navi, signal);
		this.bindActor(this.actors.pod, signal);

		this.toggleBtn?.addEventListener("click", this.toggleRest, { signal });
		window.addEventListener("resize", this.handleResize, {
			passive: true,
			signal,
		});
		document.addEventListener("copy", this.handleCopy, { signal });
		document.addEventListener("swup:page:view", this.handlePageChange, {
			signal,
		});
		document.addEventListener("visibilitychange", this.syncPlayback, {
			signal,
		});
		this.reduced.addEventListener("change", this.syncPlayback, { signal });

		this.resting = localStorage.getItem(STORAGE_REST_KEY) === "1";
		this.applyRestState();
		this.renderPositions();

		const naviSrc = this.dataset.naviSrc ?? "/pets/navi-sheet.png";
		const podSrc = this.dataset.podSrc ?? "/pets/pod-sheet.png";
		void Promise.all([loadSprite(naviSrc), loadSprite(podSrc)])
			.then(([naviImg, podImg]) => {
				if (!this.actors || signal.aborted) return;
				this.actors.navi.sheet = naviImg;
				this.actors.pod.sheet = podImg;
				this.drawAll();
				this.syncPlayback();
			})
			.catch((error: unknown) => {
				console.error("Failed to load Oracle pet sprites", error);
			});
	}

	disconnectedCallback() {
		this.listeners?.abort();
		cancelAnimationFrame(this.rafId);
		this.rafId = 0;
		window.clearTimeout(this.hudTimer);
		window.clearTimeout(this.hackBurstTimer);
	}

	private bindActor(actor: PetActor, signal: AbortSignal) {
		actor.el.addEventListener(
			"pointerdown",
			(event) => {
				if (event.button !== 0 && event.pointerType === "mouse") return;
				this.idleSeconds = 0;
				actor.dragging = true;
				actor.dragMoved = false;
				actor.carrier = null;
				if (this.actors) {
					const otherKind: PetKind = actor.kind === "navi" ? "pod" : "navi";
					if (this.actors[otherKind].carrier === actor.kind) {
						this.actors[otherKind].carrier = null;
						this.actors[otherKind].vy = -40;
					}
				}
				actor.state = "air";
				actor.vx = 0;
				actor.vy = 0;
				actor.pointerVx = 0;
				actor.pointerVy = 0;
				actor.lastPointerX = event.clientX;
				actor.lastPointerY = event.clientY;
				const rect = actor.el.getBoundingClientRect();
				actor.dragOffsetX = event.clientX - rect.left;
				actor.dragOffsetY = event.clientY - rect.top;
				actor.el.setPointerCapture(event.pointerId);
				actor.el.classList.add("is-dragging");
				this.ensureRunning();
			},
			{ signal },
		);

		actor.el.addEventListener(
			"pointermove",
			(event) => {
				if (!actor.dragging) return;
				const dx = event.clientX - actor.lastPointerX;
				const dy = event.clientY - actor.lastPointerY;
				if (Math.hypot(dx, dy) > 2) actor.dragMoved = true;

				const targetX = event.clientX - actor.dragOffsetX;
				const floorTop = window.innerHeight - actor.displayHeight - 10;
				const targetY = Math.min(
					0,
					event.clientY - actor.dragOffsetY - floorTop,
				);

				actor.pointerVx = Math.max(-420, Math.min(420, dx * 26));
				actor.pointerVy = Math.max(-420, Math.min(420, dy * 26));
				if (Math.abs(dx) > 1.5) actor.facing = dx > 0 ? 1 : -1;
				actor.x = this.clampX(targetX, actor.displayWidth);
				actor.y = Math.max(-(window.innerHeight - 120), targetY);
				actor.lastPointerX = event.clientX;
				actor.lastPointerY = event.clientY;
				this.renderPositions();
			},
			{ signal },
		);

		const release = (event: PointerEvent) => {
			if (!actor.dragging) return;
			actor.dragging = false;
			actor.el.classList.remove("is-dragging");
			if (actor.el.hasPointerCapture(event.pointerId)) {
				actor.el.releasePointerCapture(event.pointerId);
			}

			if (!actor.dragMoved) {
				this.handleTap(actor);
				return;
			}

			if (this.tryStack(actor)) return;

			actor.vx = actor.pointerVx * 0.45;
			actor.vy = Math.min(80, actor.pointerVy * 0.45);
			actor.state = actor.y < -2 ? "air" : "idle";
			actor.stateTimer = 1.6;
		};

		actor.el.addEventListener("pointerup", release, { signal });
		actor.el.addEventListener("pointercancel", release, { signal });
	}

	private stackHeightFor(base: PetActor): number {
		return base.kind === "pod"
			? Math.round(base.displayHeight * 0.68)
			: Math.round(base.displayHeight * 0.78);
	}

	private tryStack(actor: PetActor): boolean {
		if (!this.actors) return false;
		const baseKind: PetKind = actor.kind === "navi" ? "pod" : "navi";
		const base = this.actors[baseKind];
		if (base.dragging) return false;

		const actorCenter = actor.x + actor.displayWidth / 2;
		const baseCenter = base.x + base.displayWidth / 2;
		const stackHeight = this.stackHeightFor(base);
		const nearX = Math.abs(actorCenter - baseCenter) < 42;
		const aboveBase =
			actor.y <= base.y - 8 && actor.y >= base.y - stackHeight - 48;

		if (!nearX || !aboveBase) return false;

		actor.carrier = baseKind;
		actor.vx = 0;
		actor.vy = 0;
		actor.x = baseCenter - actor.displayWidth / 2;
		actor.y = base.y - stackHeight;
		actor.state = "idle";
		actor.stateTimer = 4;
		actor.scaleX = 1.18;
		actor.scaleY = 0.84;
		base.scaleX = 1.14;
		base.scaleY = 0.88;
		this.happyTimer = 1.8;
		this.say(
			actor.kind === "navi" ? "高空棱镜视野已锁定 ★" : "浮游机顶层承托稳定！",
			actor.kind,
		);
		this.renderPositions();
		return true;
	}

	private handleTap(actor: PetActor) {
		this.idleSeconds = 0;
		this.happyTimer = 1.6;
		const now = performance.now();
		this.clickTimes = this.clickTimes.filter((t) => now - t < 1800);
		this.clickTimes.push(now);

		if (this.clickTimes.length >= 4) {
			this.clickTimes = [];
			this.overdrive = !this.overdrive;
			this.stage?.classList.toggle("is-overdrive", this.overdrive);
			actor.vy = -190;
			actor.state = "air";
			this.say(
				this.overdrive
					? "★ PRISM OVERDRIVE · 全息支援全开！"
					: "全息滤镜已收起，恢复日常巡航~",
				actor.kind,
			);
			return;
		}

		actor.vy = -165;
		actor.state = "air";
		actor.scaleX = 0.84;
		actor.scaleY = 1.18;
		const line = LINES[this.lineIndex % LINES.length];
		this.lineIndex += 1;
		this.say(line, actor.kind);
	}

	private handleCopy = () => {
		if (this.resting || !this.actors) return;
		const { navi } = this.actors;
		this.idleSeconds = 0;
		if (!navi.dragging) {
			navi.state = "hack";
			navi.vx = 0;
			navi.stateTimer = 4;
			navi.scaleX = 1.1;
			navi.scaleY = 0.92;
		}
		this.say("代码信号已捕获 · 写入棱镜缓存！", "navi");
		window.clearTimeout(this.hackBurstTimer);
		this.hackBurstTimer = window.setTimeout(() => {
			if (navi.state === "hack") navi.state = "idle";
		}, 4000);
		this.ensureRunning();
	};

	private handlePageChange = () => {
		if (this.resting || !this.actors || this.reduced.matches) return;
		const { pod } = this.actors;
		if (!pod.dragging && pod.carrier === null && pod.y >= -1) {
			pod.vy = -95;
			pod.state = "air";
		}
	};

	private toggleRest = () => {
		this.resting = !this.resting;
		localStorage.setItem(STORAGE_REST_KEY, this.resting ? "1" : "0");
		this.applyRestState();
		if (!this.resting) {
			this.idleSeconds = 0;
			this.happyTimer = 1.4;
			this.say("Oracle 支援重新上线！", "navi");
		}
		this.syncPlayback();
	};

	private applyRestState() {
		this.classList.toggle("is-resting", this.resting);
		if (this.toggleBtn) {
			this.toggleBtn.setAttribute("aria-pressed", String(!this.resting));
			this.toggleBtn.title = this.resting
				? "唤醒 Oracle 桌宠"
				: "让 Oracle 桌宠休息";
		}
	}

	private say(message: string, target: PetKind) {
		if (!this.hud || !this.hudText || this.resting) return;
		this.hudTarget = target;
		this.hudText.textContent = message;
		this.hud.hidden = false;
		this.positionHud();
		window.clearTimeout(this.hudTimer);
		this.hudTimer = window.setTimeout(() => {
			if (this.hud) this.hud.hidden = true;
		}, 2800);
	}

	private clampX(x: number, width: number): number {
		const minX = 76;
		const maxX = Math.max(minX, window.innerWidth - width - 84);
		return Math.max(minX, Math.min(maxX, x));
	}

	private handleResize = () => {
		if (!this.actors) return;
		const isMobile = window.innerWidth <= 640;
		this.actors.navi.displayWidth = isMobile ? 68 : 80;
		this.actors.navi.displayHeight = isMobile ? 68 : 80;
		this.actors.pod.displayWidth = isMobile ? 50 : 58;
		this.actors.pod.displayHeight = isMobile ? 50 : 58;
		for (const actor of Object.values(this.actors)) {
			actor.x = this.clampX(actor.x, actor.displayWidth);
		}
		this.renderPositions();
	};

	private syncPlayback = () => {
		if (document.hidden || this.resting) {
			cancelAnimationFrame(this.rafId);
			this.rafId = 0;
			return;
		}
		this.ensureRunning();
	};

	private ensureRunning() {
		if (this.rafId || document.hidden || this.resting) return;
		this.lastTs = performance.now();
		this.rafId = requestAnimationFrame(this.tick);
	}

	private tick = (now: number) => {
		this.rafId = 0;
		if (!this.actors || document.hidden || this.resting) return;

		const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
		this.lastTs = now;
		this.idleSeconds += dt;
		if (this.happyTimer > 0)
			this.happyTimer = Math.max(0, this.happyTimer - dt);

		const isReduced = this.reduced.matches;
		const list: PetActor[] = [this.actors.pod, this.actors.navi];

		for (const actor of list) {
			actor.animPhase += dt * (actor.state === "hack" ? 5.2 : 3.8);
			actor.scaleX += (1 - actor.scaleX) * Math.min(1, dt * 12);
			actor.scaleY += (1 - actor.scaleY) * Math.min(1, dt * 12);

			if (actor.dragging) continue;

			if (actor.carrier) {
				const base = this.actors[actor.carrier];
				actor.x = base.x + (base.displayWidth - actor.displayWidth) / 2;
				actor.y = base.y - this.stackHeightFor(base);
				actor.facing = base.facing;
				actor.state = "idle";
				continue;
			}

			if (actor.y < 0 || actor.vy < 0) {
				actor.vy += 680 * dt;
				actor.x = this.clampX(actor.x + actor.vx * dt, actor.displayWidth);
				actor.y += actor.vy * dt;
				actor.state = "air";

				if (actor.y >= 0) {
					actor.y = 0;
					if (Math.abs(actor.vy) > 90) {
						actor.vy = -actor.vy * 0.34;
						actor.scaleX = 1.22;
						actor.scaleY = 0.8;
					} else {
						actor.vy = 0;
						actor.vx = 0;
						actor.state = "idle";
						actor.stateTimer = 1.8;
						actor.scaleX = 1.15;
						actor.scaleY = 0.87;
					}
				}
				continue;
			}

			if (isReduced) {
				actor.vx = 0;
				actor.state = "idle";
				continue;
			}

			if (
				this.idleSeconds > 28 &&
				actor.kind === "navi" &&
				actor.state !== "hack"
			) {
				actor.state = "sleep";
				actor.vx = 0;
				continue;
			}

			actor.stateTimer -= dt;
			if (actor.state === "walk") {
				const nextX = actor.x + actor.vx * dt;
				const clamped = this.clampX(nextX, actor.displayWidth);
				if (clamped !== nextX) {
					actor.vx = -actor.vx;
					actor.facing = actor.vx >= 0 ? 1 : -1;
				}
				actor.x = clamped;
			}

			if (actor.stateTimer <= 0) {
				this.pickNextState(actor);
			}
		}

		this.drawAll();
		this.renderPositions();
		this.rafId = requestAnimationFrame(this.tick);
	};

	private pickNextState(actor: PetActor) {
		const roll = Math.random();
		if (actor.kind === "navi") {
			if (roll < 0.45) {
				actor.state = "walk";
				const dir = Math.random() < 0.5 ? -1 : 1;
				actor.facing = dir;
				actor.vx = dir * (20 + Math.random() * 14);
				actor.stateTimer = 2.4 + Math.random() * 2.6;
				return;
			}
			if (roll < 0.78) {
				actor.state = "hack";
				actor.vx = 0;
				actor.stateTimer = 3.2 + Math.random() * 2.8;
				return;
			}
			actor.state = "idle";
			actor.vx = 0;
			actor.stateTimer = 2 + Math.random() * 2;
			return;
		}

		if (roll < 0.55) {
			actor.state = "walk";
			const dir = Math.random() < 0.5 ? -1 : 1;
			actor.facing = dir;
			actor.vx = dir * (15 + Math.random() * 12);
			actor.stateTimer = 2.8 + Math.random() * 2.8;
			return;
		}
		actor.state = "idle";
		actor.vx = 0;
		actor.stateTimer = 2.2 + Math.random() * 2.4;
	}

	private drawAll() {
		if (!this.actors) return;
		this.drawNavi(this.actors.navi);
		this.drawPod(this.actors.pod);
	}

	private drawNavi(actor: PetActor) {
		const { ctx, frameSize, state, animPhase, facing, sheet } = actor;
		if (!sheet) return;
		ctx.clearRect(0, 0, frameSize, frameSize);
		ctx.imageSmoothingEnabled = false;

		let frameIndex = 0;
		if (state === "hack") {
			frameIndex = Math.floor(animPhase) % 2 === 0 ? 4 : 5;
		} else if (state === "sleep") {
			frameIndex = 4;
		} else if (state === "walk" || state === "air") {
			frameIndex = Math.floor(animPhase) % 2 === 0 ? 2 : 3;
		} else {
			frameIndex = Math.sin(animPhase * 1.4) > 0.4 ? 1 : 0;
		}

		ctx.save();
		if (facing === -1) {
			ctx.translate(frameSize, 0);
			ctx.scale(-1, 1);
		}
		ctx.drawImage(
			sheet,
			frameIndex * frameSize,
			0,
			frameSize,
			frameSize,
			0,
			0,
			frameSize,
			frameSize,
		);
		ctx.restore();

		if (this.happyTimer > 0) {
			const bounce = Math.round(Math.sin(this.happyTimer * 6) * 2);
			drawMiniPixels(ctx, HEART_PIXELS, 48, 3 + bounce);
		} else if (state === "sleep") {
			const drift = Math.floor(animPhase) % 3;
			drawMiniPixels(ctx, Z_PIXELS, 50, 7 - drift * 2);
		}
	}

	private drawPod(actor: PetActor) {
		const { ctx, frameSize, animPhase, state, sheet } = actor;
		if (!sheet) return;
		ctx.clearRect(0, 0, frameSize, frameSize);
		ctx.imageSmoothingEnabled = false;

		const frameIndex = state !== "air" && Math.sin(animPhase * 1.8) > 0 ? 1 : 0;
		ctx.drawImage(
			sheet,
			frameIndex * frameSize,
			0,
			frameSize,
			frameSize,
			0,
			0,
			frameSize,
			frameSize,
		);
	}

	private renderPositions() {
		if (!this.actors) return;
		for (const actor of Object.values(this.actors)) {
			actor.el.style.transform = `translate3d(${Math.round(actor.x)}px, ${Math.round(actor.y)}px, 0) scale(${actor.scaleX.toFixed(3)}, ${actor.scaleY.toFixed(3)})`;
		}
		this.positionHud();
	}

	private positionHud() {
		if (!this.hud || this.hud.hidden || !this.actors) return;
		const actor = this.actors[this.hudTarget];
		const centerX = actor.x + actor.displayWidth / 2;
		const safeX = Math.max(120, Math.min(window.innerWidth - 120, centerX));
		const bottomOffset = Math.max(88, actor.displayHeight - actor.y + 18);
		this.hud.style.left = `${Math.round(safeX)}px`;
		this.hud.style.bottom = `${Math.round(bottomOffset)}px`;
	}
}

function drawMiniPixels(
	ctx: CanvasRenderingContext2D,
	grid: string[],
	startX: number,
	startY: number,
) {
	const colors: Record<string, string> = {
		r: "#fb7185",
		R: "#ffe4e6",
		z: "#7dd3fc",
	};
	for (let r = 0; r < grid.length; r++) {
		const row = grid[r];
		for (let c = 0; c < row.length; c++) {
			const color = colors[row[c]];
			if (!color) continue;
			ctx.fillStyle = color;
			ctx.fillRect(startX + c * 2, startY + r * 2, 2, 2);
		}
	}
}

if (!customElements.get("blog-oracle-pet")) {
	customElements.define("blog-oracle-pet", BlogOraclePet);
}
