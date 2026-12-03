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
    note: "A browser request hits one API, then the database. Plenty of headroom at 120 RPS in this model."
  },
  {
    label: "Scale out",
    demand: 220,
    db: 500,
    balancer: true,
    servers: [{ name: "API A", cap: 140 }, { name: "API B", cap: 140 }],
    note: "A load balancer spreads new requests. Combined API capacity can exceed demand before the database caps the path."
  },
  {
    label: "DB bottleneck",
    demand: 280,
    db: 180,
    balancer: true,
    servers: [{ name: "API A", cap: 200 }, { name: "API B", cap: 200 }],
    note: "API copies still have CPU free, but the database limit decides how many requests complete end to end."
  }
];

let homeArchitectureStop = null;

function haltHomeArchitecture() {
  homeArchitectureStop?.();
  homeArchitectureStop = null;
  RequestFlow?.haltAll();
}

function connectHomeArchitecture(root) {
  const mount = root.querySelector("[data-hero-arch]");
  if (!mount || !globalThis.RequestFlow) return;
  haltHomeArchitecture();

  const scenes = document.createElement("div");
  scenes.className = "hero-arch-scenes";
  scenes.setAttribute("role", "tablist");
  scenes.setAttribute("aria-label", "Architecture paths");

  const boardWrap = document.createElement("div");
  boardWrap.className = "hero-flow-board";

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.className = "flow-svg is-compact";
  svg.setAttribute("role", "img");
  const wires = document.createElementNS("http://www.w3.org/2000/svg", "g");
  const nodes = document.createElementNS("http://www.w3.org/2000/svg", "g");
  const tokens = document.createElementNS("http://www.w3.org/2000/svg", "g");
  const bursts = document.createElementNS("http://www.w3.org/2000/svg", "g");
  svg.append(wires, nodes, tokens, bursts);
  boardWrap.append(svg);

  const status = document.createElement("p");
  status.className = "hero-arch-status";
  status.setAttribute("role", "status");

  const links = document.createElement("p");
  links.className = "meta hero-arch-links";
  links.innerHTML = '<a href="#skills/5">Full scalability lesson</a> · <a href="./request-lab.html">Browser request lab</a>';

  mount.replaceChildren(
    document.createElement("p"), // label filled below
    scenes,
    boardWrap,
    status,
    links
  );
  mount.querySelector("p").className = "hero-arch-label";
  mount.querySelector("p").textContent = "Architecture in motion";

  let index = Math.max(0, homeArchitectureScenes.findIndex(scene => scene.label === "DB bottleneck"));
  if (index < 0) index = 0;
  const timelines = [];

  function draw() {
    const scene = homeArchitectureScenes[index];
    timelines.length = 0;
    const live = !RequestFlow.prefersReducedMotion() && Boolean(globalThis.gsap);
    const box = RequestFlow.sceneBox(scene, true);
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    const placed = RequestFlow.placeScene(scene, box);
    RequestFlow.drawScene({
      wires, nodes, tokens, bursts, timelines, live,
      half: box.half, inset: box.inset, riders: box.riders, compact: true
    }, { ...placed, scene });
    status.textContent = scene.note;
    scenes.querySelectorAll("button").forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === index));
      button.setAttribute("aria-selected", String(i === index));
    });
    homeArchitectureStop?.();
    homeArchitectureStop = RequestFlow.holdMotion(mount, timelines);
  }

  homeArchitectureScenes.forEach((scene, sceneIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "button hero-arch-tab";
    button.setAttribute("role", "tab");
    button.id = `hero-arch-tab-${sceneIndex}`;
    button.textContent = scene.label;
    button.addEventListener("click", () => {
      index = sceneIndex;
      draw();
    });
    scenes.append(button);
  });

  draw();
}