<script lang="ts">
	import { tick } from 'svelte';
	import Button from '#lib/components/Button.svelte';
	import Board from './Board.svelte';
	import { designs } from './designs.ts';
	import { download, svgFile } from './export.ts';
	import Preview from './Preview.svelte';
	import { views, type View } from './views.ts';

	const BLANK = 'blank';

	/** How the boards in the picker are shown. */
	const layouts: { view: View; name: string }[] = [
		{ view: 'cutout', name: 'snowboard' },
		{ view: 'ascend', name: 'splitboard' }
	];

	let selected = $state(designs[0].id);
	let layout = $state<View>('cutout');
	let fade = $state(true);
	let showWood = $state(true);
	let showHoles = $state(true);
	let showGrid = $state(true);
	let failed = $state<View>();

	// The SVG only exists while a download is being made. The page itself shows canvases.
	let exporting = $state<View>();
	let svg = $state<SVGSVGElement>();

	const design = $derived(designs.find((d) => d.id === selected));
	const name = $derived(design?.name ?? 'Blank template');
	const summary = $derived(
		design?.summary ?? 'The board outline and holes with no artwork, to design on top of.'
	);
	// With no artwork there is nothing to print.
	const shownViews = $derived(design ? views : views.filter((v) => v.id !== 'print'));

	async function save(view: View) {
		if (exporting) return;
		const filename = `splitboard-${selected}-${view}.svg`;
		failed = undefined;
		exporting = view;
		try {
			await tick();
			if (svg) download(await svgFile(svg), filename);
		} catch {
			failed = view;
		} finally {
			exporting = undefined;
		}
	}
</script>

<svelte:head><title>Snowboard Designs · Mini Tools</title></svelte:head>

<header class="head">
	<h1>Snowboard Designs</h1>
	<p>
		Top sheets for a swallowtail splitboard. Each one has to work twice: assembled for the way down,
		and with the halves swapped for the climb.
	</p>
</header>

