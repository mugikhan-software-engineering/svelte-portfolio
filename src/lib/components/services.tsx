import {
	SmartphoneIcon,
	GlobeIcon,
	ServerIcon,
	ShoppingCartIcon,
	ZapIcon,
	CloudIcon,
	SparklesIcon,
	WrenchIcon
} from 'lucide-react';
import { useDelayedMount } from '#lib/utils/use_delayed_mount.ts';
import { useInView } from '#lib/utils/use_in_view.ts';

const primaryServices = [
	{
		name: 'Mobile Development',
		description: 'Native and cross-platform mobile applications for iOS and Android',
		icon: SmartphoneIcon,
		color: '#5ba9fd',
		features: ['Flutter', 'iOS', 'Android', 'React Native']
	},
	{
		name: 'Web Development',
		description: 'Modern, responsive web applications with cutting-edge frameworks',
		icon: GlobeIcon,
		color: '#FF3E00',
		features: ['Svelte', 'HTML', 'CSS', 'JavaScript', 'TypeScript']
	}
];

const secondaryServices = [
	{ name: 'Backend', icon: ServerIcon, color: '#3178C6' },
	{ name: 'Ecommerce', icon: ShoppingCartIcon, color: '#FF9900' },
	{ name: 'API Development', icon: ZapIcon, color: '#FA7343' },
	{ name: 'Cloud Services', icon: CloudIcon, color: '#339933' },
	{ name: 'AI Integration', icon: SparklesIcon, color: '#FF3E00' },
	{ name: 'Maintenance', icon: WrenchIcon, color: '#9d0aff' }
];

export function Services() {
	const mounted = useDelayedMount(100);
	const { ref, isInView } = useInView<HTMLDivElement>();

	return (
		<div className="services-section">
			<div className={mounted ? 'services-container animate-in' : 'services-container'} ref={ref}>
				{/* Primary Services - Mobile & Web */}
				<div className="primary-services">
					{primaryServices.map((service, i) => (
						<div
							key={service.name}
							className={isInView ? 'primary-card card-visible' : 'primary-card'}
							style={{ '--delay': `${i * 0.15}s`, '--card-color': service.color }}
						>
							<div className="card-glow" style={{ '--glow-color': service.color }}></div>
							<div className="card-header">
								<div className="icon-wrapper" style={{ '--icon-color': service.color }}>
									<service.icon size={32} />
								</div>
								<h3 className="card-title">{service.name}</h3>
							</div>
							<p className="card-description">{service.description}</p>
							<div className="card-features">
								{service.features.map((feature) => (
									<span key={feature} className="feature-tag">
										{feature}
									</span>
								))}
							</div>
							<div className="card-accent" style={{ '--accent-color': service.color }}></div>
						</div>
					))}
				</div>

				{/* Secondary Services Grid */}
				<div className="secondary-services">
					<div className="secondary-header">
						<span className="header-line"></span>
						<h4 className="header-title">Additional Services</h4>
						<span className="header-line"></span>
					</div>
					<div className="secondary-grid">
						{secondaryServices.map((service, i) => (
							<div
								key={service.name}
								className={isInView ? 'secondary-card card-visible' : 'secondary-card'}
								style={{ '--delay': `${0.3 + i * 0.05}s`, '--card-color': service.color }}
							>
								<div className="secondary-icon-wrapper" style={{ '--icon-color': service.color }}>
									<service.icon size={20} />
								</div>
								<span className="secondary-label">{service.name}</span>
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
