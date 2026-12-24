import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import logo from '#lib/assets/white-logo-background.webp';
import { scrollToTarget } from '#lib/utils/scroll.ts';
import { MenuIcon, XIcon } from 'lucide-react';

const navLinks = [
	{ href: '#about', label: 'About' },
	{ href: '#services', label: 'Services' },
	{ href: '#experience', label: 'Experience' },
	{ href: '#contact', label: 'Contact' }
];

export function Header() {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const closeMobileMenu = () => setMobileMenuOpen(false);

	return (
		<header className="header-container sticky top-0 z-50">
			<nav className="header-nav">
				<Link to="/" className="logo-link">
					<img
						alt="Mugi Khan - Fullstack Developer"
						className="logo-img"
						src={logo}
						loading="eager"
					/>
				</Link>

				<div className="desktop-nav">
					{navLinks.map((link) => (
						<a
							key={link.href}
							href={link.href}
							onClick={scrollToTarget}
							className="nav-link hover:cursor-pointer"
						>
							{link.label}
						</a>
					))}
				</div>

				<button
					className="mobile-menu-btn"
					onClick={() => setMobileMenuOpen((open) => !open)}
					aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
					aria-expanded={mobileMenuOpen}
				>
					{mobileMenuOpen ? <XIcon size={28} /> : <MenuIcon size={28} />}
				</button>
			</nav>

			{mobileMenuOpen && (
				<button
					className="mobile-overlay"
					onClick={closeMobileMenu}
					aria-label="Close menu"
				></button>
			)}

			<div className={mobileMenuOpen ? 'mobile-nav mobile-nav-open' : 'mobile-nav'}>
				<div className="mobile-nav-content">
					{navLinks.map((link, i) => (
						<a
							key={link.href}
							href={link.href}
							className="mobile-nav-link"
							onClick={(event) => {
								scrollToTarget(event);
								closeMobileMenu();
							}}
							style={{ animationDelay: `${i * 50}ms` }}
						>
							<span className="mobile-nav-number">0{i + 1}</span>{' '}
							<span className="mobile-nav-label">{link.label}</span>
						</a>
					))}
				</div>
			</div>
		</header>
	);
}
