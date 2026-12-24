export const ink = '#12203a';

export const colors = {
	red: '#ee2e24',
	yellow: '#ffd400',
	green: '#2fbf6b',
	blue: '#1467e0',
	sky: '#62c6ff',
	white: '#ffffff',
	grey: '#b9c6d6',
	metal: '#c3cfdd',
	slate: '#3a507a',
	screen: '#1b2c4d',
	black: '#0b1426'
};

type Point = readonly [number, number];
type Point3 = readonly [number, number, number];

interface Labelled {
	/** Names a shape that an animation shows or hides. */
	label?: 'pay' | 'paid';
}

export interface PathShape extends Labelled {
	d: string;
	fill: string;
	stroke?: string;
	strokeWidth?: number;
	strokeDasharray?: string;
}

export interface TextShape extends Labelled {
	text: string;
	transform: string;
	size: number;
	fill: string;
	anchor: 'start' | 'middle';
	/** The width that a visitor's own text must fit. */
	fit?: number;
}

export type Shape = PathShape | TextShape;

export interface Part {
	step: number;
	shapes: Shape[];
	/** Names a part that an animation moves. */
	name?: string;
	/** Moves the part down the page, in drawing units. */
	offset?: number;
	/** Hides whatever sinks below the surface that the part stands on. */
	clip?: string;
}

export interface Model {
	viewBox: string;
	parts: Part[];
}

/** Maps a surface to the page: u runs right, v runs down the surface, n points out of it. */
interface Surface {
	project: (u: number, v: number, n: number) => Point;
	isVisible: (normalU: number, normalV: number) => boolean;
	studHeight: number;
}

/** One stud on the page: half its width, half its depth, and its height. */
export const unit = { x: 30, y: 17.32, z: 36 };
const unitLength = 34.64;
const studRadius = 0.29;

const isometric = (x: number, y: number, z: number): Point => [
	(x - y) * unit.x,
	(x + y) * unit.y - z * unit.z
];

export const floor = (x = 0, y = 0, z = 0): Surface => ({
	project: (u, v, n) => isometric(x + u, y + v, z + n),
	isVisible: (u, v) => u + v > 1e-6,
	studHeight: 0.2
});

export const wall = (x = 0, y = 0, z = 0): Surface => ({
	project: (u, v, n) => isometric(x + u, y + n, z - (v * unitLength) / 36),
	isVisible: (u, v) => u - v > 1e-6,
	studHeight: 0.07
});

/** The right edge of another surface: u runs along its v, and v runs into it. */
export const rightEdge = (surface: Surface, at: number): Surface => ({
	project: (u, v, n) => surface.project(at + n, u, -v),
	isVisible: (u, v) => (surface.isVisible(0, 1) ? u : -u) - v > 1e-6,
	studHeight: 0
});

function shade(color: string, amount: number) {
	const channels = [1, 3, 5].map((i) => Math.round(parseInt(color.slice(i, i + 2), 16) * amount));
	return `rgb(${channels.join()})`;
}

export function roundedBox(
	x: number,
	y: number,
	w: number,
	d: number,
	r = 0,
	smoothness = 5
): Point[] {
	if (r === 0) {
		return [
			[x + w, y + d],
			[x, y + d],
			[x, y],
			[x + w, y]
		];
	}
	const corners = [
		[x + w - r, y + d - r, 0],
		[x + r, y + d - r, 90],
		[x + r, y + r, 180],
		[x + w - r, y + r, 270]
	];
	return corners.flatMap(([cx, cy, start]) =>
		Array.from({ length: smoothness + 1 }, (_, i): Point => {
			const angle = ((start + (i * 90) / smoothness) * Math.PI) / 180;
			return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
		})
	);
}

const round = (value: number) => Math.round(value * 10) / 10;

function toPath(points: Point[], isOpen = points.length < 3) {
	let [x, y] = points[0].map(round);
	let d = `M${x} ${y}`;
	for (const point of points.slice(1)) {
		const [nextX, nextY] = point.map(round);
		d += `l${round(nextX - x)} ${round(nextY - y)}`;
		[x, y] = [nextX, nextY];
	}
	return isOpen ? d : `${d}z`;
}

function getOutline(points: Point[]) {
	const sorted = points.toSorted((a, b) => a[0] - b[0] || a[1] - b[1]);
	const walk = (path: Point[]) => {
		const side: Point[] = [];
		for (const point of path) {
			while (side.length > 1) {
				const [a, b] = side.slice(-2);
				const turn = (b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]);
				if (turn > 0) break;
				side.pop();
			}
			side.push(point);
		}
		return side.slice(0, -1);
	};
	return [...walk(sorted), ...walk(sorted.toReversed())];
}

interface TileOptions {
	/** Height above the surface. */
	at?: number;
	h?: number;
	r?: number;
	/** Needs a whole number of studs along both sides. */
	hasStuds?: boolean;
}

interface TextOptions {
	size: number;
	fill: string;
	at?: number;
	anchor?: TextShape['anchor'];
	fit?: number;
}

