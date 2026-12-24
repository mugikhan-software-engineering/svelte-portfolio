import { unit } from '#lib/brick_drawing.ts';
import { phoneFootprint } from '#lib/brick_models.ts';

interface Cell {
	u: number;
	v: number;
	x: number;
	y: number;
	/** How far this cell may move, from 0 to 1. */
	give: number;
	distance: number;
	isShaded: boolean;
}

interface Ripple {
	u: number;
	v: number;
	startedAt: number;
	strength: number;
}

const surface = { seam: '#46aeea', studTop: '#74cfff', studSide: '#47aeea' };
const sky = [98, 198, 255];
const levels = 8;
const maxHeight = 2.2;
const skirt = 2.4;
const floorLevel = phoneFootprint.z - 0.2;

const mix = (color: number[], other: number[], amount: number) =>
	`rgb(${color.map((c, i) => Math.round(c + (other[i] - c) * amount)).join()})`;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => clamp(value) ** 2 * (3 - 2 * clamp(value));

function distanceToPhone(u: number, v: number) {
	const { left, top, right, bottom } = phoneFootprint;
	return Math.hypot(Math.max(left - u, 0, u - right), Math.max(top - v, 0, v - bottom));
}

/** Skips the bricks that the phone hides, but keeps the ones along its edge. */
function isUnderPhone(u: number, v: number) {
	const { left, top, right, bottom } = phoneFootprint;
	return u > left + 1.5 && u < right - 1.5 && v > top + 1.5 && v < bottom - 1.5;
}

/** Measures the letters, because a heading's own box spans the page. */
function getTextBoxes(element: HTMLElement) {
	if (element.matches('.button')) return [element.getBoundingClientRect()];
	const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
	const range = document.createRange();
	const boxes: DOMRect[] = [];
	while (walker.nextNode()) {
		range.selectNodeContents(walker.currentNode);
		boxes.push(...range.getClientRects());
	}
	return boxes;
}

/** Draws one floor brick for each light level, plus one in the shadow of the phone. */
function drawSprites(scale: number) {
	const [halfWidth, halfHeight] = [unit.x * scale, unit.y * scale];
	const margin = 2;
	const stud = { x: 12.3 * scale, y: 7.1 * scale, h: 7.2 * scale };
	const width = Math.ceil(2 * halfWidth + 2 * margin);
	const top = Math.ceil(margin + stud.h);
	const height = Math.ceil(top + 2 * halfHeight + skirt * unit.z * scale + margin);

	const sprites = Array.from({ length: levels + 1 }, (_, level) => {
		const canvas = document.createElement('canvas');
		canvas.width = width;
		canvas.height = height;
		const context = canvas.getContext('2d')!;
		const cx = width / 2;
		const isShaded = level === levels;
		const light = isShaded ? 0 : (level / (levels - 1)) * 0.62;
		const tone = (color: number[]) =>
			isShaded ? mix(color, [18, 32, 58], 0.2) : mix(color, [255, 255, 255], light);
		const polygon = (points: number[][], fill: string) => {
			context.beginPath();
			for (const [x, y] of points) context.lineTo(x, y);
			context.closePath();
			context.fillStyle = fill;
			context.fill();
			context.stroke();
		};
		const drop = height - margin - 2 * halfHeight - top;
		const [left, right] = [cx - halfWidth, cx + halfWidth];
		const [middle, front] = [top + halfHeight, top + 2 * halfHeight];

		context.lineJoin = 'round';
		context.lineWidth = Math.max(1, 1.5 * scale);
		context.strokeStyle = isShaded ? '#3485bd' : surface.seam;
		polygon(
			[
				[left, middle],
				[cx, front],
				[cx, front + drop],
				[left, middle + drop]
			],
			mix([70, 170, 230], [255, 255, 255], light * 0.4)
		);
		polygon(
			[
				[right, middle],
				[cx, front],
				[cx, front + drop],
				[right, middle + drop]
			],
			mix([42, 134, 200], [255, 255, 255], light * 0.3)
		);
		polygon(
			[
				[cx, top],
				[right, middle],
				[cx, front],
				[left, middle]
			],
			tone(sky)
		);

		context.beginPath();
		context.ellipse(cx, middle, stud.x, stud.y, 0, 0, Math.PI);
		context.ellipse(cx, middle - stud.h, stud.x, stud.y, 0, Math.PI, 0);
		context.closePath();
		context.fillStyle = isShaded ? '#3a8fc8' : surface.studSide;
		context.fill();
		context.beginPath();
		context.ellipse(cx, middle - stud.h, stud.x, stud.y, 0, 0, 2 * Math.PI);
		context.fillStyle = tone([116, 207, 255]);
		context.fill();
		context.stroke();
		return canvas;
	});
	return { sprites, offsetX: width / 2, offsetY: top };
}

interface Options {
	section: HTMLElement;
	canvas: HTMLCanvasElement;
	phone: SVGSVGElement;
	/** The floor stays flat and plain behind these. */
	texts: HTMLElement[];
}

