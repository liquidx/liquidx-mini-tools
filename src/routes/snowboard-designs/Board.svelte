<!--
	One drawing of the board, as a single self-contained SVG in millimetres, for downloads.
	The page shows Preview.svelte instead, which draws the same thing in draw.ts.
	print = artwork only · template = artwork over wood with outline, holes and grid ·
	cutout = trimmed to the board · ascend = halves swapped for climbing.
	Leave `design` out for the blank template.
-->
<script lang="ts">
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
	import wood from './wood.jpg';

	type Props = {
		design?: Design;
		view: View;
		label: string;
		fade?: boolean;
		showWood?: boolean;
		showHoles?: boolean;
		showGrid?: boolean;
		svg?: SVGSVGElement;
	};

	let {
		design,
		view,
		label,
		fade = true,
		showWood = true,
		showHoles = true,
		showGrid = true,
		svg = $bindable()
	}: Props = $props();

	const uid = $props.id();
	const sides: Side[] = ['left', 'right'];

	const width = $derived(view === 'ascend' ? ASCEND_WIDTH : SHEET.width);
</script>

{#snippet shapes(list: Shape[], color: string)}
	{#each list as shape, i (i)}
		<path
			d={shape.d}
			fill={fade && shape.fade !== undefined ? `url(#${uid}-fade${shape.fade})` : color}
			fill-opacity={fade ? shape.opacity : undefined}
		/>
	{/each}
{/snippet}

{#snippet woodImage(clip?: string)}
	<image
		href={wood}
		width={SHEET.width}
		height={SHEET.height}
		preserveAspectRatio="none"
		clip-path={clip}
	/>
{/snippet}

{#snippet half(side: Side)}
	{@const clip = `url(#${uid}-${side})`}
	{#if showWood}{@render woodImage(clip)}{/if}
	<g clip-path={clip} style="mix-blend-mode: multiply">
		{#if design}
			{@render shapes(design[side], design.color)}
		{/if}
	</g>
	<path d={BORDER[side]} fill="none" stroke="#000" />
{/snippet}

<svg
	bind:this={svg}
	xmlns="http://www.w3.org/2000/svg"
	viewBox="0 0 {width} {SHEET.height}"
	role="img"
	aria-label={label}
>
	<defs>
		{#each sides as side (side)}
			<clipPath id="{uid}-{side}"><path d={HALF[side]} /></clipPath>
		{/each}
		{#if design && fade}
			{#each design.gradients as gradient, i (i)}
				<linearGradient id="{uid}-fade{i}" gradientUnits="userSpaceOnUse" {...gradient}>
					{#each FADE_STOPS as stop (stop.offset)}
						<stop offset={stop.offset} stop-color={design.color} stop-opacity={stop.opacity} />
					{/each}
				</linearGradient>
			{/each}
		{/if}
	</defs>

	{#if view === 'cutout'}
		{#each sides as side (side)}{@render half(side)}{/each}
	{:else if view === 'ascend'}
		{#each sides as side (side)}
			<g transform="translate({ASCEND_SHIFT[side]})">{@render half(side)}</g>
		{/each}
	{:else}
		{#if view === 'template' && showWood}{@render woodImage()}{/if}
		{#if design}
			<g style:mix-blend-mode={view === 'template' ? 'multiply' : undefined}>
				{@render shapes(design.sheet, design.color)}
			</g>
		{/if}
		{#if view === 'template'}
			{#if showGrid}
				<path d={GRID} fill="none" stroke="#e00020" stroke-width="0.6" />
				{#each GRID_LABELS as { x, y, mm } (`${x},${y}`)}
					<text {x} {y} font-family="Arial, sans-serif" font-size="12" fill="#e00020">{mm}</text>
				{/each}
			{/if}
			{#each sides as side (side)}
				<path d={BORDER[side]} fill="none" stroke="#fff" stroke-width="3" />
				<path d={BORDER[side]} fill="none" stroke="#000" />
			{/each}
			{#if showHoles}
				{#each HOLES as hole (`${hole.x},${hole.y}`)}
					{@const stroke = hole.kind === 'insert' ? '#0050c8' : '#5b5b5b'}
					<circle cx={hole.x} cy={hole.y} r="5" fill="#fff" {stroke} stroke-width="1.5" />
					<path
						d="M{hole.x - 2} {hole.y}h4M{hole.x} {hole.y - 2}v4"
						fill="none"
						{stroke}
						stroke-width="0.6"
					/>
				{/each}
			{/if}
		{/if}
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
		isolation: isolate;
	}
</style>
