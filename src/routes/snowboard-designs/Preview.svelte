<!--
	On-screen drawing of the board. It is painted once into a canvas: a page full of live SVGs
	with blend modes, clip paths and a large photo is too much for phones to composite reliably.
	Board.svelte is the SVG version, used for downloads.
-->
<script lang="ts" module>
	import wood from './wood.jpg';

	let woodImage: Promise<HTMLImageElement> | undefined;

	/** One decoded copy of the wood, shared by every preview. */
	function loadWood() {
		woodImage ??= new Promise((resolve, reject) => {
			const image = new Image();
			image.onload = () => resolve(image);
			image.onerror = () => {
				woodImage = undefined;
				reject(new Error('Could not load the wood image'));
			};
			image.src = wood;
		});
		return woodImage;
	}
</script>

<script lang="ts">
	import { on } from 'svelte/events';
	import type { Design } from './designs.ts';
	import { draw, viewWidth } from './draw.ts';
	import { SHEET } from './template.ts';
	import type { View } from './views.ts';

	type Props = {
		design?: Design;
		view: View;
		/** Leave empty when the drawing is decorative. */
		label: string;
		fade?: boolean;
		showWood?: boolean;
		showHoles?: boolean;
		showGrid?: boolean;
	};

	let {
		design,
		view,
		label,
		fade = true,
		showWood = true,
		showHoles = true,
		showGrid = true
	}: Props = $props();

	let canvas: HTMLCanvasElement;
	let cssWidth = $state(0);
	let pixelRatio = $state(1);
	// Bumped when the browser may have thrown the canvas's pixels away.
	let repaints = $state(0);

	const width = $derived(viewWidth(view));

	$effect(() => on(canvas, 'contextrestored', () => repaints++));

	$effect(() => {
		void repaints;
		if (!cssWidth) return;
		const pixelWidth = Math.round(cssWidth * Math.min(pixelRatio, 3));
		const pixelHeight = Math.round((pixelWidth * SHEET.height) / width);
		const drawing = { design, view, fade, showHoles, showGrid };
		let stale = false;

		const paint = (image?: HTMLImageElement) => {
			// This keeps the drawing on the CPU. Some phone GPUs (seen on a Nothing Phone 3a) drop
			// whole shapes when they are clipped and multiplied over the wood.
			const ctx = canvas.getContext('2d', { willReadFrequently: true });
			if (stale || !ctx) return;
			// Setting the size clears the canvas, so do it in the same step as drawing.
			if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
			if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
			draw(ctx, { ...drawing, wood: image });
		};

		if (showWood && view !== 'print') {
			loadWood().then(paint, () => paint());
		} else {
			paint();
		}
		return () => {
			stale = true;
		};
	});
</script>

<svelte:window bind:devicePixelRatio={pixelRatio} onpageshow={() => repaints++} />
<svelte:document onvisibilitychange={() => document.hidden || repaints++} />

<div bind:clientWidth={cssWidth}>
	<canvas
		bind:this={canvas}
		style:aspect-ratio="{width} / {SHEET.height}"
		role={label ? 'img' : undefined}
		aria-label={label || undefined}
		aria-hidden={label ? undefined : 'true'}
	></canvas>
</div>

<style>
	div {
		width: 100%;
	}
	canvas {
		display: block;
		width: 100%;
	}
</style>
