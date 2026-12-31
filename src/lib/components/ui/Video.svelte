<script lang="ts">
	import type { Video } from '$lib/data/records';

	let { video, autoplay = false }: { video: Video; autoplay?: boolean } = $props();
</script>

<!-- Mounted only on request: nothing from YouTube's player loads with the page. -->
<iframe
	class="aspect-video h-auto w-full bg-black"
	src="https://www.youtube-nocookie.com/embed/{video.id}?rel=0&hl=id{autoplay ? '&autoplay=1' : ''}"
	title={video.title}
	allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
	allowfullscreen
></iframe>
