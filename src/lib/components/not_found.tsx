import { useNavigate } from '@tanstack/react-router';

export function NotFound() {
	const navigate = useNavigate();
	return (
		<div className="w-full h-full flex flex-col justify-center items-center gap-y-6">
			<h1 className="h1 text-9xl text-primary-500">404</h1>
			<h4 className="h4 text-primary-500">Page Not Found</h4>
			<h5 className="h5">Sorry, we can&apos;t find the page you&apos;re looking for.</h5>
			<button
				type="button"
				className="btn bg-secondary-100-900 px-4 py-1 text-base"
				onClick={() => navigate({ to: '/' })}
			>
				Back to home
			</button>
		</div>
	);
}
