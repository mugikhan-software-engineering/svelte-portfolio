import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { Header } from '#lib/components/header.tsx';
import { InfoDialog } from '#lib/components/info_dialog.tsx';
import { NotFound } from '#lib/components/not_found.tsx';
import appCss from '../app.css?url';

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: 'utf-8' },
			{ name: 'viewport', content: 'width=device-width, initial-scale=1' },
			{ name: 'theme-color', content: '#62c6ff' },
			{ title: 'Mugi Khan: Software Engineer' },
			{
				name: 'description',
				content:
					'Mugi Khan is a software engineer in Cape Town who builds apps, websites and online shops for small businesses, from first idea to launch.'
			}
		],
		links: [
			{ rel: 'stylesheet', href: appCss },
			{ rel: 'apple-touch-icon', sizes: '180x180', href: '/favicons/apple-touch-icon.png' },
			{ rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicons/favicon-32x32.png' },
			{ rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicons/favicon-16x16.png' },
			{ rel: 'shortcut icon', href: '/favicon.ico' },
			{ rel: 'manifest', href: '/favicons/site.webmanifest' },
			{ rel: 'canonical', href: 'https://mugikhan.com/' }
		]
	}),
	// The browser reuses the server's year, so a visitor in another time zone sees no mismatch.
	loader: () => ({ year: new Date().getFullYear() }),
	shellComponent: Document,
	component: Layout,
	notFoundComponent: NotFound
});

function Document({ children }: { children: ReactNode }) {
	return (
		<html lang="en">
			<head>
				<HeadContent />
			</head>
			{/* Browser extensions such as Grammarly add attributes to the body before React loads. */}
			<body suppressHydrationWarning>
				{children}
				<Scripts />
			</body>
		</html>
	);
}

function Layout() {
	const { year } = Route.useLoaderData();
	return (
		<>
			<Header />
			<main>
				<Outlet />
			</main>
			<footer className="site-footer">
				{/* Not a <p>: the dialog contains a <div>, which breaks hydration inside one. */}
				<div>
					Copyright © {year}. All Rights Reserved. Website by <InfoDialog />
				</div>
			</footer>
		</>
	);
}
