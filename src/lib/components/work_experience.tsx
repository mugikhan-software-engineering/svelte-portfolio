import { experiences } from '#lib/experience.ts';

export function WorkExperience() {
	return (
		<section id="experience" className="experience">
			<header>
				<h2>Experience</h2>
				<p>
					Over 7 years across mobile, web, backend and cloud, in teams from 3 people to more than
					30. This part is for engineers and hiring managers.
				</p>
				<p>
					<strong>Degree:</strong> BEngSc in Digital Arts, University of the Witwatersrand
				</p>
			</header>
			<ol>
				{experiences.map(({ company, client, position, description, from, to, tech }) => (
					<li key={from.iso} className="job">
						<p className="job-dates">
							<time dateTime={from.iso}>{from.label}</time> to{' '}
							{to ? <time dateTime={to.iso}>{to.label}</time> : 'today'}
						</p>
						<div>
							<h3>
								{company}
								{client && `, for ${client}`}
							</h3>
							<p className="job-position">{position}</p>
							<p>{description}</p>
							<p className="job-tech">{tech.join(', ')}</p>
						</div>
					</li>
				))}
			</ol>
		</section>
	);
}
