import {
	colors,
	createDrawing,
	floor,
	unit,
	ink,
	rightEdge,
	roundedBox,
	wall,
	type Shape
} from '#lib/brick_drawing.ts';

type Tools = ReturnType<ReturnType<typeof createDrawing>['drawOn']>;

const pictureColors: Record<string, string> = {
	s: colors.sky,
	y: colors.yellow,
	w: colors.white,
	g: colors.green,
	r: colors.red,
	b: colors.blue
};

/** Draws one row of plates per string, with one letter per stud. */
const drawPicture = (
	{ tile }: Tools,
	rows: string[],
	[u, v]: readonly [number, number],
	options: { at?: number; h: number }
): Shape[][] =>
	rows.map((row, y) =>
		[...row.matchAll(/(.)\1*/g)].flatMap(({ 0: run, index }) =>
			tile([u + index, v + y, run.length, 1], pictureColors[run[0]], {
				...options,
				r: 0,
				hasStuds: true
			})
		)
	);

const phoneScreen = { w: 10, d: 21.6 };
const phoneFrame = 0.5;
const phoneThickness = 1.1;

/** The floor space under the phone that lies flat. */
export const phoneFootprint = {
	left: -phoneFrame,
	top: -phoneFrame,
	right: phoneScreen.w + phoneFrame,
	bottom: phoneScreen.d + phoneFrame,
	z: -phoneThickness
};

/** The centers of the parts that hang above the unfinished phone. */
export const slots = { card: { u: 8, v: 11 }, pay: { u: 5, v: 17.85 } };

const tallestBar = 3;
const barStep = 0.6;
/** How far to sink a full bar so that it shows a number of steps. */
export const barLift = (steps: number) => (tallestBar - steps) * barStep * unit.z;

interface PhoneOptions {
	isStanding?: boolean;
	/** Holds the last parts above the screen. */
	isUnfinished?: boolean;
}

