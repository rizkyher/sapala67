export const ambient = $state({ on: false });

let context: AudioContext | undefined;
let volume: GainNode | undefined;

/** Wind through a ridge, synthesised so there is no audio file to download. */
function start() {
	context = new AudioContext();
	const seconds = 6;
	const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
	const samples = buffer.getChannelData(0);
	let last = 0;
	for (let i = 0; i < samples.length; i++) {
		last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
		// The ends fade out so the loop has no click.
		samples[i] = last * 3.5 * Math.min(1, i / 9000, (samples.length - i) / 9000);
	}
	volume = new GainNode(context, { gain: 0 });
	volume.connect(context.destination);
	for (const [frequency, sway, rate] of [
		[320, 180, 0.07],
		[900, 420, 0.043]
	]) {
		const source = new AudioBufferSourceNode(context, { buffer, loop: true, playbackRate: frequency > 500 ? 1.31 : 1 });
		const filter = new BiquadFilterNode(context, { type: 'bandpass', frequency, Q: 0.7 });
		const gust = new OscillatorNode(context, { frequency: rate });
		const depth = new GainNode(context, { gain: sway });
		gust.connect(depth).connect(filter.frequency);
		source.connect(filter).connect(volume);
		source.start();
		gust.start();
	}
}

export async function toggleAmbient() {
	ambient.on = !ambient.on;
	if (!context) start();
	if (!context || !volume) return;
	if (ambient.on) await context.resume();
	volume.gain.setTargetAtTime(ambient.on ? 0.35 : 0, context.currentTime, 0.6);
}
