import { laptop, onlineShop, standingPhone } from '#lib/brick_models.ts';
import { BrickModel } from '#lib/components/brick_model.tsx';
import type { Contact } from '#lib/contact.ts';

const boxes = [
	{
		title: 'Website',
		detail: 'Looks right on every screen',
		action: 'Build my website',
		service: 'Responsive website',
		model: laptop,
		className: 'box-website'
	},
	{
		title: 'Mobile app',
		detail: 'iPhone and Android',
		action: 'Build my app',
		service: 'Crossplatform mobile application',
		model: standingPhone,
		className: 'box-app'
	},
	{
		title: 'Online shop',
		detail: 'Sell and take payments',
		action: 'Build my shop',
		service: 'Ecommerce website',
		model: onlineShop,
		className: 'box-shop'
	}
] as const;

interface Props {
	appName: string;
	onChoose: (service: Contact['service']) => void;
}

export function Services({ appName, onChoose }: Props) {
	return (
		<section id="services" className="services">
			<h2>What should I build for you?</h2>
			<div className="shelf">
				{boxes.map(({ title, detail, action, service, model, className }) => (
					<article key={title} className={`box ${className}`}>
						<h3>{title}</h3>
						<p>{detail}</p>
						<BrickModel model={model} name={appName} isBelowFold />
						<a href="#contact" className="button" onClick={() => onChoose(service)}>
							{action}
						</a>
					</article>
				))}
			</div>
			<p className="services-more">
				<strong>I also do</strong> backend systems, APIs, cloud hosting, AI features, and looking
				after it all once it&apos;s live.
			</p>
		</section>
	);
}