function drawPhone({ isStanding = false, isUnfinished = false }: PhoneOptions = {}) {
	const { add, addMoving, drawOn, finish } = createDrawing();
	const surface = isStanding ? wall() : floor();
	const tools = drawOn(surface);
	const { block, face, print, spaceAbove, studs, text, tile } = tools;
	const { w, d } = phoneScreen;
	const frame = phoneFrame;
	const thickness = phoneThickness;
	// Thin plates keep the layout square when the screen faces the viewer.
	const plate = isStanding ? 0.12 : 0.25;

	const port = (u: number, width: number, height: number) =>
		face(
			roundedBox(u, -thickness / 2 - height / 2, width, height, height / 2).map(([x, n]) => [
				x,
				d + frame,
				n
			]),
			colors.black
		);
	const ports = isStanding
		? []
		: [port(4, 2, 0.4), ...[2.1, 2.7, 3.3, 6.45, 7.05, 7.65].map((u) => port(u, 0.25, 0.25))];
	const sideButton = drawOn(rightEdge(surface, w + frame));

	add(
		1,
		block(
			roundedBox(-frame, -frame, w + 2 * frame, d + 2 * frame, 1.75, 20),
			-thickness,
			0,
			colors.metal
		),
		sideButton.block(roundedBox(5.2, 0.32, 2.8, 0.46, 0.23), 0, 0.14, colors.metal),
		ports,
		print(roundedBox(-0.28, -0.28, w + 0.56, d + 0.56, 1.53, 12), colors.black),
		print(roundedBox(0, 0, w, d, 1.25, 12), colors.screen)
	);

	add(
		1,
		text('10:24', [0.95, 0.95], { size: 22, fill: '#fff' }),
		print(roundedBox(3.55, 0.5, 2.9, 0.9, 0.45), '#000'),
		print(roundedBox(5.7, 0.7, 0.5, 0.5, 0.25), '#22365f'),
		[0, 1, 2].map((i) =>
			print(roundedBox(7.3 + i * 0.28, 1.04 - i * 0.17, 0.18, 0.17 + i * 0.17), '#fff')
		),
		print(roundedBox(8.35, 0.7, 0.95, 0.5, 0.14), 'none', 0, { stroke: '#fff', strokeWidth: 2 }),
		print(roundedBox(8.46, 0.81, 0.55, 0.28, 0.06), colors.green)
	);

	const header = [0.5, 1.9, 9, 1.5] as const;
	const picture = [0.5, 3.8] as const;
	const cards = [0.5, 3.5, 6.5].map((u) => [u, 9.2, 3, 3.6] as const);
	const chart = [0.5, 13.2, 9, 3.5] as const;
	const button = [0.5, 17.1, 9, 1.5] as const;

	if (!isStanding) {
		const outlines = [header, [...picture, 9, 5] as const, ...cards, chart, button];
		add(
			1,
			outlines.map(([u, v, width, depth]) =>
				print(
					roundedBox(u + 0.2, v + 0.2, width - 0.4, depth - 0.4, depth === 1.5 ? 0.5 : 0.1),
					'none',
					0,
					{ stroke: '#8fb4ea', strokeWidth: 2, strokeDasharray: '6 6' }
				)
			)
		);
	}

	add(
		5,
		tile(header, colors.blue, { h: plate }),
		studs([[8.6, 2.65]], plate, colors.yellow, 0.42),
		text('', [0.95, 2.65], { size: 34, fill: '#fff', at: plate, fit: 6.9 })
	);

	const rows = drawPicture(
		tools,
		['sssssssyy', 'ssswsssyy', 'swwwwssss', 'ggsssgggg', 'ggggggrrg'],
		picture,
		{ h: plate }
	);
	for (const row of isStanding ? rows.toReversed() : rows) add(2, row);

	const card = (
		[u, v]: readonly [number, number, number, number],
		color: string,
		at = 0
	): Shape[] => [
		...tile([u + 0.1, v, 2.8, 3.6], colors.white, { at, h: plate }),
		...tile([u + 0.5, v + 0.4, 2, 2], color, { at: at + plate, h: plate, r: 0, hasStuds: true }),
		print(roundedBox(u + 0.5, v + 2.65, 1.9, 0.24, 0.12), ink, at + plate),
		print(roundedBox(u + 0.5, v + 3.08, 1.2, 0.24, 0.12), colors.grey, at + plate)
	];
	add(2, card(cards[0], colors.red));
	add(2, card(cards[1], colors.yellow));

	const guide = (u: number, v: number, height: number) =>
		face(
			[
				[u, v, 0],
				[u, v, height]
			],
			'none',
			{ stroke: '#fff', strokeWidth: 3, strokeDasharray: '7 8' }
		);
	if (isUnfinished) {
		addMoving(
			{ step: 1, name: 'card-guide' },
			guide(6.7, 12.6, 2.6),
			guide(9.3, 12.6, 2.6),
			guide(9.3, 9.4, 2.6)
		);
		addMoving({ step: 1, name: 'card', offset: -2.6 * unit.z }, card(cards[2], colors.sky));
	} else {
		add(2, card(cards[2], colors.sky));
	}

	add(3, tile(chart, colors.slate, { h: plate }));
	[1, 2, 1, 2, 2, 3].forEach((amount, i) => {
		const color = i === 5 ? colors.yellow : colors.sky;
		const u = 1 + i * 1.4;
		if (isStanding) {
			const bricks = Array.from({ length: amount }, (_, level) =>
				tile([u, 15.45 - level, 1, 1], color, { at: plate, h: plate, r: 0, hasStuds: true })
			);
			add(3, bricks.flat());
			return;
		}
		const bar = (steps: number) =>
			tile([u, 14.3, 1, 1], color, { at: plate, h: steps * barStep, r: 0, hasStuds: true });
		if (isUnfinished) {
			const clip = spaceAbove(roundedBox(u - 0.04, 14.26, 1.08, 1.08), plate);
			addMoving({ step: 3, name: 'bar', offset: barLift(amount), clip }, bar(tallestBar));
		} else {
			add(3, bar(amount));
		}
		add(3, print(roundedBox(u + 0.15, 15.85, 0.7, 0.2, 0.1), '#fff', plate));
	});

	const payTop = 1.6 * plate;
	const payButton = tile(button, colors.green, { h: payTop, r: 0.5 });
	const payText = (value: string, u = 5) =>
		text(value, [u, 17.85], { size: 32, fill: ink, at: payTop, anchor: 'middle' });
	if (!isUnfinished) add(4, payButton, payText('Pay now'));

	add(
		1,
		[0, 1, 2, 3].flatMap((i) =>
			studs([[1.7 + i * 2.2, 19.8]], 0, i === 0 ? colors.white : colors.slate, 0.4)
		),
		print(roundedBox(3.2, 20.85, 3.6, 0.22, 0.11), '#fff')
	);

	if (isUnfinished) {
		const tick = [
			[6.3, 17.75],
			[6.75, 18.25],
			[7.3, 17.2]
		] as const;
		addMoving({ step: 1, name: 'pay-guide' }, guide(0.85, 18.25, 2.1), guide(9.15, 18.25, 2.1));
		addMoving(
			{
				step: 1,
				name: 'pay',
				offset: -2.1 * unit.z,
				clip: spaceAbove(roundedBox(0.46, 17.06, 9.08, 1.58, 0.53, 8), 0)
			},
			payButton,
			{ ...payText('Pay now'), label: 'pay' },
			{ ...payText('Paid', 4.6), label: 'paid' },
			face(
				tick.map(([u, v]) => [u, v, payTop]),
				'none',
				{ strokeWidth: 5.5, label: 'paid', isOpen: true }
			)
		);
	}

	return finish();
}

