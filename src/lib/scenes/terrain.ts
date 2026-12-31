import { Camera, Geometry, Mesh, Program, Renderer, Transform, Vec3 } from 'ogl';
import { project, type Bounds } from '$lib/utils/geo';

const KM_PER_DEGREE = 111.32;

type Options = {
	canvas: HTMLCanvasElement;
	src: string;
	bounds: Bounds;
	/** Vertical exaggeration. True scale reads as flat at these distances. */
	lift: number;
	/** Use every nth sample. 2 keeps phones near 20k vertices. */
	step: number;
	fov: number;
	interval: number;
	haze: [number, number, number];
	fog: [number, number];
	/** Depth range over which the foreground falls into shadow, so text on it stays legible. */
	near: [number, number];
	edge: number;
};

export type Terrain = Awaited<ReturnType<typeof createTerrain>>;

async function readHeights(src: string) {
	const response = await fetch(src);
	if (!response.ok) throw new Error(`Terrain ${src}: HTTP ${response.status}`);
	// Heights live in the raw bytes, so colour management must stay out of the decode.
	const bitmap = await createImageBitmap(await response.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
	const canvas = document.createElement('canvas');
	canvas.width = bitmap.width;
	canvas.height = bitmap.height;
	const context = canvas.getContext('2d', { willReadFrequently: true });
	if (!context) throw new Error('2D canvas unavailable');
	context.drawImage(bitmap, 0, 0);
	const { data, width, height } = context.getImageData(0, 0, bitmap.width, bitmap.height);
	bitmap.close();
	const metres = new Float32Array(width * height);
	for (let i = 0; i < metres.length; i++) metres[i] = data[i * 4] * 256 + data[i * 4 + 1];
	return { metres, width, height };
}

function buildMesh({ metres, width, height }: Awaited<ReturnType<typeof readHeights>>, size: [number, number], lift: number, step: number) {
	const cols = Math.floor((width - 1) / step) + 1;
	const rows = Math.floor((height - 1) / step) + 1;
	const at = (c: number, r: number) =>
		metres[Math.min(height - 1, Math.max(0, r * step)) * width + Math.min(width - 1, Math.max(0, c * step))];
	const cell = [(size[0] * step) / (width - 1), (size[1] * step) / (height - 1)];
	const position = new Float32Array(cols * rows * 3);
	const normal = new Float32Array(cols * rows * 3);
	const uv = new Float32Array(cols * rows * 2);
	const elevation = new Float32Array(cols * rows);
	const index = new Uint32Array((cols - 1) * (rows - 1) * 6);

	for (let r = 0, i = 0, t = 0; r < rows; r++) {
		for (let c = 0; c < cols; c++, i++) {
			const h = at(c, r);
			position.set([c * cell[0] - size[0] / 2, (h / 1000) * lift, r * cell[1] - size[1] / 2], i * 3);
			const nx = ((at(c - 1, r) - at(c + 1, r)) / 1000) * (lift / (2 * cell[0]));
			const nz = ((at(c, r - 1) - at(c, r + 1)) / 1000) * (lift / (2 * cell[1]));
			const length = Math.hypot(nx, 1, nz);
			normal.set([nx / length, 1 / length, nz / length], i * 3);
			uv.set([c / (cols - 1), r / (rows - 1)], i * 2);
			elevation[i] = h;
			if (c < cols - 1 && r < rows - 1) {
				index.set([i, i + cols, i + 1, i + 1, i + cols, i + cols + 1], t);
				t += 6;
			}
		}
	}
	return { position, normal, uv, elevation, index };
}

const vertex = /* glsl */ `#version 300 es
in vec3 position; in vec3 normal; in vec2 uv; in float elevation;
uniform mat4 modelViewMatrix, projectionMatrix;
out vec3 vNormal; out vec2 vUv; out float vHeight; out float vDepth;
void main() {
	vec4 view = modelViewMatrix * vec4(position, 1.0);
	vNormal = normal; vUv = uv; vHeight = elevation; vDepth = -view.z;
	gl_Position = projectionMatrix * view;
}`;

const fragment = /* glsl */ `#version 300 es
precision highp float;
in vec3 vNormal; in vec2 vUv; in float vHeight; in float vDepth;
uniform float uInterval, uSweep, uEdge;
uniform vec2 uFog, uNear;
uniform vec3 uHaze, uSun;
out vec4 color;
const vec3 FOREST = vec3(.050, .077, .058);
const vec3 PINE = vec3(.204, .275, .216);
const vec3 SAND = vec3(.773, .643, .467);
const vec3 CREAM = vec3(.929, .914, .875);
const vec3 SIGNAL = vec3(.847, .459, .239);
float contour(float v, float width) {
	float d = abs(fract(v - .5) - .5) / fwidth(v);
	return 1. - smoothstep(width - .5, width + .5, d);
}
void main() {
	float light = max(dot(normalize(vNormal), uSun), 0.);
	vec3 c = mix(FOREST * .7, PINE * .85, smoothstep(.05, .7, light));
	c = mix(c, SAND, pow(smoothstep(.45, 1., light), 1.6) * .8);
	float open = smoothstep(uNear.x, uNear.y, vDepth);
	c *= mix(.45, 1., open);
	float level = vHeight / uInterval;
	float room = 1. - smoothstep(.3, .75, fwidth(level));
	float ink = max(contour(level, .55) * .22, contour(level / 5., .9) * .5);
	c = mix(c, CREAM, ink * room * mix(.4, 1., open));
	float climb = 1. - smoothstep(1., 2.4, abs(vHeight - uSweep) / fwidth(vHeight));
	c = mix(c, SIGNAL, climb);
	c = mix(c, uHaze, smoothstep(uFog.x, uFog.y, vDepth) * .92);
	vec2 rim = min(vUv, 1. - vUv);
	float a = smoothstep(0., uEdge, min(rim.x, rim.y));
	color = vec4(c * a, a);
}`;

/** Real elevation data as a lit, contoured surface. X runs east, Z runs south, units are kilometres. */
export async function createTerrain(options: Options) {
	const { canvas, src, bounds, lift, step, fov, interval, haze, fog, near, edge } = options;
	const heights = await readHeights(src);
	const renderer = new Renderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, dpr: Math.min(devicePixelRatio, 1.75) });
	const { gl } = renderer;
	if (!renderer.isWebgl2) throw new Error('WebGL2 unavailable');
	gl.clearColor(0, 0, 0, 0);

	const middle = ((bounds[0] + bounds[1]) / 2) * (Math.PI / 180);
	const size: [number, number] = [
		(bounds[3] - bounds[2]) * KM_PER_DEGREE * Math.cos(middle),
		(bounds[0] - bounds[1]) * KM_PER_DEGREE
	];
	const data = buildMesh(heights, size, lift, step);
	const geometry = new Geometry(gl, {
		position: { size: 3, data: data.position },
		normal: { size: 3, data: data.normal },
		uv: { size: 2, data: data.uv },
		elevation: { size: 1, data: data.elevation },
		index: { data: data.index }
	});
	const uniforms = {
		uInterval: { value: interval },
		uSweep: { value: -100 },
		uEdge: { value: edge },
		uFog: { value: fog },
		uNear: { value: near },
		uHaze: { value: haze },
		uSun: { value: new Vec3(0.86, 0.36, 0.34).normalize() }
	};
	const program = new Program(gl, { vertex, fragment, uniforms, cullFace: false, transparent: true });
	program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
	const scene = new Transform();
	new Mesh(gl, { geometry, program }).setParent(scene);
	const camera = new Camera(gl, { fov, near: 0.1, far: 400 });

	return {
		camera,
		uniforms,
		size,
		resize(width: number, height: number, verticalFov = fov) {
			renderer.setSize(width, height);
			camera.perspective({ aspect: width / height, fov: verticalFov });
		},
		/** World position of a coordinate, resting on the ground. */
		place(lat: number, lon: number) {
			const [u, v] = project(lat, lon, bounds);
			const column = Math.round(u * (heights.width - 1));
			const row = Math.round(v * (heights.height - 1));
			return new Vec3((u - 0.5) * size[0], (heights.metres[row * heights.width + column] / 1000) * lift, (v - 0.5) * size[1]);
		},
		render: () => renderer.render({ scene, camera }),
		destroy: () => gl.getExtension('WEBGL_lose_context')?.loseContext()
	};
}

/** Calls frame(seconds) only while the element is on screen and the tab is visible. */
export function whileVisible(node: Element, frame: (time: number) => void) {
	let id = 0;
	let seen = false;
	const tick = (now: number) => {
		id = requestAnimationFrame(tick);
		frame(now / 1000);
	};
	const update = () => {
		cancelAnimationFrame(id);
		if (seen && !document.hidden) id = requestAnimationFrame(tick);
	};
	const observer = new IntersectionObserver(([entry]) => {
		seen = entry.isIntersecting;
		update();
	});
	observer.observe(node);
	document.addEventListener('visibilitychange', update);
	return () => {
		cancelAnimationFrame(id);
		observer.disconnect();
		document.removeEventListener('visibilitychange', update);
	};
}
