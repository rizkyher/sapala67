/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			colors: {
				forest: '#101812',
				pine: '#344637',
				moss: '#818B70',
				cream: '#EDE9DF',
				sand: '#C5A477',
				signal: '#D8753D',
				// Admin panel names, mapped onto the public palette.
				sapala: {
					sky: '#B9C0A8',
					skysoft: '#DDE1D1',
					primary: '#344637',
					deep: '#26352A',
					ink: '#101812',
					inkdeep: '#101812',
					clay: '#8F4419',
					red: '#A3301A',
					ember: '#842512',
					cream: '#EDE9DF',
					parchment: '#EDE9DF'
				}
			},
			fontFamily: {
				heading: ['Sofia Sans Extra Condensed Variable', 'Arial Narrow', 'sans-serif'],
				body: ['Sofia Sans Variable', 'system-ui', 'sans-serif'],
				mono: ['Sometype Mono Variable', 'ui-monospace', 'monospace']
			},
			borderRadius: { lg: '3px', xl: '3px', '2xl': '4px' },
			boxShadow: {
				emblem: 'none',
				card: 'none',
				lift: 'none'
			}
		}
	},
	plugins: []
};
