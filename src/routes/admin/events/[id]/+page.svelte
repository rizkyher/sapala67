<script lang="ts">
	import { enhance } from '$app/forms';
	import { askFirst } from '$lib/components/admin/confirm';
	import { Trash2 } from 'lucide-svelte';
	import EventForm from '$lib/components/admin/EventForm.svelte';
	let { data, form } = $props();
</script>

<svelte:head><title>Edit Agenda | Admin SAPALA 67</title></svelte:head>

<div class="mb-6 flex items-start justify-between gap-4">
	<div>
		<a href="/admin/events" class="inline-flex min-h-11 items-center text-sm text-sapala-primary">Semua agenda</a>
		<h1 class="mt-1 font-heading text-2xl font-bold text-sapala-ink">Edit Agenda</h1>
	</div>
	<form method="POST" action="?/delete" use:enhance={askFirst('Hapus agenda ini secara permanen?')}>
		<button class="inline-flex min-h-11 items-center gap-2 rounded-lg border border-sapala-red/30 px-4 py-2 text-sm font-medium text-sapala-red transition-colors hover:bg-sapala-red hover:text-white"><Trash2 class="h-4 w-4" /> Hapus</button>
	</form>
</div>

<div class="max-w-3xl">
	<EventForm values={form?.values ?? data.event} error={form?.error ?? ''} submitLabel="Perbarui" action="?/update" />
</div>
