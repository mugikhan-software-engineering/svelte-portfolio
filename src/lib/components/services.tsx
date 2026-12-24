import { phone, shoppingBag, website } from '#lib/bricks.ts';
import { BrickModel } from '#lib/components/brick_model.tsx';

export function Services() {
	return (
		<section id="services" className="services">
			<h2>What I build</h2>
			<div className="services-models">
				<article className="service-apps">
					<BrickModel bricks={phone} />
					<h3>Mobile apps</h3>
					<p>One app that works on iPhone and Android, in your customers&apos; pockets.</p>
				</article>
				<article className="service-websites">
					<BrickModel bricks={website} />
					<h3>Websites</h3>
					<p>A modern site that looks right on every screen, from a phone to a desktop.</p>
				</article>
				<article className="service-shops">
					<BrickModel bricks={shoppingBag} />
					<h3>Online shops</h3>
					<p>A place for customers to browse and buy from you online.</p>
				</article>
			</div>
			<p className="services-more">
				<strong>Also in the box:</strong> backend systems, APIs, cloud hosting, AI features, and
				looking after it all once it&apos;s live.
			</p>
		</section>
	);
}
