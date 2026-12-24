import type { Attachment } from 'svelte/attachments';

export const scrollIntoView: Attachment<HTMLAnchorElement> = (node) => {
	function handleClick(e: MouseEvent) {
		e.preventDefault();
		const href = node.getAttribute('href');
		if (!href) return;

		const target = document.querySelector(href);
		if (!target) return;

		target.scrollIntoView({
			behavior: 'smooth',
			block: 'center'
		});
	}

	node.addEventListener('click', handleClick);

	return () => node.removeEventListener('click', handleClick);
};
