import data from './designs.json';

/** One filled shape of a pattern. */
export type Shape = {
	d: string;
	/** Index into the design's gradients, used when the fade is on. */
	fade?: number;
	/** Flat opacity, used when the fade is on. */
	opacity?: number;
};

export type Design = {
	id: string;
	name: string;
	summary: string;
	color: string;
	/** Direction and extent of each tail fade, in sheet coordinates. */
	gradients: { x1: number; y1: number; x2: number; y2: number }[];
	/** The whole print sheet. Shapes that cross the centre line are one piece, so no seam shows. */
	sheet: Shape[];
	/** The same pattern per half, for the cut-out and climbing views. */
	left: Shape[];
	right: Shape[];
};

export const designs: Design[] = data;

/** The design chosen for printing. */
export const FINAL_ID = 'lines-45-high';

/** Opacity left at the tail once a line has faded. */
const TAIL_OPACITY = 0.2;

/** Smoothstep from solid down to TAIL_OPACITY. */
export const FADE_STOPS = Array.from({ length: 11 }, (_, i) => {
	const t = i / 10;
	const opacity = 1 - (1 - TAIL_OPACITY) * t * t * (3 - 2 * t);
	return { offset: t, opacity: Number(opacity.toFixed(3)) };
});
