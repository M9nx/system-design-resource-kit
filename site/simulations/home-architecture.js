/**
 * Roadmap hero: compact Request Flow previews (architecture paths).
 * Teaching rates are for the home page only — see docs/simulations/integration-matrix.md.
 */
const homeArchitectureScenes = [
  {
    label: "One path",
    demand: 120,
    db: 500,
    balancer: false,
    servers: [{ name: "API", cap: 250 }],
    note: "One API handles every request with capacity to spare."
  },
  {
    label: "Scale out",
    demand: 220,
    db: 500,
    balancer: true,
    servers: [{ name: "API A", cap: 140 }, { name: "API B", cap: 140 }],
    note: "The load balancer splits traffic evenly between two API servers."
  },
  {
    label: "DB bottleneck",
    demand: 280,
    db: 180,
    balancer: true,
    servers: [{ name: "API A", cap: 200 }, { name: "API B", cap: 200 }],
    note: "Both APIs have room to spare. The shared database hits its limit."
  }
];

let homeArchitectureStop = null;

function haltHomeArchitecture() {
  homeArchitectureStop?.();
  homeArchitectureStop = null;
}

function connectHomeArchitecture(root) {
  const mount = root.querySelector("[data-flow-hero]");
  if (!mount || !globalThis.RequestFlow) return;
  haltHomeArchitecture();

  mount.innerHTML = `
    <header class="hero-arch-header">
      <h2 id="hero-arch-title">Architecture in motion</h2>
      <button type="button" class="button hero-arch-motion" data-flow-motion hidden>Pause motion</button>
    </header>
    <div class="hero-arch-scenarios" role="group" aria-label="Traffic scenarios">
      ${homeArchitectureScenes.map(scene => `<button type="button" class="button" aria-pressed="false" data-flow-scenario>${scene.label}</button>`).join("")}
    </div>
    <div class="hero-flow-board">
      <svg class="flow-svg is-compact" role="img">
        <g data-flow-wires></g>
        <g data-flow-nodes></g>
        <g data-flow-tokens></g>
        <g data-flow-bursts></g>
      </svg>
    </div>
    <div role="status" aria-atomic="true">
      <dl class="hero-arch-metrics">
        <div><dt>Incoming</dt><dd><strong data-flow-demand></strong> RPS</dd></div>
        <div><dt>Completed</dt><dd><strong data-flow-served></strong> RPS</dd></div>
        <div><dt>Unserved</dt><dd><strong data-flow-excess></strong> RPS</dd></div>
      </dl>
      <p class="hero-arch-status" data-flow-note></p>
    </div>
    <div class="hero-arch-links">
      <a href="#skills/5">Scalability lesson</a>
      <a href="./request-lab.html">Browser request lab</a>
    </div>`;

  const board = mount.querySelector(".hero-flow-board");
  const svg = board.querySelector("svg");
  const wires = svg.querySelector("[data-flow-wires]");
  const nodes = svg.querySelector("[data-flow-nodes]");
  const tokens = svg.querySelector("[data-flow-tokens]");
  const bursts = svg.querySelector("[data-flow-bursts]");
  const buttons = [...mount.querySelectorAll("[data-flow-scenario]")];
  const motion = mount.querySelector("[data-flow-motion]");
  const demand = mount.querySelector("[data-flow-demand]");
  const served = mount.querySelector("[data-flow-served]");
  const excess = mount.querySelector("[data-flow-excess]");
  const note = mount.querySelector("[data-flow-note]");
  const narrow = matchMedia("(max-width: 37rem)");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let index = homeArchitectureScenes.length - 1;
  let paused = false;
  let stopMotion = null;

  function draw() {
    stopMotion?.();
    stopMotion = null;
    const scene = homeArchitectureScenes[index];
    const timelines = [];
    const canAnimate = !reducedMotion.matches && Boolean(globalThis.gsap);
    const live = canAnimate && !paused;
    const box = RequestFlow.sceneBox(scene, true);
    if (narrow.matches) {
      box.width = 440;
      box.height = 166;
      box.half = { w: 40, h: 23 };
      box.inset = 4;
    }
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    const placed = RequestFlow.placeScene(scene, box);
    RequestFlow.drawScene({
      wires, nodes, tokens, bursts, timelines, live,
      half: box.half, inset: box.inset, riders: box.riders, compact: true,
      measureScene: launchState
    }, { ...placed, scene });
    motion.hidden = !canAnimate;
    motion.textContent = paused ? "Play motion" : "Pause motion";
    if (live) stopMotion = RequestFlow.holdMotion(board, timelines);
  }

  function selectScene(sceneIndex) {
    index = sceneIndex;
    const scene = homeArchitectureScenes[index];
    const state = launchState(scene);
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    demand.textContent = scene.demand;
    served.textContent = state.served;
    excess.textContent = state.excess;
    mount.classList.toggle("has-unserved", state.excess > 0);
    note.textContent = scene.note;
    svg.setAttribute("aria-label", scene.balancer
      ? "Clients send requests through a load balancer and two API servers to one shared database."
      : "Clients send requests through one API server to the database.");
    draw();
  }

  buttons.forEach((button, sceneIndex) => {
    button.addEventListener("click", () => selectScene(sceneIndex));
  });
  motion.addEventListener("click", () => {
    paused = !paused;
    draw();
  });
  narrow.addEventListener("change", draw);
  reducedMotion.addEventListener("change", draw);

  homeArchitectureStop = () => {
    stopMotion?.();
    narrow.removeEventListener("change", draw);
    reducedMotion.removeEventListener("change", draw);
  };
  selectScene(index);
}
