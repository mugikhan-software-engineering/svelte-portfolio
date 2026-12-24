import { useId, useSyncExternalStore } from 'react';
import { ink, type Model, type Shape, type TextShape } from '#lib/brick_drawing.ts';

const estimateWidth = (text: string) =>
	[...text].reduce((width, letter) => width + (/[A-Z&@%]|[mw]/.test(letter) ? 0.9 : 0.62), 0);

function ModelText({ shape, name }: { shape: TextShape; name: string }) {
	const { transform, size, fill, anchor, fit, label } = shape;
	const text = fit ? name : shape.text;
	return (
		<text
			className={fit ? 'app-name' : undefined}
			data-label={label}
			opacity={label === 'paid' ? 0 : undefined}
			transform={transform}
			textAnchor={anchor}
			dominantBaseline="central"
			fontSize={fit ? Math.min(size, fit / estimateWidth(text)) : size}
			fontWeight="900"
			fill={fill}
			stroke="none"
		>
			{text}
		</text>
	);
}

function renderShape(shape: Shape, key: number, name: string) {
	if (!('d' in shape)) return <ModelText key={key} shape={shape} name={name} />;
	const { label, ...path } = shape;
	return <path key={key} {...path} data-label={label} opacity={label === 'paid' ? 0 : undefined} />;
}

const subscribeToNothing = () => () => {};
const useIsHydrated = () =>
	useSyncExternalStore(
		subscribeToNothing,
		() => true,
		() => false
	);

interface Props {
	model: Model;
	/** The app name on a phone screen. */
	name?: string;
	lastStep?: number;
	/** Leaves the drawing out of the server's HTML, which the CDN does not compress. */
	isBelowFold?: boolean;
	className?: string;
}

export function BrickModel({
	model,
	name = '',
	lastStep = Infinity,
	isBelowFold = false,
	className
}: Props) {
	const id = useId();
	const isHydrated = useIsHydrated();
	const parts = isBelowFold && !isHydrated ? [] : model.parts;
	return (
		<svg
			className={className}
			viewBox={model.viewBox}
			stroke={ink}
			strokeWidth="2.2"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			{parts.map(
				({ step, shapes, name: part, offset, clip }, i) =>
					step <= lastStep && (
						<g key={i} data-step={step} clipPath={clip && `url(#${id}${i})`}>
							{clip && (
								<clipPath id={`${id}${i}`}>
									<path d={clip} />
								</clipPath>
							)}
							{part ? (
								<g data-part={part} transform={offset ? `translate(0 ${offset})` : undefined}>
									{shapes.map((shape, j) => renderShape(shape, j, name))}
								</g>
							) : (
								shapes.map((shape, j) => renderShape(shape, j, name))
							)}
						</g>
					)
			)}
		</svg>
	);
}
