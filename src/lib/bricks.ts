export interface Brick {
	x: number;
	y: number;
	z: number;
	w: number;
	d: number;
	h?: number;
	color: string;
	studs?: boolean;
	step?: number;
	isSign?: boolean;
}

export const colors = {
	red: '#ee2e24',
	yellow: '#ffd400',
	green: '#2fbf6b',
	blue: '#1467e0',
	white: '#ffffff',
	glass: '#c4ecff',
	stone: '#b9c6d6',
	wood: '#a8622c'
};

const { red, yellow, green, blue, white, glass, stone, wood } = colors;

const box = (x: number, y: number, z: number, w: number, d: number, color: string): Brick => ({
	x,
	y,
	z,
	w,
	d,
	color
});

const at = (step: number, bricks: Brick[]) => bricks.map((brick) => ({ ...brick, step }));

// Bricks paint in list order, so every layer lists the back before the front.
const layers: Brick[][] = [
	at(1, [box(0, 0, 0, 9, 7, green)]),
	...[1, 2, 3, 4].map((z) => {
		const wall = z % 2 ? white : blue;
		const hasWindow = z === 2 || z === 3;
		return [
			...at(2, [box(1, 1, z, 7, 1, wall), box(1, 2, z, 1, 3, wall)]),
			...at(3, z === 1 ? [box(3, 2, z, 3, 1, yellow)] : []),
			...at(3, z === 2 ? [box(4, 2, z, 1, 1, red)] : []),
			...at(2, [box(7, 2, z, 1, 3, wall)]),
			...at(2, z === 4 ? [box(1, 5, z, 7, 1, wall)] : [box(1, 5, z, 1, 1, wall)]),
			...at(3, z < 4 ? [box(2, 5, z, 2, 1, yellow)] : []),
			...at(2, z === 1 ? [box(4, 5, z, 4, 1, wall)] : []),
			...at(2, hasWindow ? [box(4, 5, z, 1, 1, wall)] : []),
			...at(3, hasWindow ? [box(5, 5, z, 2, 1, glass)] : []),
			...at(2, hasWindow ? [box(7, 5, z, 1, 1, wall)] : []),
			...at(1, z === 1 ? [{ ...box(2, 6, z, 2, 1, stone), h: 0.3, studs: false }] : []),
			...at(1, z === 1 ? [box(8, 6, z, 1, 1, wood)] : []),
			...at(1, z === 2 || z === 3 ? [box(8, 6, z, 1, 1, green)] : []),
			...at(
				4,
				z === 4 ? [0, 1, 2, 3, 4, 5, 6].map((i) => box(1 + i, 6, z, 1, 1, i % 2 ? white : red)) : []
			)
		];
	}),
	at(4, [box(1, 1, 5, 7, 5, red)]),
	at(5, [{ ...box(1, 5, 6, 7, 1, white), h: 1.5, studs: false, isSign: true }])
];

export const shop = layers.flat();

const row = (y: number, z: number, d: number, ...cells: [number, string][]) => {
	let x = 0;
	return cells.map(([w, color]) => {
		const brick = box(x, y, z, w, d, color);
		x += w;
		return brick;
	});
};

export const phone = [
	row(0, 0, 1, [4, blue]),
	row(0, 1, 1, [1, blue], [2, red], [1, blue]),
	row(0, 2, 1, [1, blue], [2, white], [1, blue]),
	row(0, 3, 1, [1, blue], [2, white], [1, blue]),
	row(0, 4, 1, [1, blue], [2, yellow], [1, blue]),
	row(0, 5, 1, [1, blue], [2, yellow], [1, blue]),
	row(0, 6, 1, [4, blue])
].flat();

export const website = [
	box(3, 0, 0, 2, 1, stone),
	row(0, 1, 1, [8, blue]),
	row(0, 2, 1, [1, blue], [2, white], [2, glass], [2, white], [1, blue]),
	row(0, 3, 1, [1, blue], [6, yellow], [1, blue]),
	row(0, 4, 1, [1, blue], [6, yellow], [1, blue]),
	row(0, 5, 1, [1, blue], [4, red], [2, white], [1, blue]),
	row(0, 6, 1, [8, blue])
].flat();

export const shoppingBag = [
	...[0, 1, 2, 3].map((z) => box(0, 0, z, 5, 3, z === 2 ? white : red)),
	box(1, 1, 4, 1, 1, yellow),
	box(3, 1, 4, 1, 1, yellow),
	box(1, 1, 5, 3, 1, yellow)
];
