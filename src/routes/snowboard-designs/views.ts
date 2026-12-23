export type View = 'print' | 'template' | 'cutout' | 'ascend';

export const views: { id: View; name: string; note: string }[] = [
	{ id: 'print', name: 'print sheet', note: 'artwork only, with bleed' },
	{ id: 'template', name: 'template', note: 'outline, holes and 100 mm grid' },
	{ id: 'cutout', name: 'cut out', note: 'assembled, going down' },
	{ id: 'ascend', name: 'ascend mode', note: 'halves swapped, going up' }
];