<div class="picker-head">
	<span aria-hidden="true">design</span>
	<fieldset class="layouts">
		<legend class="sr-only">show designs as</legend>
		{#each layouts as { view, name } (view)}
			<label>
				<input type="radio" name="layout" value={view} bind:group={layout} />
				{name}
			</label>
		{/each}
	</fieldset>
</div>

<fieldset class="picker">
	<legend class="sr-only">design</legend>
	{#each [...designs, undefined] as option (option?.id ?? BLANK)}
		{@const id = option?.id ?? BLANK}
		<label class="option">
			<input type="radio" name="design" value={id} bind:group={selected} />
			<span class="thumb {layout}">
				<Preview design={option} view={layout} label="" {fade} {showWood} />
			</span>
			<span class="name">{option?.name ?? 'Blank template'}</span>
		</label>
	{/each}
</fieldset>

<section aria-labelledby="design-name">
	<div class="bar">
		<div class="title">
			<h2 id="design-name">{name}</h2>
			<p>{summary}</p>
		</div>
		<fieldset class="toggles">
			<legend class="sr-only">show</legend>
			<label><input type="checkbox" bind:checked={fade} disabled={!design} /> tail fade</label>
			<label><input type="checkbox" bind:checked={showWood} /> wood</label>
			<label><input type="checkbox" bind:checked={showHoles} /> template holes</label>
			<label><input type="checkbox" bind:checked={showGrid} /> template grid</label>
		</fieldset>
	</div>

	<div class="views" class:blank={!design}>
		{#each shownViews as view (view.id)}
			<figure class={view.id}>
				<figcaption>
					<strong>{view.name}</strong>
					<span>{view.note}</span>
				</figcaption>
				<div class="paper">
					<Preview
						{design}
						view={view.id}
						label="{name}, {view.name}"
						{fade}
						{showWood}
						{showHoles}
						{showGrid}
					/>
				</div>
				<Button size="sm" onclick={() => save(view.id)} aria-label="Download {view.name} as SVG">
					download svg
				</Button>
				{#if failed === view.id}
					<p class="error" role="alert">couldn't load the wood image. try again.</p>
				{/if}
			</figure>
		{/each}
	</div>
</section>

{#if exporting}
	<div hidden>
		<Board
			{design}
			view={exporting}
			label="{name}, {exporting}"
			{fade}
			{showWood}
			{showHoles}
			{showGrid}
			bind:svg
		/>
	</div>
{/if}

<section class="notes" aria-labelledby="notes">
	<h2 id="notes">dimensions</h2>
	<dl>
		<dt>scale</dt>
		<dd>1 SVG unit is 1 mm, and downloads open at true size.</dd>
		<dt>sheet</dt>
		<dd>400 × 1700 mm. The artwork runs past the board's edge as bleed.</dd>
		<dt>board</dt>
		<dd>1590 mm long, 300 mm at its widest, with 5 mm between the halves.</dd>
		<dt>holes</dt>
		<dd>
			Measured from photos, to about ±3 mm along the board. Check with a ruler before cutting.
		</dd>
	</dl>
</section>

<style>
	.head {
		padding: 96px 0 48px;
		display: flex;
		flex-direction: column;
		gap: 18px;
	}
	h1 {
		font-size: var(--text-screen);
		font-weight: 600;
		letter-spacing: var(--tracking-title);
		text-transform: uppercase;
		line-height: 1.4;
	}
	.head p {
		max-width: 560px;
		font-size: var(--text-content);
		line-height: 1.7;
		color: var(--color-text-tertiary);
	}

	fieldset {
		border: 0;
		margin: 0;
		padding: 0;
		min-width: 0;
	}
	.picker {
		display: grid;
		grid-template-columns: repeat(8, minmax(0, 1fr));
		gap: 8px;
	}
	.picker-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 12px;
		font-size: var(--text-small);
		color: var(--color-text-label);
	}
	.layouts {
		display: flex;
	}
	.layouts label {
		position: relative;
		display: flex;
		align-items: center;
		padding: 6px 12px;
		border: 1px solid var(--color-line-control);
		color: var(--color-text-ui);
		cursor: pointer;
	}
	.layouts label + label {
		margin-left: -1px;
	}
	.layouts input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	.layouts label:has(:checked) {
		z-index: 1;
		border-color: var(--color-accent);
		background: var(--color-accent-tint);
		color: var(--color-accent);
	}
	.layouts label:has(:focus-visible) {
		z-index: 2;
		outline: 1px solid var(--color-accent);
		outline-offset: 2px;
	}
	.option {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
		padding: 12px 8px;
		border: 1px solid var(--color-line);
		text-align: center;
		cursor: pointer;
	}
	.option input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	.option:has(:checked) {
		border-color: var(--color-accent);
		background: var(--color-accent-tint);
	}
	.option:has(:focus-visible) {
		outline: 1px solid var(--color-accent);
		outline-offset: 2px;
	}
	@media (hover: hover) {
		.option:not(:has(:checked)):hover {
			background: var(--color-lift);
		}
	}
	.thumb {
		width: 64px;
		flex-shrink: 0;
		margin-bottom: 4px;
	}
	/* The split sheet is 480 mm wide rather than 400, so this keeps the boards the same size. */
	.thumb.ascend {
		width: 76.8px;
	}
	.name {
		font-size: var(--text-small);
		line-height: 1.4;
		text-transform: lowercase;
		color: var(--color-text-ui);
	}

	.bar {
		display: flex;
		flex-direction: column;
		gap: 16px;
		margin: 56px 0 24px;
	}
	h2 {
		font-size: var(--text-title);
		font-weight: 600;
		text-transform: lowercase;
	}
	.title p {
		color: var(--color-text-tertiary);
	}
	.toggles {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 20px;
		font-size: var(--text-small);
		color: var(--color-text-ui);
	}
	.toggles label {
		display: flex;
		align-items: center;
		gap: 7px;
		cursor: pointer;
	}
	.toggles label:has(:disabled) {
		color: var(--color-text-faint);
		cursor: not-allowed;
	}
	.toggles input {
		margin: 0;
		accent-color: var(--color-accent);
	}

	/* Column widths match the drawings' widths in mm, so every view is at the same scale. */
	.views {
		display: grid;
		grid-template-columns: 400fr 400fr 400fr 480fr;
		/* Keeps the drawings level when only some captions wrap. */
		align-items: end;
		gap: 16px;
	}
	.views.blank {
		grid-template-columns: 400fr 400fr 480fr;
		max-width: 820px;
	}
	figure {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 10px;
		margin: 0;
		min-width: 0;
	}
	figcaption {
		display: flex;
		flex-direction: column;
		font-size: var(--text-small);
		color: var(--color-text-label);
	}
	figcaption strong {
		font-weight: 600;
		color: var(--color-text);
	}
	/* The outline is black and the print sheet is transparent, so both need a light ground. */
	.paper {
		width: 100%;
		background: #e6edf3;
	}
	.print .paper {
		background: #fff;
	}
	.error {
		font-size: var(--text-small);
		color: var(--color-danger);
	}

	.notes {
		margin-top: 72px;
		max-width: 640px;
	}
	dl {
		display: grid;
		grid-template-columns: 72px 1fr;
		gap: 8px 16px;
		margin-top: 12px;
	}
	dt {
		color: var(--color-text-label);
	}
	dd {
		margin: 0;
		color: var(--color-text-secondary);
	}

	@media (max-width: 899px) {
		.picker {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	@media (max-width: 719px) {
		.head {
			padding: 48px 0 40px;
		}
		/* Two to a row, still all at one scale: a row fits a 400 mm and a 480 mm drawing. */
		.views {
			display: flex;
			flex-wrap: wrap;
			gap: 32px 12px;
		}
		figure {
			width: calc((100% - 12px) * 400 / 880);
		}
		figure.ascend {
			width: calc((100% - 12px) * 480 / 880);
		}
		.toggles label,
		.layouts label {
			min-height: 44px;
		}
	}
</style>
