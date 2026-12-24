import { shop } from '#lib/bricks.ts';
import { BrickModel } from '#lib/components/brick_model.tsx';

const mugi = [{ x: 0, y: 0, z: 0, w: 2, d: 2, color: '#ffd400' }];
const base = shop.filter(({ step }) => step === 1);
const walls = shop.filter(({ step = 0 }) => step <= 2);

export function Hero({ sign }: { sign: string }) {
	return (
		<section className="hero">
			<h1 className="hero-title">Your business, built piece by piece.</h1>

			<div className="hero-offer">
				<p>
					I&apos;m Mugi Khan, a software engineer in Cape Town. I build apps, websites and online
					shops, and I do every step myself.
				</p>
				<a href="#contact" className="button">
					Start with your idea
				</a>
			</div>

			<div className="parts-box">
				<div className="parts-brick">
					<BrickModel bricks={mugi} />
					<svg viewBox="0 0 34 26" className="parts-mark" aria-hidden="true">
						<path d="M10 5 2 13l8 8M24 5l8 8-8 8M20 2l-6 22" />
					</svg>
				</div>
				<p>
					Parts you need <strong>1×</strong> Mugi Khan
				</p>
			</div>

			<ol className="hero-steps">
				<li>
					<p>
						<strong>1</strong> Your idea
					</p>
					<BrickModel bricks={base} />
				</li>
				<li>
					<p>
						<strong>2</strong> I build it
					</p>
					<BrickModel bricks={walls} />
				</li>
				<li>
					<p>
						<strong>3</strong> You open
					</p>
					<BrickModel bricks={shop} sign={sign} />
				</li>
			</ol>
		</section>
	);
}
