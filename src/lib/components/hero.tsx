import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { unfinishedPhone } from '#lib/brick_models.ts';
import { BrickModel } from '#lib/components/brick_model.tsx';

type Animation = ReturnType<(typeof import('#lib/animate_hero.ts'))['animateHero']>;

export function Hero({ appName }: { appName: string }) {
	const section = useRef<HTMLElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const animation = useRef<Animation>(undefined);
	const [canMove, setCanMove] = useState(false);
	const [isPaused, setIsPaused] = useState(false);

	useEffect(() => {
		let isMounted = true;
		// Load GSAP after the first render, so it does not delay the page.
		void import('#lib/animate_hero.ts').then(({ animateHero }) => {
			if (!isMounted || !section.current || !canvas.current) return;
			animation.current = animateHero({
				section: section.current,
				canvas: canvas.current,
				onMotionChange: setCanMove
			});
		});
		return () => {
			isMounted = false;
			animation.current?.stop();
		};
	}, []);

	const togglePause = () => {
		animation.current?.setPaused(!isPaused);
		setIsPaused(!isPaused);
	};

	return (
		<section ref={section} className="hero">
			<canvas ref={canvas} className="hero-floor" aria-hidden="true" />
			<h1 className="hero-title">
				You bring the idea. <span>I build the tech.</span>
			</h1>
			<div className="hero-offer">
				<p>
					I&apos;m Mugi Khan, a software engineer in Cape Town. I build apps, websites and online
					shops, from the first screen to the servers behind it.
				</p>
				<a href="#contact" className="button">
					Tell me your idea
				</a>
			</div>
			<BrickModel model={unfinishedPhone} name={appName} className="hero-phone" />
			{canMove && (
				<button
					type="button"
					className="hero-pause"
					aria-label={isPaused ? 'Play animation' : 'Pause animation'}
					onClick={togglePause}
				>
					{isPaused ? <Play size={20} /> : <Pause size={20} />}
				</button>
			)}
		</section>
	);
}
