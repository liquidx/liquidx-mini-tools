<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { page } from '$app/state';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { findTool } from '#lib/tools.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// A tool with its own route has no slug param, so fall back to the route's path.
	const crumb = $derived(findTool(page.params.slug ?? page.route.id?.slice(1) ?? '')?.title);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="shell">
	<SiteHeader {crumb} />
	<main>
		{@render children()}
	</main>
</div>

<style>
	main {
		max-width: var(--container-content);
		margin: 0 auto;
		padding: 0 var(--spacing-gutter) 120px;
	}
	@media (max-width: 719px) {
		main {
			padding: 0 var(--spacing-gutter-mobile) 80px;
		}
	}
</style>
