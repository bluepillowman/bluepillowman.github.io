type PetKind = "navi" | "pod";
type PetState = "idle" | "walk" | "hack" | "sleep" | "air";

interface PetActor {
	kind: PetKind;
	el: HTMLElement;
	canvas: HTMLCanvasElement;
	ctx: CanvasRenderingContext2D;
	width: number;
	height: number;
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

const PALETTE: Record<string, string> = {
	h: "#ff7838",
	H: "#ffb07c",
	d: "#d94e1f",
	w: "#f8fafc",
	r: "#fb7185",
	R: "#f43f5e",
	g: "#34d399",
	G: "#6ee7b7",
	l: "#a3e635",
	k: "#1e293b",
	m: "#475569",
	s: "#ffe0bd",
	B: "#fda4af",
	a: "#ffffff",
	c: "#658640",
	C: "#4a652c",
	b: "#273449",
	o: "#111927",
	O: "#24354f",
	p: "#58769e",
};

const NAVI_CHIBI_BASE = [
	"...........HH...........",
	"..........HH............",
	".......hhhhhhhh.........",
	".....hhHHHHHHHHhh.......",
	"....hhHHHHHHHHHHhh......",
	"...whhHHHHHHHHHHhhw.....",
	"..rrhhssHHHHHHsshhgg....",
	"..rwhmssmmssmmssmhwr....",
	"..rwhmaKsmssmaKsmhwr....",
	"..wwhmsGksmmsGksmhww....",
	"...whsBBssssssBBshw.....",
	"....dhsssssssssshd......",
	"....dhddwwwwwddhd.......",
	"....dhhdccccccdhhd......",
	"...shhhcCCCCCCchhhs.....",
	"...dhh.cCCCCCCc.hhd.....",
	"...d...cccccccc...d.....",
	".......bb....bb.........",
	"......bbb....bbb........",
];

const NAVI_CHIBI_WALK_A = [
	"...........HH...........",
	"..........HH............",
	".......hhhhhhhh.........",
	".....hhHHHHHHHHhh.......",
	"....hhHHHHHHHHHHhh......",
	"...whhHHHHHHHHHHhhw.....",
	"..rrhhssHHHHHHsshhgg....",
	"..rwhmssmmssmmssmhwr....",
	"..rwhmaKsmssmaKsmhwr....",
	"..wwhmsGksmmsGksmhww....",
	"...whsBBssssssBBshw.....",
	"....dhsssssssssshd......",
	"....dhddwwwwwddhd.......",
	"...shhhdccccccdhhhs.....",
	"....dhhcCCCCCCchhd......",
	"....d..cccccccc..d......",
	"......bb......bb........",
	".....bbb......bbb.......",
	"........................",
];

const NAVI_CHIBI_WALK_B = [
	"...........HH...........",
	"..........HH............",
	".......hhhhhhhh.........",
	".....hhHHHHHHHHhh.......",
	"....hhHHHHHHHHHHhh......",
	"...whhHHHHHHHHHHhhw.....",
	"..rrhhssHHHHHHsshhgg....",
	"..rwhmssmmssmmssmhwr....",
	"..rwhmaKsmssmaKsmhwr....",
	"..wwhmsGksmmsGksmhww....",
	"...whsBBssssssBBshw.....",
	"....dhsssssssssshd......",
	"....dhddwwwwwddhd.......",
	"....dhhdccccccdhhd......",
	"...shhhcCCCCCCchhhs.....",
	"....d..cccccccc..d......",
	"........bbbbbb..........",
	".......bbb..bbb.........",
	"........................",
];

const NAVI_CHIBI_HACK = [
	"........................",
	"...........HH...........",
	"..........HH............",
	".......hhhhhhhh.........",
	".....hhHHHHHHHHhh.......",
	"....hhHHHHHHHHHHhh......",
	"...whhHHHHHHHHHHhhw.....",
	"..rrhhssHHHHHHsshhgg....",
	"..rwhmssmmssmmssmhwr....",
	"..rwhmaGsmssmaGsmhwr....",
	"..wwhmsGksmmsGksmhww....",
	"...whsBBssssssBBshw.....",
	"....dhsssssssssshd...g..",
	"....dhddwwwwwddhd...GGG.",
	"....dhhdccccccdhhss.g.g.",
	"....dhhcCCCCCCcss.lgggg.",
	".....d.cccccccc.gggggg..",
	"......bbb....bbb........",
	"........................",
];

const NAVI_CHIBI_SLEEP = [
	"........................",
	"........................",
	"...........HH...........",
	"..........HH............",
	".......hhhhhhhh.........",
	".....hhHHHHHHHHhh.......",
	"....hhHHHHHHHHHHhh......",
	"...whhHHHHHHHHHHhhw.....",
	"..rrhhssHHHHHHsshhgg....",
	"..rwhmssmmssmmssmhwr....",
	"..rwhmkksmssmkksmhwr....",
	"..wwhmssssssssssmhww....",
	"...whsBBssssssBBshw.....",
	"....dhsssssssssshd......",
	"....dhddwwwwwddhd.......",
	"....dhhccccccccchhd.....",
	".....ddbbbbbbbbbdd......",
	"........................",
	"........................",
];

const NAVI_CHIBI_AIR = [
	"...........HH...........",
	"..........HH............",
	"..s....hhhhhhhh....s....",
	"..hh.hhHHHHHHHHhh.hh....",
	"...hhhhHHHHHHHHhhhh.....",
	"...whhHHHHHHHHHHhhw.....",
	"..rrhhssHHHHHHsshhgg....",
	"..rwhmssmmssmmssmhwr....",
	"..rwhmkGsmssmkGsmhwr....",
	"..wwhmsaKsmmmsaKmhww....",
	"...whsBBssssssBBshw.....",
	"....dhsssssssssshd......",
	"....dhddwwwwwddhd.......",
	"....hh.dccccccd.hh......",
	".......cCCCCCCc.........",
	"......bb......bb........",
	"........................",
	"........................",
	"........................",
];

const POD_CUTE_GRID = [
	".....pppppppp.....",
	"...ppOOOOOOOOpp...",
	"..pOOooooooooOOp..",
	".pOoggggggggggoOp.",
	"pOogoooooooooooOOp",
	"pOookaaGooGaaakOOp",
	"pOookaGGooGGaakOOp",
	"pOookGooooooGkkOOp",
	"pOooooBBooBBoooOOp",
	".pOOolllllllloOOp.",
	"..ppOOOOOOOOOOpp..",
	"....pppppppppp....",
	"......g....g......",
	".......G..G.......",
];

const HEART_GRID = ["r.r", "rRr", ".r."];

const LINES = [
	"Oracle 导航上线，支援就交给我吧！",
	"检测到访客信号 ★ 欢迎来到 BlueDream",
	"嘿咻！试着把我叠到浮游机上面？",
	"Mementos 扫描完毕，今天也是好天气~",
	"写代码别忘了保存和喝水 (｡•̀ᴗ-)✧",
	"连击四下会触发全息极光彩蛋哦！",
];

const STORAGE_REST_KEY = "bluedream-oracle-rest";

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