/** The height of a wall that stands on the floor. */
const standing = (height: number) => (height * 34.64) / 36;

function drawLaptop() {
	const { add, drawOn, finish } = createDrawing();
	const [w, height] = [17, 11];
	const deck = drawOn(floor());
	const keys = [0, 1, 2, 3].flatMap((row) =>
		Array.from({ length: 13 }, (_, column) =>
			deck.tile([1.27 + column * 1.12, 1.55 + row * 1.05, 0.96, 0.89], colors.slate, {
				h: 0.12,
				r: 0
			})
		)
	);
	add(
		1,
		deck.block(roundedBox(0, 0, w, 9.4, 0.7, 12), -0.55, 0, colors.metal),
		deck.print(roundedBox(1.02, 1.3, 14.96, 4.56, 0.2), colors.black),
		keys.flat(),
		deck.print(roundedBox(5.6, 6.3, 5.8, 2.5, 0.25), '#aebccc', 0, { stroke: ink, strokeWidth: 2 })
	);

	const front = 0.4;
	const lid = drawOn(wall(0, 0.15, standing(height)));
	const { block, print, tile } = lid;
	const plate = { at: front, h: 0.15 };
	add(
		1,
		block(roundedBox(0, 0, w, height, 0.7, 12), 0, front, colors.metal),
		print(roundedBox(0.2, 0.2, w - 0.4, height - 0.4, 0.55, 8), colors.black, front),
		print(roundedBox(0.5, 0.5, w - 1, height - 1.1, 0.35), colors.slate, front),
		print(roundedBox(0.5, 1.8, w - 1, 2, 0), colors.white, front),
		print(roundedBox(0.5, 1.8, w - 1, height - 2.4, 0.35), colors.white, front),
		[colors.red, colors.yellow, colors.green].map((color, i) =>
			print(roundedBox(1 + i * 0.65, 0.95, 0.42, 0.42, 0.21), color, front)
		),
		print(roundedBox(3.5, 0.84, 10, 0.64, 0.32), colors.white, front),
		tile([1, 2.35, 1, 1], colors.red, { ...plate, r: 0, hasStuds: true }),
		[10, 12.2, 14.4].map((u) => print(roundedBox(u, 2.7, 1.6, 0.26, 0.13), ink, front)),
		print(roundedBox(1, 4, 6.6, 0.6, 0.3), ink, front),
		print(roundedBox(1, 4.9, 4.8, 0.6, 0.3), ink, front),
		print(roundedBox(1, 5.85, 5.6, 0.26, 0.13), colors.grey, front),
		tile([1, 6.5, 3.4, 0.95], colors.green, { ...plate, r: 0.4 })
	);
	// On a wall, each row hides the top of the row below it.
	const picture = drawPicture(lid, ['sssyys', 'wwssss', 'sssggg', 'gggggg'], [10, 3.4], plate);
	for (const row of picture.toReversed()) add(1, row);
	[colors.yellow, colors.sky, colors.red].forEach((color, i) => {
		add(1, tile([1 + i * 5.5, 7.95, 4, 2], color, { ...plate, r: 0, hasStuds: true }));
	});
	return finish();
}