export function createBrickFloor({ section, canvas, phone, texts }: Options) {
	const context = canvas.getContext('2d')!;
	const pointer = { u: 0, v: 0, height: 0, target: 0, targetU: 0, targetV: 0 };
	let ripples: Ripple[] = [];
	let cells: Cell[] = [];
	let density = 1;
	let scale = 1;
	let origin = { x: 0, y: 0 };
	let art = drawSprites(1);

	const toFloor = (clientX: number, clientY: number) => {
		const bounds = section.getBoundingClientRect();
		const x = (clientX - bounds.left - origin.x) / scale / unit.x;
		const y = ((clientY - bounds.top - origin.y) / scale + floorLevel * unit.z) / unit.y;
		return { u: (x + y) / 2, v: (y - x) / 2 };
	};

	const measure = () => {
		const bounds = section.getBoundingClientRect();
		const phoneBounds = phone.getBoundingClientRect();
		const view = phone.viewBox.baseVal;
		scale = phoneBounds.width / view.width;
		density = Math.min(window.devicePixelRatio, 2);
		origin = {
			x: phoneBounds.left - bounds.left - view.x * scale,
			y: phoneBounds.top - bounds.top - view.y * scale
		};
		canvas.width = Math.round(bounds.width * density);
		canvas.height = Math.round(bounds.height * density);
		art = drawSprites(scale * density);

		// One straight edge runs past the text, parallel to the long side of the phone.
		const textEdge = Math.max(
			...texts.flatMap(getTextBoxes).map(({ right, bottom }) => toFloor(right, bottom).u)
		);
		const backU = Math.ceil(Math.max(textEdge + 1, phoneFootprint.left - 7));
		const highestV = Math.ceil(2 * toFloor(bounds.left + origin.x, bounds.top).v - backU + 1);
		const backV = Math.min(-2, Math.max(-5, highestV));

		cells = [];
		const corners = [
			[0, 0],
			[bounds.width, 0],
			[0, bounds.height],
			[bounds.width, bounds.height]
		].map(([x, y]) => toFloor(bounds.left + x, bounds.top + y));
		const reach = 2;
		const range = (key: 'u' | 'v') => [
			Math.floor(Math.min(...corners.map((corner) => corner[key]))) - reach,
			Math.ceil(Math.max(...corners.map((corner) => corner[key]))) + reach
		];
		const [[minU, maxU], [minV, maxV]] = [range('u'), range('v')];
		for (let u = Math.max(minU, backU); u <= maxU; u++) {
			for (let v = Math.max(minV, backV); v <= maxV; v++) {
				const x = origin.x + (u - v) * unit.x * scale;
				const y = origin.y + ((u + v) * unit.y - floorLevel * unit.z) * scale;
				const middle = y + unit.y * scale;
				const margin = unit.x * scale;
				if (x < -margin || x > bounds.width + margin) continue;
				if (middle < -margin || middle > bounds.height + 3 * margin) continue;
				const distance = distanceToPhone(u + 0.5, v + 0.5);
				if (isUnderPhone(u + 0.5, v + 0.5)) continue;
				cells.push({
					u: u + 0.5,
					v: v + 0.5,
					x: x * density,
					y: y * density,
					// Bricks beside the text rise less, so they never touch it.
					give: smooth((distance - 0.3) / 1.8) * (0.3 + 0.7 * smooth((u - textEdge) / 4)),
					distance,
					isShaded: distanceToPhone(u - 0.7, v + 0.2) === 0
				});
			}
		}
		// Paint from the back of the floor to the front.
		cells.sort((a, b) => a.y - b.y);
	};

	const getHeight = ({ u, v, distance, give }: Cell, time: number) => {
		const swell = Math.sin(distance * 0.5 - time * 1.3 + Math.sin(u * 0.21) * 0.8);
		let height = 0.75 * Math.max(0, swell) ** 2;
		for (const ripple of ripples) {
			const age = time - ripple.startedAt;
			const away = Math.hypot(u - ripple.u, v - ripple.v) - age * 9;
			if (Math.abs(away) < 4) {
				height += ripple.strength * Math.exp((-away * away) / 2.4) * Math.exp(-age * 0.6);
			}
		}
		if (pointer.height > 0.01) {
			const away = (u - pointer.u) ** 2 + (v - pointer.v) ** 2;
			if (away < 30) height += pointer.height * Math.exp(-away / 4.5);
		}
		return Math.min(maxHeight, height) * give;
	};

	/** Draws the floor at a time in seconds. `opened` runs from 0 to 1 as it lays itself down. */
	const draw = (time: number, opened = 1) => {
		ripples = ripples.filter(({ startedAt }) => time - startedAt < 5);
		pointer.height += (pointer.target - pointer.height) * 0.09;
		pointer.u += (pointer.targetU - pointer.u) * 0.16;
		pointer.v += (pointer.targetV - pointer.v) * 0.16;

		context.clearRect(0, 0, canvas.width, canvas.height);
		const lift = unit.z * scale * density;
		const front = opened * 46;
		for (const cell of cells) {
			const landed = opened === 1 ? 1 : clamp((front - cell.distance) / 7);
			if (landed === 0) continue;
			const height = getHeight(cell, time);
			const drop = (1 - landed) ** 3 * 1.6;
			const level = cell.isShaded ? levels : Math.round(clamp(height / 1.7) * (levels - 1));
			context.globalAlpha = Math.min(1, landed * 2);
			context.drawImage(
				art.sprites[level],
				Math.round(cell.x - art.offsetX),
				Math.round(cell.y - art.offsetY - (height + drop) * lift)
			);
		}
		context.globalAlpha = 1;
	};

	return {
		measure,
		draw,
		ripple(u: number, v: number, strength: number, startedAt: number) {
			ripples.push({ u, v, strength, startedAt });
		},
		toFloor,
		/** Raises the bricks under the pointer, or lets them settle without a position. */
		follow(position?: { u: number; v: number }) {
			pointer.target = position ? 1.6 : 0;
			if (!position) return;
			if (pointer.height < 0.05) Object.assign(pointer, position);
			pointer.targetU = position.u;
			pointer.targetV = position.v;
		}
	};
}
