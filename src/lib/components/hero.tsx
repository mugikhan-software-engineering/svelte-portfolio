import { unfinishedPhone } from '#lib/brick_models.ts';
import { BrickModel } from '#lib/components/brick_model.tsx';

export function Hero({ appName }: { appName: string }) {
	return (
		<section className="hero">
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
		</section>
	);
}
