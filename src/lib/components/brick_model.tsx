import type { Ref } from 'react';
import type { Brick } from '#lib/bricks.ts';

const unit = { x: 30, y: 17.3, z: 36 };
const stud = { rx: 15, ry: 8.5, height: 8 };
const ink = '#12203a';

const project = (x: number, y: number, z: number) =>
	[Math.round((x - y) * unit.x), Math.round((x + y) * unit.y - z * unit.z)] as const;

const polygon = (...points: [number, number, number][]) =>
	points.map((point) => project(...point).join()).join(' ');

function shade(color: string, amount: number) {
	const channels = [1, 3, 5].map((i) => Math.round(parseInt(color.slice(i, i + 2), 16) * amount));
	return `rgb(${channels.join()})`;
}

function getBounds(bricks: Brick[]) {
	const xs = bricks.flatMap(({ x, y, z, w, d }) => [
		project(x, y + d, z)[0],
		project(x + w, y, z)[0]
	]);
	const tops = bricks.map(({ x, y, z, h = 1 }) => project(x, y, z + h)[1]);
	const bottoms = bricks.map(({ x, y, z, w, d }) => project(x + w, y + d, z)[1]);
	const left = Math.min(...xs) - 3;
	const top = Math.min(...tops) - 6;
	return [left, top, Math.max(...xs) + 3 - left, Math.max(...bottoms) + 3 - top].join(' ');
}

function BrickShape({ brick, hidden }: { brick: Brick; hidden: Brick[] }) {
	const { x, y, z, w, d, h = 1, color, studs = true } = brick;
	const top = z + h;
	const isCovered = (cx: number, cy: number) =>
		hidden.some((b) => b.z === top && cx >= b.x && cx < b.x + b.w && cy >= b.y && cy < b.y + b.d);
	const cells = studs
		? Array.from({ length: w * d }, (_, i) => [x + (i % w), y + Math.floor(i / w)]).filter(
				([cx, cy]) => !isCovered(cx, cy)
			)
		: [];
	const { rx, ry, height } = stud;
	const centers = cells.map(([cx, cy]) => project(cx + 0.5, cy + 0.5, top));

	return (
		<>
			<polygon
				fill={shade(color, 0.86)}
				points={polygon([x, y + d, z], [x + w, y + d, z], [x + w, y + d, top], [x, y + d, top])}
			/>
			<polygon
				fill={shade(color, 0.68)}
				points={polygon([x + w, y, z], [x + w, y + d, z], [x + w, y + d, top], [x + w, y, top])}
			/>
			<polygon
				fill={color}
				points={polygon([x, y, top], [x + w, y, top], [x + w, y + d, top], [x, y + d, top])}
			/>
			{centers.length > 0 && (
				<>
					<path
						fill={shade(color, 0.86)}
						d={centers
							.map(
								([cx, cy]) =>
									`M${cx - rx} ${cy - height}v${height}a${rx} ${ry} 0 0 0 ${rx * 2} 0v-${height}`
							)
							.join('')}
					/>
					<path
						fill={color}
						d={centers
							.map(
								([cx, cy]) =>
									`M${cx - rx} ${cy - height}a${rx} ${ry} 0 0 1 ${rx * 2} 0a${rx} ${ry} 0 0 1 ${-rx * 2} 0`
							)
							.join('')}
					/>
				</>
			)}
		</>
	);
}

function splitName(name: string) {
	const spaces = [...name.matchAll(/\s+/g)].map(({ index }) => index);
	if (name.length <= 12 || spaces.length === 0) return [name];
	const distance = (index: number) => Math.abs(index - name.length / 2);
	const middle = spaces.reduce((best, index) => (distance(index) < distance(best) ? index : best));
	return [name.slice(0, middle), name.slice(middle)];
}

const estimateWidth = (text: string) =>
	[...text].reduce((width, letter) => width + (/[A-Z&@%]|[mw]/.test(letter) ? 0.86 : 0.6), 0);

function SignText({ brick, text }: { brick: Brick; text: string }) {
	const lines = splitName(text);
	const [x, y] = project(brick.x + brick.w / 2, brick.y + brick.d, brick.z + (brick.h ?? 1) / 2);
	const tallest = lines.length === 1 ? 38 : 24;
	const size = Math.min(tallest, 215 / Math.max(...lines.map(estimateWidth)));
	return (
		<text
			transform={`matrix(.866 .5 0 1 ${x} ${y})`}
			textAnchor="middle"
			dominantBaseline="central"
			fontSize={size}
			fill={ink}
			stroke="none"
			className="sign-text"
		>
			{lines.map((line, i) => (
				<tspan key={line} x="0" y={(i - (lines.length - 1) / 2) * size}>
					{line}
				</tspan>
			))}
		</text>
	);
}

interface Props {
	bricks: Brick[];
	sign?: string;
	/** Draws the studs under other bricks, for a model that comes apart. */
	isAnimated?: boolean;
	className?: string;
	ref?: Ref<SVGSVGElement>;
}

export function BrickModel({ bricks, sign, isAnimated = false, className, ref }: Props) {
	return (
		<svg
			ref={ref}
			className={className}
			viewBox={getBounds(bricks)}
			stroke={ink}
			strokeWidth="2.4"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			{bricks.map((brick) => (
				<g key={`${brick.x}-${brick.y}-${brick.z}`} data-step={brick.step}>
					<BrickShape brick={brick} hidden={isAnimated ? [] : bricks} />
					{brick.isSign && sign && <SignText brick={brick} text={sign} />}
				</g>
			))}
		</svg>
	);
}
