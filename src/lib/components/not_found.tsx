import { Link } from '@tanstack/react-router';
import { shop } from '#lib/bricks.ts';
import { BrickModel } from '#lib/components/brick_model.tsx';

const unfinishedShop = shop.filter(({ step = 0 }) => step <= 2);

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
			<BrickModel bricks={unfinishedShop} />
		</section>
	);
}
