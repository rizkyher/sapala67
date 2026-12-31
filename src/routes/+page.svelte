<script lang="ts">
	import Agenda from '$lib/components/chapters/Agenda.svelte';
	import Atlas from '$lib/components/chapters/Atlas.svelte';
	import Hero from '$lib/components/chapters/Hero.svelte';
	import Join from '$lib/components/chapters/Join.svelte';
	import Journal from '$lib/components/chapters/Journal.svelte';
	import Journey from '$lib/components/chapters/Journey.svelte';
	import Legacy from '$lib/components/chapters/Legacy.svelte';
	import Origin from '$lib/components/chapters/Origin.svelte';
	import Wild from '$lib/components/chapters/Wild.svelte';
	import Altimeter from '$lib/components/layout/Altimeter.svelte';
	import Preloader from '$lib/components/layout/Preloader.svelte';
	import Seo from '$lib/components/ui/Seo.svelte';
	import { siteData } from '$lib/data/site';

	let { data, form } = $props();

	const schema = {
		'@type': 'Organization',
		name: siteData.fullName,
		alternateName: siteData.name,
		slogan: siteData.motto,
		url: siteData.url,
		logo: `${siteData.url}/logo.png`,
		foundingDate: siteData.foundedOn,
		founder: { '@type': 'Person', name: siteData.founder },
		address: {
			'@type': 'PostalAddress',
			streetAddress: 'Jln. Benda-Nagarasari No. 15, Cipedes',
			addressLocality: 'Tasikmalaya',
			addressRegion: 'Jawa Barat',
			postalCode: '46132',
			addressCountry: 'ID'
		},
		sameAs: Object.values(siteData.social)
	};
</script>

<Seo title="SAPALA 67, Santri Pecinta Alam Tasikmalaya" description={siteData.description} {schema} />

<Preloader />
<Altimeter />
<Hero />
<Origin />
<Journey />
<Atlas />
<Legacy />
<Wild items={data.gallery} limit={10} mark="05 Hidup di Alam" />
<Agenda items={data.events} limit={4} mark="06 Agenda" />
<Journal items={data.articles} mark="07 Jurnal Lapangan" />
<Join result={form?.contact} />
