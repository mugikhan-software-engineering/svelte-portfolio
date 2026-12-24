import { MapPinIcon, GraduationCapIcon, MailIcon, HeartIcon } from 'lucide-react';
import { useDelayedMount } from '#lib/utils/use_delayed_mount.ts';

const currentLocation = 'Cape Town, South Africa';
const education = {
	degree: 'BEngSc - Digital Arts',
	institution: 'University of the Witwatersrand'
};
const interests = [
	{ name: 'Development', icon: '💻' },
	{ name: 'Travel', icon: '✈️' },
	{ name: 'Soccer', icon: '⚽' },
	{ name: 'Cricket', icon: '🏏' },
	{ name: 'Fitness', icon: '💪' }
];

const intro = {
	paragraph1:
		"With over 5 years of experience as a fullstack developer, I've had the privilege of working across diverse environments—from agile startups to established corporate clients. My journey has taken me through teams ranging from tight-knit groups of 3 to larger organizations with 30+ members, each experience enriching my understanding of collaborative development.",
	paragraph2:
		"I'm passionate about staying at the forefront of technology, continuously exploring modern frameworks like Flutter, and Svelte.",
	paragraph3:
		"Whether you're looking to build a mobile app, launch an e-commerce platform, or scale your backend infrastructure, I bring a holistic approach that considers both technical excellence and business objectives. Let's collaborate to bring your vision to life."
};

export function AboutMe() {
	const mounted = useDelayedMount(150);

	return (
		<div className="about-section">
			<div className={mounted ? 'about-container animate-in' : 'about-container'}>
				{/* Main Introduction */}
				<div className="intro-card">
					<div className="intro-header">
						<div className="intro-accent"></div>
						<h2 className="intro-title">About Me</h2>
					</div>
					<div className="intro-content">
						<p className="intro-paragraph">{intro.paragraph1}</p>
						<p className="intro-paragraph">{intro.paragraph2}</p>
						<p className="intro-paragraph">{intro.paragraph3}</p>
					</div>
				</div>

				{/* Info Cards Grid */}
				<div className="info-grid">
					{/* Location Card */}
					<div className="info-card" style={{ '--delay': '0.1s' }}>
						<div className="card-icon-wrapper" style={{ '--card-color': '#5ba9fd' }}>
							<MapPinIcon size={24} />
						</div>
						<div className="card-content">
							<h3 className="card-title">Location</h3>
							<p className="card-text">{currentLocation}</p>
						</div>
					</div>

					{/* Education Card */}
					<div className="info-card" style={{ '--delay': '0.2s' }}>
						<div className="card-icon-wrapper" style={{ '--card-color': '#3781d9' }}>
							<GraduationCapIcon size={24} />
						</div>
						<div className="card-content">
							<h3 className="card-title">Education</h3>
							<p className="card-text">{education.degree}</p>
							<p className="card-subtext">{education.institution}</p>
						</div>
					</div>

					{/* Contact Card */}
					<div className="info-card" style={{ '--delay': '0.3s' }}>
						<div className="card-icon-wrapper" style={{ '--card-color': '#FF9900' }}>
							<MailIcon size={24} />
						</div>
						<div className="card-content">
							<h3 className="card-title">Get In Touch</h3>
							<a href="mailto:mugikhan@gmail.com" className="card-link">
								mugikhan@gmail.com
							</a>
							<p className="card-subtext">Available for new projects</p>
						</div>
					</div>

					{/* Interests Card */}
					<div className="info-card" style={{ '--delay': '0.4s' }}>
						<div className="card-icon-wrapper" style={{ '--card-color': '#FA7343' }}>
							<HeartIcon size={24} />
						</div>
						<div className="card-content">
							<h3 className="card-title">Interests</h3>
							<div className="interests-grid">
								{interests.map((interest) => (
									<div key={interest.name} className="interest-item">
										<span className="interest-icon">{interest.icon}</span>
										<span className="interest-name">{interest.name}</span>
									</div>
								))}
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
