import { Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import logo from '#lib/assets/white-logo-background.webp';
import { MenuIcon, XIcon } from 'lucide-react';

const navLinks = [
	{ href: '/#story', label: 'My story' },
	{ href: '/#services', label: 'What I build' },
	{ href: '/#experience', label: 'Experience' },
	{ href: '/#contact', label: 'Get in touch' }
];

export function Header() {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const closeMobileMenu = () => setMobileMenuOpen(false);

	useEffect(() => {
		if (!mobileMenuOpen) return;
		const closeOnEscape = (event: KeyboardEvent) =>
			event.key === 'Escape' && setMobileMenuOpen(false);
		window.addEventListener('keydown', closeOnEscape);
		return () => window.removeEventListener('keydown', closeOnEscape);
	}, [mobileMenuOpen]);

	return (
		<header className="site-header">
			<Link to="/" className="logo-link">
				<img alt="Mugi Khan, Software Engineer" src={logo} width={3129} height={963} />
			</Link>

			<nav className="desktop-nav" aria-label="Main">
				{navLinks.map((link) => (
					<a key={link.href} href={link.href}>
						{link.label}
					</a>
				))}
			</nav>

			<button
				type="button"
				className="mobile-menu-btn"
				onClick={() => setMobileMenuOpen((open) => !open)}
				aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
				aria-expanded={mobileMenuOpen}
			>
				{mobileMenuOpen ? <XIcon size={30} /> : <MenuIcon size={30} />}
			</button>

			{mobileMenuOpen && (
				<nav className="mobile-nav" aria-label="Main">
					{navLinks.map((link) => (
						<a key={link.href} href={link.href} onClick={closeMobileMenu}>
							{link.label}
						</a>
					))}
				</nav>
			)}
		</header>
	);
}