		const width = window.innerWidth;
		const startX = Math.max(84, Math.min(width - 170, width * 0.16));

		this.actors = {
			navi: {
				kind: "navi",
				el: naviEl,
				canvas: naviCanvas,
				ctx: naviCtx,
				width: 72,
				height: 72,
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
				width: 60,
				height: 52,
				x: Math.min(width - 96, startX + 74),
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
		window.addEventListener("resize", this.clampAll, { passive: true, signal });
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
		this.drawAll();
		this.renderPositions();
		this.syncPlayback();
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
				const floorTop = window.innerHeight - actor.height - 10;
				const targetY = Math.min(
					0,
					event.clientY - actor.dragOffsetY - floorTop,
				);

				actor.pointerVx = Math.max(-420, Math.min(420, dx * 26));
				actor.pointerVy = Math.max(-420, Math.min(420, dy * 26));
				if (Math.abs(dx) > 1.5) actor.facing = dx > 0 ? 1 : -1;
				actor.x = this.clampX(targetX, actor.width);
				actor.y = Math.max(-(window.innerHeight - 110), targetY);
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

	private tryStack(actor: PetActor): boolean {
		if (!this.actors) return false;
		const baseKind: PetKind = actor.kind === "navi" ? "pod" : "navi";
		const base = this.actors[baseKind];
		if (base.dragging) return false;

		const actorCenter = actor.x + actor.width / 2;
		const baseCenter = base.x + base.width / 2;
		const stackHeight = base.height - 14;
		const nearX = Math.abs(actorCenter - baseCenter) < 40;
		const aboveBase =
			actor.y <= base.y - 10 && actor.y >= base.y - stackHeight - 44;

		if (!nearX || !aboveBase) return false;

		actor.carrier = baseKind;
		actor.vx = 0;
		actor.vy = 0;
		actor.x = baseCenter - actor.width / 2;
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
		this.happyTimer = 1.5;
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

	private clampAll = () => {
		if (!this.actors) return;
		for (const actor of Object.values(this.actors)) {
			actor.x = this.clampX(actor.x, actor.width);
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
			actor.animPhase += dt * (actor.state === "hack" ? 6 : 4);
			actor.scaleX += (1 - actor.scaleX) * Math.min(1, dt * 12);
			actor.scaleY += (1 - actor.scaleY) * Math.min(1, dt * 12);

			if (actor.dragging) continue;

			if (actor.carrier) {
				const base = this.actors[actor.carrier];
				actor.x = base.x + (base.width - actor.width) / 2;
				actor.y = base.y - (base.height - 14);
				actor.facing = base.facing;
				actor.state = "idle";
				continue;
			}

			if (actor.y < 0 || actor.vy < 0) {
				actor.vy += 680 * dt;
				actor.x = this.clampX(actor.x + actor.vx * dt, actor.width);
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
				const clamped = this.clampX(nextX, actor.width);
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
		const { ctx, width, height, state, animPhase, facing } = actor;
		ctx.clearRect(0, 0, width, height);
		ctx.imageSmoothingEnabled = false;

		let grid = NAVI_CHIBI_BASE;
		if (state === "air") grid = NAVI_CHIBI_AIR;
		else if (state === "sleep") grid = NAVI_CHIBI_SLEEP;
		else if (state === "hack") grid = NAVI_CHIBI_HACK;
		else if (state === "walk") {
			grid =
				Math.floor(animPhase) % 2 === 0 ? NAVI_CHIBI_WALK_A : NAVI_CHIBI_WALK_B;
		}

		const bob = state === "idle" && Math.sin(animPhase * 1.6) > 0.65 ? -1 : 0;
		const px = 3;
		const offsetY = 12 + bob;

		ctx.save();
		if (facing === -1) {
			ctx.translate(width, 0);
			ctx.scale(-1, 1);
		}
		drawMatrix(ctx, grid, 0, offsetY, px);

		const isBlinking =
			state !== "sleep" && Math.floor(animPhase * 2.2) % 14 === 0;
		if (this.happyTimer > 0 || isBlinking) {
			ctx.fillStyle = "#1e293b";
			ctx.fillRect(6 * px, offsetY + 9 * px, 2 * px, px);
			ctx.fillRect(14 * px, offsetY + 9 * px, 2 * px, px);
			ctx.fillStyle = "#ffe0bd";
			ctx.fillRect(6 * px, offsetY + 8 * px, 2 * px, px);
			ctx.fillRect(14 * px, offsetY + 8 * px, 2 * px, px);
		}

		if (this.happyTimer > 0) {
			const floatHeart = Math.round(Math.sin(this.happyTimer * 5) * 2);
			drawMatrix(ctx, HEART_GRID, 16 * px, Math.max(0, 2 + floatHeart), px);
		} else if (state === "hack" && Math.floor(animPhase * 1.6) % 2 === 0) {
			ctx.fillStyle = "#6ee7b7";
			ctx.fillRect(19 * px, offsetY + 10 * px, px, px);
			ctx.fillRect(21 * px, offsetY + 8 * px, px, px);
		} else if (state === "sleep") {
			ctx.fillStyle = "#7dd3fc";
			const zShift = Math.floor(animPhase) % 3;
			ctx.fillRect(17 * px, offsetY + (2 - zShift) * px, px * 2, px);
		}
		ctx.restore();
	}

	private drawPod(actor: PetActor) {
		const { ctx, width, height, animPhase, state } = actor;
		ctx.clearRect(0, 0, width, height);
		ctx.imageSmoothingEnabled = false;

		const floatY =
			state === "air" ? 0 : Math.round(Math.sin(animPhase * 1.6) * 2.5);
		const px = 3;
		drawMatrix(ctx, POD_CUTE_GRID, 3, 6 + floatY, px);

		if (Math.floor(animPhase * 2) % 9 === 0) {
			ctx.fillStyle = "#111927";
			ctx.fillRect(3 + 5 * px, 6 + floatY + 5 * px, 8 * px, 2 * px);
			ctx.fillStyle = "#a3e635";
			ctx.fillRect(3 + 5 * px, 6 + floatY + 6 * px, 2 * px, px);
			ctx.fillRect(3 + 11 * px, 6 + floatY + 6 * px, 2 * px, px);
		}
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
		const centerX = actor.x + actor.width / 2;
		const safeX = Math.max(120, Math.min(window.innerWidth - 120, centerX));
		const bottomOffset = Math.max(82, actor.height - actor.y + 18);
		this.hud.style.left = `${Math.round(safeX)}px`;
		this.hud.style.bottom = `${Math.round(bottomOffset)}px`;
	}
}

function drawMatrix(
	ctx: CanvasRenderingContext2D,
	grid: string[],
	startX: number,
	startY: number,
	px: number,
) {
	for (let r = 0; r < grid.length; r++) {
		const row = grid[r];
		for (let c = 0; c < row.length; c++) {
			const ch = row[c];
			if (ch === ".") continue;
			const color = PALETTE[ch] ?? (ch === "K" ? "#0f172a" : undefined);
			if (!color) continue;
			ctx.fillStyle = color;
			ctx.fillRect(startX + c * px, startY + r * px, px, px);
		}
	}
}

if (!customElements.get("blog-oracle-pet")) {
	customElements.define("blog-oracle-pet", BlogOraclePet);
}