function drawOnlineShop() {
	const { add, drawOn, finish } = createDrawing();
	const [w, height, front] = [11, 15.2, 0.5];
	const { block, print, studs, text, tile } = drawOn(wall(0, 0, standing(height)));

	add(
		1,
		block(roundedBox(0, 0, w, height, 1, 14), 0, front, colors.metal),
		print(roundedBox(0.2, 0.2, w - 0.4, height - 0.4, 0.85, 10), colors.black, front),
		print(roundedBox(0.6, 0.6, w - 1.2, height - 1.2, 0.5, 8), colors.white, front),
		print(roundedBox(1.1, 1.15, 6.8, 0.95, 0.47), '#dfe7f0', front),
		print(roundedBox(1.6, 1.5, 2.6, 0.26, 0.13), colors.slate, front),
		studs([[9.3, 1.63]], front, colors.red, 0.55),
		text('2', [9.3, 1.63], { size: 22, fill: '#fff', at: front + 0.1, anchor: 'middle' })
	);
	const products = [
		[1.1, 2.7, colors.red],
		[5.7, 2.7, colors.yellow],
		[1.1, 7.2, colors.sky],
		[5.7, 7.2, colors.green]
	] as const;
	for (const [u, v, color] of products) {
		const top = front + 0.12;
		add(
			1,
			tile([u, v, 4.2, 4.1], '#edf2f8', { at: front, h: 0.12 }),
			tile([u + 0.6, v + 0.5, 3, 2], color, { at: top, h: 0.2, r: 0, hasStuds: true }),
			print(roundedBox(u + 0.6, v + 2.95, 2.6, 0.26, 0.13), ink, top),
			print(roundedBox(u + 0.6, v + 3.42, 1.5, 0.26, 0.13), '#8a9ab0', top)
		);
	}
	add(
		1,
		tile([1.1, 11.8, 8.8, 1.6], colors.blue, { at: front, h: 0.2, r: 0.5 }),
		text('Checkout', [1.75, 12.6], { size: 32, fill: '#fff', at: front + 0.2 })
	);

	const card = drawOn(floor(-2.2, 2.4));
	add(
		1,
		card.block(roundedBox(0, 0, 7, 4.4, 0.5), 0, 0.2, colors.blue),
		card.tile([0.8, 0.9, 1.3, 1], colors.yellow, { at: 0.2, h: 0.1 }),
		[0, 1, 2, 3].map((i) =>
			card.print(roundedBox(0.8 + i * 1.4, 2.5, 1.05, 0.28, 0.14), '#fff', 0.2)
		),
		card.print(roundedBox(0.8, 3.35, 2.6, 0.26, 0.13), colors.sky, 0.2)
	);

	const parcel = drawOn(floor(8.6, 1.2));
	for (const layer of [0, 1, 2]) {
		const options = { at: layer, h: 1, r: 0, hasStuds: layer === 2 };
		add(
			1,
			parcel.tile([0, 0, 2, 4], colors.yellow, options),
			parcel.tile([2, 0, 1, 4], colors.red, options),
			parcel.tile([3, 0, 2, 4], colors.yellow, options)
		);
	}
	return finish();
}

export const phone = drawPhone();
export const unfinishedPhone = drawPhone({ isUnfinished: true });
export const standingPhone = drawPhone({ isStanding: true });
export const laptop = drawLaptop();
export const onlineShop = drawOnlineShop();
