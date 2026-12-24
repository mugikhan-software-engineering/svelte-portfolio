import { scrollToTarget } from '#lib/utils/scroll.ts';
import { useDelayedMount } from '#lib/utils/use_delayed_mount.ts';

const services = [
	{ name: 'Mobile', color: '#5ba9fd', icon: '📱' },
	{ name: 'Frontend', color: '#FF3E00', icon: '🎨' },
	{ name: 'Backend', color: '#3178C6', icon: '⚙️' },
	{ name: 'Ecommerce', color: '#FF9900', icon: '🛒' },
	{ name: 'API', color: '#FA7343', icon: '🔌' },
	{ name: 'Cloud', color: '#339933', icon: '☁️' },
	{ name: 'AI', color: '#FF3E00', icon: '🤖' }
];

export function Hero() {
	const mounted = useDelayedMount(100);

	return (
		<section className="hero-section">
			{/* Animated background layers */}
			<div className="hero-bg-layer"></div>
			<div className="hero-gradient-overlay"></div>

			{/* Floating geometric elements */}
			<div className="floating-elements" aria-hidden="true">
				<div className="float-element float-1"></div>
				<div className="float-element float-2"></div>
				<div className="float-element float-3"></div>
			</div>

			{/* Main hero content - single column, centered */}
			<div className="hero-content">
				{/* Orbiting service icons at top */}
				<div className={mounted ? 'hero-visual animate-in' : 'hero-visual'}>
					<div className="visual-container">
						<div className="orbit-container">
							{services.map((service, i) => (
								<div
									key={service.name}
									className="orbit-item"
									style={{ '--delay': `${i * -4}s`, '--color': service.color }}
									title={service.name}
								>
									<span className="orbit-icon">{service.icon}</span>
									<span className="orbit-label">{service.name}</span>
								</div>
							))}
						</div>
						{/* Center glow */}
						<div className="center-glow"></div>
					</div>
				</div>

				{/* Text content below */}
				<div className={mounted ? 'hero-text-container animate-in' : 'hero-text-container'}>
					{/* Eyebrow text */}
					<div className="eyebrow">
						<span className="eyebrow-line"></span>
						<span className="eyebrow-text">Fullstack Developer</span>
						<span className="eyebrow-line"></span>
					</div>

					{/* Main heading */}
					<h1 className="hero-heading">
						<span className="greeting">Hi, I&apos;m</span>{' '}
						<span className="name-wrapper">
							<span className="name">Mugi</span>
							<span className="name-accent"></span>
						</span>
					</h1>

					{/* Tagline */}
					<p className="hero-tagline">
						I craft <span className="highlight">mobile</span>,{' '}
						<span className="highlight">web</span>, and <span className="highlight">backend</span>{' '}
						experiences that solve real problems.
					</p>

					{/* CTA Buttons */}
					<div className="hero-cta">
						<a href="#contact" onClick={scrollToTarget} className="cta-primary">
							<span>Let&apos;s Work Together</span>
							<svg
								className="cta-arrow"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
							>
								<path d="M5 12h14M12 5l7 7-7 7" />
							</svg>
						</a>
						<a href="#services" onClick={scrollToTarget} className="cta-secondary">
							View Services
						</a>
					</div>
				</div>
			</div>

			{/* Scroll indicator */}
			<div className={mounted ? 'scroll-indicator animate-in' : 'scroll-indicator'}>
				<a href="#about" onClick={scrollToTarget} aria-label="Scroll to about section">
					<div className="scroll-mouse">
						<div className="scroll-wheel"></div>
					</div>
					<span className="scroll-text">Scroll</span>
				</a>
			</div>
		</section>
	);
}
