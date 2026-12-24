import { useEffect, useRef, useState } from 'react';

export function useInView<T extends Element>() {
	const ref = useRef<T>(null);
	const [isInView, setIsInView] = useState(false);
	useEffect(() => {
		if (!ref.current) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) return;
			setIsInView(true);
			observer.disconnect();
		});
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, []);
	return { ref, isInView };
}
