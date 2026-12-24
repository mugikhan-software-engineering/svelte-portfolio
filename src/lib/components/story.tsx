import { useEffect, useRef } from 'react';
import { phone } from '#lib/brick_models.ts';
import { BrickModel } from '#lib/components/brick_model.tsx';

const steps = [
	{
		title: 'The plan',
		body: 'You tell me what you need. I turn it into a clear plan, and you know what gets built before I start.',
		detail: 'It is much easier to move a box on a plan than in a finished app.'
	},
	{
		title: 'The screens',
		body: 'What your customers see and tap. It should make sense the first time they open it.',
		detail: 'Clear words, big buttons, and one obvious next step on every screen.'
	},
	{
		title: 'The data',
		body: 'Everything stays up to date, on every phone and every screen.',
		detail:
			'Orders, stock and customer details live in one place, so you always see the same numbers.'
	},
	{
		title: 'The payments',
		body: 'Customers can order and pay, and you can see what came in.',
		detail: 'The fewer taps it takes to pay, the better.'
	},
	{
		title: 'The launch',
		body: 'Your app goes live with your name on it.',
		detail: 'After that, I can look after it and add new parts as you grow.'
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
	appName: string;
	typedName: string;
	onNameChange: (name: string) => void;
}

export function Story({ appName, typedName, onNameChange }: Props) {
	const section = useRef<HTMLElement>(null);
	useBuildOnScroll(section);

	return (
		<section id="how-it-works" ref={section} className="story">
			<header className="story-intro">
				<h2>How your app comes together</h2>
				<p>Five parts, one person. Websites and online shops go together the same way.</p>
			</header>

			<div className="story-stage">
				<BrickModel model={phone} name={appName} className="story-phone" />
				<a href="#services" className="story-skip">
					Skip this part
				</a>
			</div>

			<ol className="story-steps">
				{steps.map(({ title, body, detail }, i) => (
					<li key={title} className="story-step" data-builds={i + 1}>
						<h3>
							<span className="story-number">{i + 1}</span> {title}
						</h3>
						<p>{body}</p>
						{i === steps.length - 1 && (
							<label className="field">
								What will you call it?
								<input
									type="text"
									maxLength={24}
									autoComplete="off"
									placeholder="Your app"
									value={typedName}
									onChange={(event) => onNameChange(event.target.value)}
								/>
							</label>
						)}
						<p className="story-detail">{detail}</p>
					</li>
				))}
			</ol>
		</section>
	);
}
