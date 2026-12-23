/**
 * Splitboard template, in millimetres: 1 SVG unit = 1 mm.
 *
 * The board sits on a 400 × 1700 mm sheet, nose up. The nose tip is at y = 40 and the
 * centre cut is at x = 200, with each half moved 2.5 mm outwards from it.
 */
export type Side = 'left' | 'right';

export const SHEET = { width: 400, height: 1700 };

/** Sheet width when the halves are swapped for climbing. */
export const ASCEND_WIDTH = 480;

/** How far each half slides sideways when the halves are swapped. */
export const ASCEND_SHIFT: Record<Side, number> = { right: -152.5, left: 232.5 };

/** Finished edge of each half. */
export const HALF: Record<Side, string> = {
	left: 'M197.500 40 A120 120 0 0 0 135.500 72.269 A260 260 0 0 0 63.565 202.116 A688.696 688.696 0 0 0 49.064 396.388 A8500 8500 0 0 1 52.790 1483.300 A230 230 0 0 0 89.951 1623.217 A15 15 0 0 0 107.732 1629.058 A260 260 0 0 0 166.620 1598.055 A10 10 0 0 0 170.469 1592.669 L188.859 1529.485 A9 9 0 0 1 197.500 1523 Z',
	right:
		'M202.500 40 A120 120 0 0 1 264.500 72.269 A260 260 0 0 1 336.435 202.116 A688.696 688.696 0 0 1 350.936 396.388 A8500 8500 0 0 0 347.210 1483.300 A230 230 0 0 1 310.049 1623.217 A15 15 0 0 1 292.268 1629.058 A260 260 0 0 1 233.380 1598.055 A10 10 0 0 1 229.531 1592.669 L211.141 1529.485 A9 9 0 0 0 202.500 1523 Z'
};

/** Centre line of the 1 mm border, which is drawn just outside the finished edge. */
export const BORDER: Record<Side, string> = {
	left: 'M198 39.400 A120.500 120.500 0 0 0 135.150 71.912 A260.500 260.500 0 0 0 63.077 202.009 A689.196 689.196 0 0 0 48.565 396.422 A8499.500 8499.500 0 0 1 52.291 1483.270 A230.500 230.500 0 0 0 89.533 1623.491 A15.500 15.500 0 0 0 107.906 1629.527 A260.500 260.500 0 0 0 166.908 1598.464 A10.500 10.500 0 0 0 170.949 1592.809 L189.339 1529.625 A8.500 8.500 0 0 1 198 1523.515 Z',
	right:
		'M202 39.400 A120.500 120.500 0 0 1 264.850 71.912 A260.500 260.500 0 0 1 336.923 202.009 A689.196 689.196 0 0 1 351.435 396.422 A8499.500 8499.500 0 0 0 347.709 1483.270 A230.500 230.500 0 0 1 310.467 1623.491 A15.500 15.500 0 0 1 292.094 1629.527 A260.500 260.500 0 0 1 233.092 1598.464 A10.500 10.500 0 0 1 229.051 1592.809 L210.661 1529.625 A8.500 8.500 0 0 0 202 1523.515 Z'
};

export type Hole = { x: number; y: number; kind: 'insert' | 'touring' };

/** Distance of the binding inserts from the centre line, including the 2.5 mm split offset. */
const INSERT_X = 45.36;

const inserts = (ys: number[]): Hole[] =>
	ys.flatMap((y) => [-1, 1].map((s): Hole => ({ x: 200 + s * INSERT_X, y, kind: 'insert' })));

const touring = (points: [x: number, y: number][]): Hole[] =>
	points.map(([x, y]): Hole => ({ x, y, kind: 'touring' }));

/** Measured from photos of the board: about ±3 mm along it and ±1 mm across. */
export const HOLES: Hole[] = [
	...inserts([631, 656, 681, 706, 731, 756]), // front binding
	...inserts([1145, 1170, 1195, 1220, 1245, 1270]), // rear binding
	// touring bracket
	...touring([
		[98.1, 843],
		[168.2, 843],
		[231.8, 843],
		[301.9, 843],
		[133.4, 816],
		[266.6, 816]
	]),
	// heel risers
	...touring([
		[132.8, 1001],
		[267.2, 1001],
		[132.8, 1028],
		[267.2, 1028]
	]),
	// tail hooks
	...touring([
		[164.1, 1410.5],
		[183.2, 1410.5],
		[216.8, 1439.3],
		[235.9, 1439.3]
	]),
	// nose hooks
	...touring([
		[164.2, 425.6],
		[183.5, 425.6],
		[216.5, 452.5],
		[235.8, 452.5]
	])
];

/** 100 mm grid as one path. The outer lines are inset by half a unit so they aren't clipped. */
export const GRID = [
	...[0.5, 100, 200, 300, 399.5].map((x) => `M${x} 0V${SHEET.height}`),
	...Array.from({ length: 18 }, (_, i) => Math.min(Math.max(i * 100, 0.5), SHEET.height - 0.5)).map(
		(y) => `M0 ${y}H${SHEET.width}`
	)
].join('');

/** Distance labels for the grid: down the left edge, then along the top. */
export const GRID_LABELS: { x: number; y: number; mm: number }[] = [
	...Array.from({ length: 18 }, (_, i) => ({ x: 4, y: Math.max(i * 100 - 4, 14), mm: i * 100 })),
	...[100, 200, 300].map((mm) => ({ x: mm + 3, y: 14, mm })),
	{ x: 376, y: 14, mm: 400 }
];
