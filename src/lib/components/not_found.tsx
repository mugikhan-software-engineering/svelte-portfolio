import { Link } from '@tanstack/react-router';
import { phone } from '#lib/brick_models.ts';
import { BrickModel } from '#lib/components/brick_model.tsx';

export function NotFound() {
	return (
		<section className="not-found">
			<div>
				<h1>Page Not Found</h1>
				<p>This piece isn&apos;t in the box. The link may be old, or the address has a typo.</p>
				<Link to="/" className="button">
					Back to home
				</Link>
			</div>
			<BrickModel model={phone} lastStep={2} />
		</section>
	);
}
