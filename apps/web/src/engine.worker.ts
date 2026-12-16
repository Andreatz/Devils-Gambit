// One instance per tab. The same Rust table handles messages here and on the server.
interface Engine {
  memory: WebAssembly.Memory;
  reserve(length: number): number;
  run(ms: number, seed: number): number;
  output(): number;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();
let engine: Engine;
let clock: ReturnType<typeof setInterval> | undefined;

function run(ms: number, seed = 0): void {
  const size = engine.run(ms, seed);
  if (!size) return;
  const bytes = new Uint8Array(engine.memory.buffer, engine.output(), size);
  for (const msg of JSON.parse(decoder.decode(bytes))) {
    if (msg.results) clearInterval(clock);
    self.postMessage(msg);
  }
}

function startClock(): void {
  clearInterval(clock);
  let last = performance.now();
  clock = setInterval(() => {
    const now = performance.now();
    run(Math.max(1, Math.round(now - last)));
    last = now;
  }, 250);
}

self.onmessage = async ({ data }: MessageEvent) => {
  try {
    if (data.type === 'init') {
      const response = await fetch(data.url);
      if (!response.ok) throw new Error(response.statusText);
      const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), {});
      engine = instance.exports as unknown as Engine;
      self.postMessage({ type: 'ready' });
      return;
    }
    const input = encoder.encode(JSON.stringify(data));
    const offset = engine.reserve(input.length);
    new Uint8Array(engine.memory.buffer, offset, input.length).set(input);
    if (data.type === 'start') startClock();
    if (data.type === 'stop') clearInterval(clock);
    run(0, data.type === 'start' ? crypto.getRandomValues(new Uint32Array(1))[0] : 0);
  } catch (error) {
    console.error(error);
    self.postMessage({ type: 'failed' });
  }
};
