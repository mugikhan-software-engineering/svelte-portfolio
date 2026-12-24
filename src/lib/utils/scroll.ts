import type { MouseEvent } from 'react';

export function scrollToTarget(event: MouseEvent<HTMLAnchorElement>) {
	event.preventDefault();
	document.querySelector(event.currentTarget.hash)?.scrollIntoView({
		behavior: 'smooth',
		block: 'center'
	});
}
