import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

async function pageIsStill() {
	await document.fonts.ready;
	let last = -1;
	while (document.readyState !== 'complete' || last !== window.scrollY) {
		last = window.scrollY;
		await new Promise((resolve) => setTimeout(resolve, 150));
	}
}

/** Drops each part of the shop into place as its step scrolls into view. */
export function buildOnScroll(section: HTMLElement) {
	let isStopped = false;
	const media = gsap.matchMedia(section);
	const conditions = {
		isMoving: '(prefers-reduced-motion: no-preference)',
		isWide: '(min-width: 900px), (min-width: 640px) and (orientation: landscape)'
	};

	// ScrollTrigger cancels a smooth scroll when it measures the page.
	void pageIsStill().then(() => {
		if (isStopped) return;
		media.add(conditions, ({ conditions: matches }) => {
			if (!matches?.isMoving) return;
			// On a narrow screen the text sits below the shop, so each part must land earlier.
			const [start, end] = matches.isWide ? ['top 85%', 'top 30%'] : ['top 105%', 'top 62%'];
			for (const step of section.querySelectorAll<HTMLElement>('.story-step')) {
				gsap.from(`.story-shop [data-step="${step.dataset.builds}"]`, {
					y: -260,
					opacity: 0,
					ease: 'power3.out',
					stagger: 0.12,
					scrollTrigger: { trigger: step, start, end, scrub: 0.4 }
				});
			}
		});
	});

	return () => {
		isStopped = true;
		media.revert();
	};
}
