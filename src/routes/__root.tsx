import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { Toaster } from 'react-hot-toast';
import { Header } from '#lib/components/header.tsx';
import { InfoDialog } from '#lib/components/info_dialog.tsx';
import { NotFound } from '#lib/components/not_found.tsx';
import appCss from '../app.css?url';

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: 'utf-8' },
			{ name: 'viewport', content: 'width=device-width, initial-scale=1' },
			{ title: 'Mugi Khan: Software Engineer' },
			{
				name: 'description',
				content:
					'A portfolio website made with TanStack Start for Mugi Khan. It showcases my current and previous project experience as well as the services I currently offer.'
			}
		],
		links: [
			{ rel: 'stylesheet', href: appCss },
			{ rel: 'apple-touch-icon', sizes: '180x180', href: '/favicons/apple-touch-icon.png' },
			{ rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicons/favicon-32x32.png' },
			{ rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicons/favicon-16x16.png' },
			{ rel: 'shortcut icon', href: '/favicons/favicon.ico' },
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
		<html lang="en" className="dark scroll-smooth" data-theme="terminus">
			<head>
				<HeadContent />
			</head>
			<body>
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
			<Toaster />
			<div className="min-h-screen grid grid-rows-[auto_1fr_auto]">
				<Header />
				<main>
					<Outlet />
				</main>
				<footer>
					<div className="mb-1 flex w-full flex-col items-center justify-center md:flex-row">
						<div className="flex flex-col items-center justify-center md:flex-row">
							{/* Not a <p>: the dialog contains a <div>, which breaks hydration inside one. */}
							<div className="text-md">
								Copyright © {year}. All Rights Reserved. Website by <InfoDialog />
							</div>
						</div>
					</div>
				</footer>
			</div>
		</>
	);
}
