type PetKind = "navi" | "pod";
type PetState = "idle" | "walk" | "hack" | "listen" | "sleep" | "air";
type EmoteKind =
	| "none"
	| "music"
	| "love"
	| "shock"
	| "dizzy"
	| "sweat"
	| "sparkle"
	| "vein"
	| "sleep";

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
	dragSeconds: number;
	dragOffsetX: number;
	dragOffsetY: number;
	lastPointerX: number;
	lastPointerY: number;
	dragMoved: boolean;
	pointerVx: number;
	pointerVy: number;
}

const LINES = [
	"Oracle 导航上线，支援就交给我吧！",
	"检测到访客信号 ★ 欢迎来到 BlueDream",
	"嘿咻！试着把我叠到黑曜浮游机上面？",
	"星图扫描完毕，今天也是适合写代码的好天气~",
	"写代码别忘了保存和喝水 (｡•̀ᴗ-)✧",
	"连续猛戳四下会触发全息极光彩蛋哦！",
];

const STORAGE_REST_KEY = "bluedream-oracle-rest";

const EMOTE_FRAMES: Record<Exclude<EmoteKind, "none">, number> = {
	music: 0,
	love: 2,
	shock: 3,
	dizzy: 4,
	sweat: 5,
	sparkle: 6,
	vein: 7,
	sleep: 8,
};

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
	private emoteCanvas?: HTMLCanvasElement;
	private emoteCtx?: CanvasRenderingContext2D;
	private emoteSheet: HTMLImageElement | null = null;
	private actors: Record<PetKind, PetActor> | null = null;
	private reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
	private listeners?: AbortController;
	private rafId = 0;
	private lastTs = 0;
	private idleSeconds = 0;
	private emoteKind: EmoteKind = "none";
	private emoteTimer = 0;
	private emotePhase = 0;
	private lastEmoteFrame = -2;
	private musicPlaying = false;
	private musicTitle = "";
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
		const naviCanvas = naviEl?.querySelector<HTMLCanvasElement>(".oracle-body");
		const emoteCanvas =
			naviEl?.querySelector<HTMLCanvasElement>(".oracle-emote");
		const podCanvas = podEl?.querySelector<HTMLCanvasElement>("canvas");
		const naviCtx = naviCanvas?.getContext("2d");
		const emoteCtx = emoteCanvas?.getContext("2d");
		const podCtx = podCanvas?.getContext("2d");

		if (
			!this.stage ||
			!naviEl ||
			!podEl ||
			!naviCanvas ||
			!emoteCanvas ||
			!podCanvas ||
			!naviCtx ||
			!emoteCtx ||
			!podCtx
		) {
			return;
		}

		this.emoteCanvas = emoteCanvas;
		this.emoteCtx = emoteCtx;

		const width = window.innerWidth;
		const startX = Math.max(84, Math.min(width - 180, width * 0.16));

		this.actors = {
			navi: {
				kind: "navi",
				el: naviEl,
				canvas: naviCanvas,
				ctx: naviCtx,
				frameSize: 32,
				displayWidth: naviCanvas.clientWidth || 96,
				displayHeight: naviCanvas.clientHeight || 96,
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
				dragSeconds: 0,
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
				frameSize: 24,
				displayWidth: podCanvas.clientWidth || 72,
				displayHeight: podCanvas.clientHeight || 72,
				sheet: null,
				x: Math.min(width - 96, startX + 94),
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
				dragSeconds: 0,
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
		window.addEventListener("bluedream:music-state", this.handleMusicState, {
			signal,
		});
		window.addEventListener("bluedream:music-error", this.handleMusicError, {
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
		this.syncInitialMusicState();
		this.renderPositions();

		const naviSrc = this.dataset.naviSrc ?? "/pets/navi-sheet.png";
		const podSrc = this.dataset.podSrc ?? "/pets/pod-sheet.png";
		const emoteSrc = this.dataset.emoteSrc ?? "/pets/emotes-sheet.png";
		void Promise.all([
			loadSprite(naviSrc),
			loadSprite(podSrc),
			loadSprite(emoteSrc),
		])
			.then(([naviImg, podImg, emoteImg]) => {
				if (!this.actors || signal.aborted) return;
				this.actors.navi.sheet = naviImg;
				this.actors.pod.sheet = podImg;
				this.emoteSheet = emoteImg;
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

	private syncInitialMusicState() {
		const audio = document.getElementById("bluedream-player-audio");
		if (audio instanceof HTMLAudioElement) {
			const isPlaying = !audio.paused && !audio.ended;
			if (isPlaying && this.actors) {
				this.musicPlaying = true;
				this.actors.navi.state = "listen";
				this.actors.navi.vx = 0;
			}
		}
	}

	private handleMusicState = (event: Event) => {
		if (!this.actors || !(event instanceof CustomEvent)) return;
		const detail = event.detail as { playing?: boolean; title?: string };
		const nextPlaying = Boolean(detail?.playing);
		const nextTitle = typeof detail?.title === "string" ? detail.title : "";
		const trackChanged = nextTitle !== this.musicTitle;
		this.musicTitle = nextTitle;

		if (nextPlaying && !this.musicPlaying) {
			this.musicPlaying = true;
			this.idleSeconds = 0;
			const { navi } = this.actors;
			if (!navi.dragging && navi.y >= -2) {
				navi.state = "listen";
				navi.vx = 0;
				navi.scaleX = 1.08;
				navi.scaleY = 0.92;
			}
			if (!this.resting) {
				this.say(
					nextTitle
						? `♪ 正在跟着节奏听歌：${nextTitle}`
						: "耳机频道已同步，一起听歌吧 ♪",
					"navi",
				);
			}
			this.ensureRunning();
			return;
		}

		if (nextPlaying && trackChanged && !this.resting) {
			this.say(nextTitle ? `♪ 切歌啦：${nextTitle}` : "♪ 切换到下一首", "navi");
		} else if (!nextPlaying && this.musicPlaying) {
			this.musicPlaying = false;
			if (this.actors.navi.state === "listen") {
				this.actors.navi.state = "idle";
				this.actors.navi.stateTimer = 2;
			}
		}
	};

	private handleMusicError = () => {
		if (this.resting || !this.actors) return;
		this.showEmote("sweat", 2.4);
		this.say("唔…这首歌信号受限啦", "navi");
		this.ensureRunning();
	};

	private showEmote(kind: EmoteKind, duration: number) {
		this.emoteKind = kind;
		this.emoteTimer = duration;
		this.emotePhase = 0;
		this.lastEmoteFrame = -2;
	}

	private bindActor(actor: PetActor, signal: AbortSignal) {
		actor.el.addEventListener(
			"pointerdown",
			(event) => {
				if (event.button !== 0 && event.pointerType === "mouse") return;
				this.idleSeconds = 0;
				actor.dragging = true;
				actor.dragSeconds = 0;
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
				this.showEmote("shock", 1.2);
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
			actor.dragSeconds = 0;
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
		const nearX = Math.abs(actorCenter - baseCenter) < 46;
		const aboveBase =
			actor.y <= base.y - 8 && actor.y >= base.y - stackHeight - 48;

		if (!nearX || !aboveBase) return false;

		actor.carrier = baseKind;
		actor.vx = 0;
		actor.vy = 0;
		actor.x = baseCenter - actor.displayWidth / 2;
		actor.y = base.y - stackHeight;
		actor.state =
			actor.kind === "navi" && this.musicPlaying ? "listen" : "idle";
		actor.stateTimer = 4;
		actor.scaleX = 1.18;
		actor.scaleY = 0.84;
		base.scaleX = 1.16;
		base.scaleY = 0.86;
		this.showEmote("love", 2.2);
		this.say(
			actor.kind === "navi" ? "高空棱镜视野已锁定 ★" : "浮游机顶层承托稳定！",
			actor.kind,
		);
		this.renderPositions();
		return true;
	}

	private handleTap(actor: PetActor) {
		if (!this.actors) return;
		this.idleSeconds = 0;

		if (this.overdrive) {
			this.overdrive = false;
			this.clickTimes = [];
			this.stage?.classList.remove("is-overdrive");
			this.emoteKind = "none";
			this.emoteTimer = 0;
			actor.vy = -110;
			actor.state = "air";
			actor.scaleX = 0.9;
			actor.scaleY = 1.1;
			this.say("全息滤镜已收起，恢复日常巡航~", actor.kind);
			return;
		}

		const now = performance.now();
		this.clickTimes = this.clickTimes.filter((t) => now - t < 1800);
		this.clickTimes.push(now);

		if (this.clickTimes.length >= 4) {
			this.clickTimes = [];
			this.overdrive = true;
			this.stage?.classList.add("is-overdrive");
			this.showEmote("sparkle", 2.6);
			this.actors.navi.vy = -180;
			this.actors.navi.state = "air";
			this.actors.pod.vy = -150;
			this.actors.pod.state = "air";
			this.say("★ PRISM OVERDRIVE · 全息支援全开！", actor.kind);
			return;
		}

		if (this.clickTimes.length === 3) {
			this.showEmote("vein", 1.7);
			actor.vy = -140;
			actor.state = "air";
			this.say("喂！别一直戳我头顶的呆毛啦 💢", "navi");
			return;
		}

		if (this.clickTimes.length === 2) {
			this.showEmote("shock", 1.4);
		} else {
			this.showEmote("love", 1.9);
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
		const { navi, pod } = this.actors;
		this.idleSeconds = 0;
		this.showEmote("sparkle", 2.4);
		if (!navi.dragging) {
			navi.state = "hack";
			navi.vx = 0;
			navi.stateTimer = 4;
			navi.scaleX = 1.1;
			navi.scaleY = 0.92;
		}
		if (!pod.dragging && pod.carrier === null && pod.y >= -1) {
			pod.vy = -85;
			pod.state = "air";
		}
		this.say("代码信号已捕获 · 写入棱镜缓存！", "navi");
		window.clearTimeout(this.hackBurstTimer);
		this.hackBurstTimer = window.setTimeout(() => {
			if (navi.state === "hack") {
				navi.state = this.musicPlaying ? "listen" : "idle";
			}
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
			this.showEmote(this.musicPlaying ? "music" : "love", 1.8);
			this.say(
				this.musicPlaying
					? "Oracle 支援上线 · 继续陪你听歌 ♪"
					: "Oracle 支援重新上线！",
				"navi",
			);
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
		for (const actor of Object.values(this.actors)) {
			actor.displayWidth = actor.canvas.clientWidth || actor.displayWidth;
			actor.displayHeight = actor.canvas.clientHeight || actor.displayHeight;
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
		this.emotePhase += dt * (this.musicPlaying ? 4.4 : 4);
		if (this.emoteTimer > 0) {
			this.emoteTimer = Math.max(0, this.emoteTimer - dt);
			if (this.emoteTimer === 0) this.emoteKind = "none";
		}

		const isReduced = this.reduced.matches;
		const list: PetActor[] = [this.actors.pod, this.actors.navi];

		for (const actor of list) {
			const phaseRate =
				actor.state === "listen" ? 4.4 : actor.state === "hack" ? 5.2 : 3.8;
			actor.animPhase += dt * phaseRate;
			actor.scaleX += (1 - actor.scaleX) * Math.min(1, dt * 12);
			actor.scaleY += (1 - actor.scaleY) * Math.min(1, dt * 12);

			if (actor.dragging) {
				actor.dragSeconds += dt;
				if (actor.dragSeconds > 1.8 && this.emoteKind !== "sweat") {
					this.showEmote("sweat", 1.8);
				}
				continue;
			}

			if (actor.carrier) {
				const base = this.actors[actor.carrier];
				actor.x = base.x + (base.displayWidth - actor.displayWidth) / 2;
				actor.y = base.y - this.stackHeightFor(base);
				actor.facing = base.facing;
				actor.state =
					actor.kind === "navi" && this.musicPlaying ? "listen" : "idle";
				continue;
			}

			if (actor.y < 0 || actor.vy < 0) {
				actor.vy += 680 * dt;
				actor.x = this.clampX(actor.x + actor.vx * dt, actor.displayWidth);
				actor.y += actor.vy * dt;
				actor.state = "air";

				if (actor.y >= 0) {
					const impactSpeed = Math.hypot(actor.vx, actor.vy);
					actor.y = 0;
					if (Math.abs(actor.vy) > 95) {
						actor.vy = -actor.vy * 0.34;
						actor.scaleX = 1.22;
						actor.scaleY = 0.8;
						if (impactSpeed > 230) {
							this.showEmote("dizzy", 2.0);
							this.say("呜哇——天旋地转 @_@", actor.kind);
						}
					} else {
						actor.vy = 0;
						actor.vx = 0;
						actor.state =
							actor.kind === "navi" && this.musicPlaying ? "listen" : "idle";
						actor.stateTimer = 1.8;
						actor.scaleX = 1.15;
						actor.scaleY = 0.87;
					}
				}
				continue;
			}

			if (isReduced) {
				actor.vx = 0;
				actor.state =
					actor.kind === "navi" && this.musicPlaying ? "listen" : "idle";
				continue;
			}

			// Music playback overrides roaming/sleep on Navi into blissful listen groove
			if (
				this.musicPlaying &&
				actor.kind === "navi" &&
				actor.state !== "hack"
			) {
				actor.state = "listen";
				actor.vx = 0;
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
			if (this.musicPlaying) {
				actor.state = "listen";
				actor.vx = 0;
				actor.stateTimer = 4;
				return;
			}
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
		this.drawEmote(this.actors.navi);
	}

	private drawNavi(actor: PetActor) {
		const { ctx, frameSize, state, animPhase, facing, sheet } = actor;
		if (!sheet) return;
		ctx.clearRect(0, 0, frameSize, frameSize);
		ctx.imageSmoothingEnabled = false;

		let frameIndex = 0;
		if (state === "listen") {
			frameIndex = Math.floor(animPhase) % 2 === 0 ? 6 : 7;
		} else if (state === "hack") {
			frameIndex = Math.floor(animPhase) % 2 === 0 ? 4 : 5;
		} else if (state === "sleep") {
			frameIndex = 8;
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
	}

	private drawPod(actor: PetActor) {
		const { ctx, frameSize, animPhase, state, sheet } = actor;
		if (!sheet) return;
		ctx.clearRect(0, 0, frameSize, frameSize);
		ctx.imageSmoothingEnabled = false;

		const bob = state !== "air" && Math.sin(animPhase * 2) > 0 ? 1 : 0;
		const frameIndex = (this.musicPlaying ? 2 : 0) + bob;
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

	private resolveActiveEmote(navi: PetActor): EmoteKind {
		if (this.emoteTimer > 0 && this.emoteKind !== "none") {
			return this.emoteKind;
		}
		if (navi.state === "sleep") return "sleep";
		if (this.musicPlaying) return "music";
		return "none";
	}

	private drawEmote(navi: PetActor) {
		if (!this.emoteCanvas || !this.emoteCtx || !this.emoteSheet) return;
		const active = this.resolveActiveEmote(navi);
		if (active === "none") {
			if (this.lastEmoteFrame !== -1) {
				this.emoteCtx.clearRect(0, 0, 16, 16);
				this.lastEmoteFrame = -1;
			}
			this.emoteCanvas.style.transform = "";
			return;
		}

		let frameIndex = EMOTE_FRAMES[active];
		if (active === "music" && Math.floor(this.emotePhase) % 2 === 1) {
			frameIndex = 1;
		}

		if (frameIndex !== this.lastEmoteFrame) {
			this.emoteCtx.clearRect(0, 0, 16, 16);
			this.emoteCtx.imageSmoothingEnabled = false;
			this.emoteCtx.drawImage(
				this.emoteSheet,
				frameIndex * 16,
				0,
				16,
				16,
				0,
				0,
				16,
				16,
			);
			this.lastEmoteFrame = frameIndex;
		}

		if (this.reduced.matches) {
			this.emoteCanvas.style.transform = "";
			return;
		}

		let dx = 0;
		let dy = Math.round(Math.sin(this.emotePhase * 1.6) * 2);
		let rot = 0;
		if (active === "shock" || active === "vein") {
			dx = Math.round(Math.sin(this.emotePhase * 9) * 1.5);
			dy = -1;
		} else if (active === "dizzy") {
			rot = Math.round(Math.sin(this.emotePhase * 3.5) * 10);
			dy = -2;
		}
		this.emoteCanvas.style.transform = `translate(${dx}px, ${dy}px) rotate(${rot}deg)`;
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
		const bottomOffset = Math.max(96, actor.displayHeight - actor.y + 18);
		this.hud.style.left = `${Math.round(safeX)}px`;
		this.hud.style.bottom = `${Math.round(bottomOffset)}px`;
	}
}

if (!customElements.get("blog-oracle-pet")) {
	customElements.define("blog-oracle-pet", BlogOraclePet);
}