export function createDrawing() {
	const parts: Part[] = [];
	const bounds = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };

	const add = (step: number, ...shapes: (Shape | Shape[])[]) => {
		parts.push({ step, shapes: shapes.flat() });
	};

	const addMoving = (
		part: Omit<Part, 'shapes'> & { name: string },
		...shapes: (Shape | Shape[])[]
	) => {
		parts.push({ ...part, shapes: shapes.flat() });
	};

	const drawOn = ({ project, isVisible, studHeight }: Surface) => {
		const place = (u: number, v: number, n: number) => {
			const [x, y] = project(u, v, n);
			bounds.left = Math.min(bounds.left, x);
			bounds.right = Math.max(bounds.right, x);
			bounds.top = Math.min(bounds.top, y);
			bounds.bottom = Math.max(bounds.bottom, y);
			return [x, y] as const;
		};
		const raise = (outline: Point[], n: number) => outline.map(([u, v]) => place(u, v, n));

		const face = (
			points: Point3[],
			fill: string,
			{ isOpen, ...style }: Partial<PathShape> & { isOpen?: boolean } = {}
		): PathShape => ({
			d: toPath(
				points.map((point) => place(...point)),
				isOpen
			),
			fill,
			...style
		});

		const print = (outline: Point[], fill: string, at = 0, style?: Partial<PathShape>) =>
			face(
				outline.map(([u, v]) => [u, v, at]),
				fill,
				{ stroke: 'none', ...style }
			);

		const block = (outline: Point[], from: number, to: number, color: string): PathShape[] => {
			const base = raise(outline, from);
			const top = raise(outline, to);
			const sides = new Map<string, string>();
			outline.forEach(([u, v], i) => {
				const next = (i + 1) % outline.length;
				const [nextU, nextV] = outline[next];
				const length = Math.hypot(nextU - u, nextV - v);
				const normalU = (nextV - v) / length;
				const normalV = (u - nextU) / length;
				if (length < 1e-6 || !isVisible(normalU, normalV)) return;
				const light = 0.68 * normalU ** 2 + (normalV > 0 ? 0.86 : 0.93) * normalV ** 2;
				const fill = shade(color, Math.round(light * 80) / 80);
				const side = toPath([base[i], base[next], top[next], top[i]]);
				sides.set(fill, (sides.get(fill) ?? '') + side);
			});
			return [
				...[...sides].map(([fill, d]) => ({ d, fill, stroke: fill, strokeWidth: 0.6 })),
				{ d: toPath(getOutline([...base, ...top])), fill: 'none' },
				{ d: toPath(top), fill: color }
			];
		};

		const studs = (centers: Point[], at: number, color: string, r = studRadius): PathShape[] => {
			const outlines = centers.map(([u, v]) => roundedBox(u - r, v - r, 2 * r, 2 * r, r, 4));
			const side = (outline: Point[]) =>
				toPath(getOutline([...raise(outline, at), ...raise(outline, at + studHeight)]));
			return [
				{ d: outlines.map(side).join(''), fill: shade(color, 0.82) },
				{ d: outlines.map((o) => toPath(raise(o, at + studHeight))).join(''), fill: color }
			];
		};

		const tile = (
			[u, v, w, d]: readonly [number, number, number, number],
			color: string,
			{ at = 0, h = 0.35, r = 0.15, hasStuds = false }: TileOptions = {}
		) => {
			const shapes = block(roundedBox(u, v, w, d, r, r > 0.2 ? 5 : 2), at, at + h, color);
			if (!hasStuds) return shapes;
			const centers = Array.from({ length: w * d }, (_, i): Point => [
				u + (i % w) + 0.5,
				v + Math.floor(i / w) + 0.5
			]);
			return [...shapes, ...studs(centers, at + h, color)];
		};

		const text = (
			value: string,
			[u, v]: Point,
			{ size, fill, at = 0, anchor = 'start', fit }: TextOptions
		): TextShape => {
			const origin = project(u, v, at);
			const axes = [project(u + 1, v, at), project(u, v + 1, at)].flatMap(([x, y]) => [
				((x - origin[0]) / unitLength).toFixed(3),
				((y - origin[1]) / unitLength).toFixed(3)
			]);
			const transform = `matrix(${[...axes, ...origin.map(round)].join(' ')})`;
			return { text: value, transform, size, fill, anchor, fit: fit && fit * unitLength };
		};

		/** Outlines the space above a shape, from the surface upwards. */
		const spaceAbove = (outline: Point[], from: number) => {
			const raiseTo = (n: number) => outline.map(([u, v]) => project(u, v, n));
			return toPath(getOutline([...raiseTo(from), ...raiseTo(from + 6)]));
		};

		return { block, face, print, spaceAbove, studs, text, tile };
	};

	const finish = (): Model => {
		const margin = 4;
		const { left, top, right, bottom } = bounds;
		const box = [left - margin, top - margin, right - left + 2 * margin, bottom - top + 2 * margin];
		return { viewBox: box.map(round).join(' '), parts };
	};

	return { add, addMoving, drawOn, finish };
}
