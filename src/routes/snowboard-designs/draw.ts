import { FADE_STOPS, type Design, type Shape } from './designs.ts';
import {
	ASCEND_SHIFT,
	ASCEND_WIDTH,
	BORDER,
	GRID,
	GRID_LABELS,
	HALF,
	HOLES,
	SHEET,
	type Side
} from './template.ts';
import type { View } from './views.ts';

export type Drawing = {
	design?: Design;
	view: View;
	fade: boolean;
	showHoles: boolean;
	showGrid: boolean;
	/** Leave out to draw without the wood. */
	wood?: CanvasImageSource;
};

const SIDES: Side[] = ['left', 'right'];

export const viewWidth = (view: View) => (view === 'ascend' ? ASCEND_WIDTH : SHEET.width);

/** Paints the same drawing as Board.svelte, filling the canvas. Keep the two in step. */
export function draw(ctx: CanvasRenderingContext2D, drawing: Drawing) {
	const { design, view, fade, showHoles, showGrid, wood } = drawing;
	const { width, height } = ctx.canvas;
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.clearRect(0, 0, width, height);
	ctx.scale(width / viewWidth(view), height / SHEET.height);

	const stroke = (d: string, color: string, lineWidth = 1) => {
		ctx.strokeStyle = color;
		ctx.lineWidth = lineWidth;
		ctx.stroke(new Path2D(d));
	};

	const drawWood = () => {
		if (wood) ctx.drawImage(wood, 0, 0, SHEET.width, SHEET.height);
	};

	const drawShapes = (shapes: Shape[], { color, gradients }: Design, multiply: boolean) => {
		ctx.save();
		if (multiply) ctx.globalCompositeOperation = 'multiply';
		const fills = gradients.map(({ x1, y1, x2, y2 }) => {
			const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
			for (const { offset, opacity } of FADE_STOPS) {
				gradient.addColorStop(offset, withAlpha(color, opacity));
			}
			return gradient;
		});
		for (const shape of shapes) {
			ctx.fillStyle = fade && shape.fade !== undefined ? fills[shape.fade] : color;
			ctx.globalAlpha = fade ? (shape.opacity ?? 1) : 1;
			ctx.fill(new Path2D(shape.d));
		}
		ctx.restore();
	};

	if (view === 'cutout' || view === 'ascend') {
		for (const side of SIDES) {
			ctx.save();
			if (view === 'ascend') ctx.translate(ASCEND_SHIFT[side], 0);
			ctx.save();
			ctx.clip(new Path2D(HALF[side]));
			drawWood();
			if (design) drawShapes(design[side], design, true);
			ctx.restore();
			stroke(BORDER[side], '#000');
			ctx.restore();
		}
		return;
	}

	if (view === 'template') drawWood();
	if (design) drawShapes(design.sheet, design, view === 'template');
	if (view === 'print') return;

	if (showGrid) {
		stroke(GRID, '#e00020', 0.6);
		ctx.fillStyle = '#e00020';
		ctx.font = '12px Arial, sans-serif';
		for (const { x, y, mm } of GRID_LABELS) ctx.fillText(String(mm), x, y);
	}
	for (const side of SIDES) {
		stroke(BORDER[side], '#fff', 3);
		stroke(BORDER[side], '#000');
	}
	if (showHoles) {
		for (const { x, y, kind } of HOLES) {
			const color = kind === 'insert' ? '#0050c8' : '#5b5b5b';
			ctx.beginPath();
			ctx.arc(x, y, 5, 0, Math.PI * 2);
			ctx.fillStyle = '#fff';
			ctx.fill();
			ctx.strokeStyle = color;
			ctx.lineWidth = 1.5;
			ctx.stroke();
			stroke(`M${x - 2} ${y}h4M${x} ${y - 2}v4`, color, 0.6);
		}
	}
}

/** Adds an opacity to a #rrggbb colour. */
function withAlpha(color: string, opacity: number) {
	return (
		color +
		Math.round(opacity * 255)
			.toString(16)
			.padStart(2, '0')
	);
}
