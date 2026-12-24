<script lang="ts">
	import { fly } from 'svelte/transition';

	let {
		title,
		subtitle,
		isVisible,
		yOffset
	}: { title: string; subtitle: string; isVisible: boolean; yOffset: number } = $props();
</script>

{#if isVisible}
	<div class="flex flex-col px-5" transition:fly={{ duration: 750, y: yOffset, opacity: 0 }}>
		<h4 class="h4 mb-3 opacity-75">{title}</h4>
		<h2 class="h2">{subtitle}</h2>
	</div>
{/if}
