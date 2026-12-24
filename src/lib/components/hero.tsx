import { colors, shop } from '#lib/bricks.ts';
import { BrickModel } from '#lib/components/brick_model.tsx';

const parts = [
	{ name: 'Your idea', bricks: [{ x: 0, y: 0, z: 0, w: 1, d: 1, color: colors.yellow }] },
	{ name: 'Mugi Khan', bricks: [{ x: 0, y: 0, z: 0, w: 4, d: 2, color: colors.red }] }
];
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
				<h2>Parts you need</h2>
				<ul>
					{parts.map(({ name, bricks }) => (
						<li key={name}>
							<BrickModel bricks={bricks} />
							<p>
								<strong>1×</strong> {name}
							</p>
						</li>
					))}
				</ul>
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
