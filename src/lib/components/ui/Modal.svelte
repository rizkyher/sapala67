<script lang="ts">
	import type { Snippet } from 'svelte';
	import { X } from 'lucide-svelte';

	type Props = {
		open: boolean;
		label: string;
		tone?: 'forest' | 'pine' | 'cream' | 'sand';
		full?: boolean;
		onkeydown?: (event: KeyboardEvent) => void;
		children: Snippet;
	};
	let { open = $bindable(), label, tone = 'forest', full = false, onkeydown, children }: Props = $props();
	let dialog: HTMLDialogElement;

	// A native modal dialog brings the focus trap, Escape, and focus return with it.
	$effect(() => {
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	});
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
	bind:this={dialog}
	class:full
	data-tone={tone}
	data-lenis-prevent
	aria-label={label}
	onclose={() => (open = false)}
	onclick={(event) => event.target === dialog && (open = false)}
	{onkeydown}
>
	{#if open}
		<button type="button" class="close" onclick={() => (open = false)} aria-label="Tutup"><X size={22} aria-hidden="true" /></button>
		<div class="body">{@render children()}</div>
	{/if}
</dialog>

<style>
	dialog {
		width: min(64rem, calc(100vw - 2rem));
		max-height: calc(100dvh - 2rem);
		margin: auto;
		padding: 0;
		overflow: auto;
		overscroll-behavior: contain;
		opacity: 0;
		transform: translateY(2rem);
		transition:
			opacity 0.35s,
			transform 0.5s var(--ease-out),
			overlay 0.35s allow-discrete,
			display 0.35s allow-discrete;
	}
	dialog.full {
		width: 100vw;
		height: 100dvh;
		max-height: none;
	}
	.full .body {
		height: 100%;
	}
	dialog[open] {
		opacity: 1;
		transform: none;
	}
	dialog::backdrop {
		background: rgb(8 12 9 / 0.82);
	}
	@starting-style {
		dialog[open] {
			opacity: 0;
			transform: translateY(2rem);
		}
	}
	.close {
		position: sticky;
		top: 0.75rem;
		z-index: 3;
		display: grid;
		width: 2.75rem;
		height: 2.75rem;
		margin: 0.75rem 0.75rem -3.5rem auto;
		place-items: center;
		border-radius: 2px;
		background: var(--bg);
		color: var(--fg);
	}
	.close:hover {
		background: var(--fg);
		color: var(--bg);
	}
	:global(html:has(dialog[open])) {
		overflow: hidden;
	}
</style>
