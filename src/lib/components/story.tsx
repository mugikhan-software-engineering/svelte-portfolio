import { useEffect, useRef } from 'react';
import { shop } from '#lib/bricks.ts';
import { BrickModel } from '#lib/components/brick_model.tsx';

const steps = [
	{
		year: '2018',
		part: 'The base',
		story:
			'At Dynex.IT I built the company website and mobile apps, and connected them to the systems behind them.',
		forYou: 'Your website and your app can come from the same person.'
	},
	{
		year: '2021',
		part: 'The walls',
		story:
			"At Entelect I built banking apps for Standard Bank's business customers, on iPhone and Android.",
		forYou: 'An app from someone who has built for a bank.'
	},
	{
		year: '2023',
		part: 'The door and the counter',
		story:
			'For Old Mutual I worked on the SMEgo platform. I reworked older code to make it faster and easier to change.',
		forYou: 'Already have a website or an app? I can pick it up and improve it.'
	},
	{
		year: '2024',
		part: 'The roof',
		story:
			'At JourneyApps I built tools that keep data in sync across phones and the web. Other developers build their apps with them.',
		forYou: 'I know how to keep every phone and screen up to date.'
	},
	{
		year: '2025',
		part: 'The shopfront',
		story:
			'At Bash, where I work today, I build the apps that run the till, the kiosk and the shop floor. I led the work on in-store payments.',
		forYou: 'I know how a shop sells and takes payment, because I build that every day.'
	}
];

function useBuildOnScroll(section: React.RefObject<HTMLElement | null>) {
	useEffect(() => {
		let isMounted = true;
		let stop: (() => void) | undefined;
		// Load GSAP after the first render, so it does not delay the page.
		void import('#lib/build_on_scroll.ts').then(({ buildOnScroll }) => {
			if (isMounted && section.current) stop = buildOnScroll(section.current);
		});
		return () => {
			isMounted = false;
			stop?.();
		};
	}, [section]);
}

interface Props {
	sign: string;
	businessName: string;
	onBusinessNameChange: (name: string) => void;
}

export function Story({ sign, businessName, onBusinessNameChange }: Props) {
	const section = useRef<HTMLElement>(null);
	useBuildOnScroll(section);

	return (
		<section id="story" ref={section} className="story">
			<h2 className="story-title">Eight years of work, in six steps</h2>

			<div className="story-stage">
				<BrickModel bricks={shop} sign={sign} isAnimated className="story-shop" />
				<a href="#services" className="story-skip">
					Skip the story
				</a>
			</div>

			<ol className="story-steps">
				{steps.map(({ year, part, story, forYou }, i) => (
					<li key={year} className="story-step" data-builds={i + 1}>
						<h3>
							<span className="story-year">{year}</span> {part}
						</h3>
						<p>{story}</p>
						<p className="story-for-you">
							<strong>For you:</strong> {forYou}
						</p>
					</li>
				))}
				<li className="story-step" data-builds={steps.length + 1}>
					<h3>
						<span className="story-year">Now</span> Your name on the sign
					</h3>
					<label className="field">
						What is your business called?
						<input
							type="text"
							maxLength={24}
							autoComplete="organization"
							placeholder="Your shop"
							value={businessName}
							onChange={(event) => onBusinessNameChange(event.target.value)}
						/>
					</label>
					<a href="#contact" className="button">
						Tell me about it
					</a>
				</li>
			</ol>
		</section>
	);
}
