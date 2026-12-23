import { describe, expect, it } from 'vitest';
import { designs, FADE_STOPS, FINAL_ID } from './designs.ts';
import { HOLES } from './template.ts';

describe('snowboard designs', () => {
	it('has unique ids and includes the final design', () => {
		const ids = designs.map((d) => d.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect(ids).toContain(FINAL_ID);
	});

	it('only refers to gradients that exist', () => {
		for (const { sheet, left, right, gradients } of designs) {
			for (const { fade } of [...sheet, ...left, ...right]) {
				if (fade !== undefined) expect(gradients[fade]).toBeDefined();
			}
			expect(left).toHaveLength(right.length);
		}
	});

	it('fades from solid to 20%', () => {
		expect(FADE_STOPS[0].opacity).toBe(1);
		expect(FADE_STOPS.at(-1)?.opacity).toBe(0.2);
	});

	it('keeps the same number of holes on each half', () => {
		expect(HOLES).toHaveLength(42);
		expect(HOLES.filter((h) => h.x < 200)).toHaveLength(21);
	});
});
