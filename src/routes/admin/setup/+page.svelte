<script lang="ts">
	import { ShieldCheck } from 'lucide-svelte';
	let { form } = $props();
</script>

<svelte:head><title>Siapkan Admin | SAPALA 67</title></svelte:head>

<main class="flex min-h-screen items-center justify-center px-4 py-10">
	<div class="w-full max-w-sm">
		<div class="mb-6 text-center">
			<img src="/images/emblem-96.webp" alt="SAPALA 67" class="mx-auto mb-3 h-16 w-16 rounded-full" />
			<h1 class="font-heading text-2xl font-bold text-white">Buat Akun Admin</h1>
			<p class="text-sm text-sapala-sky">Penyiapan pertama: buat akun pengelola.</p>
		</div>

		<form method="POST" class="space-y-4 rounded-2xl bg-white p-5 sm:p-6">
			{#if form?.error}
				<p class="rounded-lg border border-sapala-red/30 bg-sapala-red/10 px-3 py-2 text-sm text-sapala-red">{form.error}</p>
			{/if}
			<div>
				<label for="name" class="mb-1.5 block text-sm font-medium text-sapala-ink/70">Nama</label>
			<input id="name" name="name" value={form?.name ?? 'Admin SAPALA 67'} placeholder="Nama pengelola" autocomplete="name" class="min-h-12 w-full rounded-xl border border-sapala-ink/15 px-3 py-2.5 text-base focus:border-sapala-primary focus:outline-none focus:ring-2 focus:ring-sapala-primary/20 sm:text-sm" />
			</div>
			<div>
			<label for="username" class="mb-1.5 block text-sm font-medium text-sapala-ink/70">Email admin</label>
			<input id="username" name="username" type="email" value={form?.username ?? ''} placeholder="nama@contoh.com" autocomplete="username" required class="min-h-12 w-full rounded-xl border border-sapala-ink/15 px-3 py-2.5 text-base focus:border-sapala-primary focus:outline-none focus:ring-2 focus:ring-sapala-primary/20 sm:text-sm" />
			</div>
			<div>
				<label for="password" class="mb-1.5 block text-sm font-medium text-sapala-ink/70">Password (min. 8)</label>
			<input id="password" name="password" type="password" autocomplete="new-password" required class="min-h-12 w-full rounded-xl border border-sapala-ink/15 px-3 py-2.5 text-base focus:border-sapala-primary focus:outline-none focus:ring-2 focus:ring-sapala-primary/20 sm:text-sm" />
			</div>
			<div>
				<label for="confirm" class="mb-1.5 block text-sm font-medium text-sapala-ink/70">Konfirmasi Password</label>
				<input id="confirm" name="confirm" type="password" required class="min-h-12 w-full rounded-xl border border-sapala-ink/15 px-3 py-2.5 text-base focus:border-sapala-primary focus:outline-none focus:ring-2 focus:ring-sapala-primary/20 sm:text-sm" />
			</div>
			<button class="btn-primary w-full justify-center py-2.5"><ShieldCheck class="h-4 w-4" /> Buat & Masuk</button>
		</form>
	</div>
</main>
