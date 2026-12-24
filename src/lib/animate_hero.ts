import { gsap } from 'gsap';
import { createBrickFloor } from '#lib/brick_floor.ts';
import { barLift, slots } from '#lib/brick_models.ts';

const chartRounds = [
	[2, 1, 2.4, 1.4, 2.7, 1.8],
	[1.2, 2.3, 1.5, 2.8, 1.8, 2.6],
	[1, 2, 1, 2, 2, 3]
];

interface Options {
	section: HTMLElement;
	canvas: HTMLCanvasElement;
	/** Reports whether the picture can move, so the page can offer a pause button. */
	onMotionChange: (canMove: boolean) => void;
}

/** Brings the first section to life: a floor of bricks, and an app that runs on it. */
export function animateHero({ section, canvas, onMotionChange }: Options) {
	const phone = section.querySelector<SVGSVGElement>('.hero-phone')!;
	const part = (name: string) => phone.querySelectorAll(`[data-part="${name}"]`);
	const floor = createBrickFloor({
		section,
		canvas,
		phone,
		texts: [...section.querySelectorAll<HTMLElement>('.hero-title, .hero-offer p, .hero-offer a')]
	});

	let isPaused = false;
	let isInView = true;
	let update: (() => void) | undefined;
	let redraw = () => floor.draw(0);
	const resize = new ResizeObserver(() => {
		floor.measure();
		redraw();
	});
	const view = new IntersectionObserver(([entry]) => {
		isInView = entry.isIntersecting;
		update?.();
	});
	const media = gsap.matchMedia();

	media.add('(prefers-reduced-motion: reduce)', () => {
		redraw = () => floor.draw(0);
		redraw();
	});

	media.add('(prefers-reduced-motion: no-preference)', () => {
		const clock = { time: 0, opened: 0 };
		redraw = () => floor.draw(clock.time, clock.opened);
		const ripple = (slot: { u: number; v: number }, strength: number) => () =>
			floor.ripple(slot.u, slot.v, strength, clock.time);
		const land = (name: keyof typeof slots, strength: number) =>
			gsap
				.timeline()
				.to(part(name), { y: 0, duration: 0.5, ease: 'power3.in' })
				.to(part(`${name}-guide`), { opacity: 0, duration: 0.25 }, 0.2)
				.call(ripple(slots[name], strength), [], 0.46);

		const run = gsap.timeline({ paused: true, repeat: -1 });
		for (const heights of chartRounds) {
			const round = gsap
				.timeline()
				.to(part('bar'), {
					y: (i: number) => barLift(heights[i]),
					duration: 0.9,
					ease: 'back.out(1.6)',
					stagger: 0.07
				})

				.to(part('pay'), { y: 9, duration: 0.13, ease: 'power2.in' }, 2.9)
				.call(ripple(slots.pay, 1.7), [], 3)
				.to(phone.querySelectorAll('[data-label="pay"]'), { opacity: 0, duration: 0.1 }, 3)
				.to(phone.querySelectorAll('[data-label="paid"]'), { opacity: 1, duration: 0.1 }, 3.08)
				.to(part('pay'), { y: 0, duration: 0.6, ease: 'elastic.out(1, 0.45)' }, 3.12)
				.to(phone.querySelectorAll('[data-label="paid"]'), { opacity: 0, duration: 0.2 }, 5.4)
				.to(phone.querySelectorAll('[data-label="pay"]'), { opacity: 1, duration: 0.2 }, 5.55)
				.to({}, { duration: 0.6 }, 5.75);
			run.add(round);
		}

		const intro = gsap
			.timeline({ onComplete: () => void run.play() })
			.to(clock, { opened: 1, duration: 1.7, ease: 'power1.out' })
			.add(land('card', 1.1), 1)
			.add(land('pay', 1.7), 1.7)
			.to({}, { duration: 0.7 });

		const tick = (_time: number, delta: number) => {
			clock.time += Math.min(delta, 50) / 1000;
			floor.draw(clock.time, clock.opened);
		};
		update = () => {
			const isMoving = isInView && !isPaused;
			gsap.ticker.remove(tick);
			if (isMoving) gsap.ticker.add(tick);
			intro.paused(!isMoving);
			run.paused(!isMoving || intro.progress() < 1);
		};

		const listeners = new AbortController();
		const listen = (name: 'pointermove' | 'pointerdown', act: (event: PointerEvent) => void) =>
			section.addEventListener(name, act, { passive: true, signal: listeners.signal });
		listen('pointermove', (event) => {
			if (event.pointerType === 'mouse') floor.follow(floor.toFloor(event.clientX, event.clientY));
		});
		listen('pointerdown', (event) => {
			if (isPaused) return;
			ripple(floor.toFloor(event.clientX, event.clientY), 1.6)();
		});
		section.addEventListener('pointerleave', () => floor.follow(), { signal: listeners.signal });

		onMotionChange(true);
		update();
		return () => {
			listeners.abort();
			gsap.ticker.remove(tick);
			update = undefined;
			onMotionChange(false);
		};
	});

	resize.observe(section);
	view.observe(section);
	void document.fonts.ready.then(() => {
		floor.measure();
		redraw();
	});

	return {
		setPaused(value: boolean) {
			isPaused = value;
			update?.();
		},
		stop() {
			resize.disconnect();
			view.disconnect();
			media.revert();
		}
	};
}
