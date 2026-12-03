/**
 * Scroll-linked phase progress on the home roadmap (#roadmap).
 * Vertical spine with a horizontal fork into each phase card.
 */
const journeyNS = "http://www.w3.org/2000/svg";
const SPINE_X = 20;
let roadmapJourneyStop = null;

function haltRoadmapJourney() {
  roadmapJourneyStop?.();
  roadmapJourneyStop = null;
}

function journeyEl(name, attrs) {
  const element = document.createElementNS(journeyNS, name);
  Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}

function connectRoadmapJourney(root) {
  const layout = root.querySelector("[data-roadmap-journey]");
  if (!layout) return;
  haltRoadmapJourney();

  const column = layout.querySelector(".journey-track-column");
  const nav = layout.querySelector(".journey-nav");
  const track = layout.querySelector(".journey-track");
  const spine = layout.querySelector("[data-journey-spine]");
  const svg = spine?.querySelector(".journey-spine-svg");
  const status = root.querySelector(".journey-scroll-status");
  const stops = [...layout.querySelectorAll(".journey-stop")];
  const navLinks = [...nav.querySelectorAll("a")];
  if (!stops.length || !svg || !column) return;

  const reducedMotion = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
  let activeIndex = 0;
  let anchors = [];
  let pulseTween = null;

  const pulseActiveNode = () => {
    pulseTween?.kill();
    globalThis.gsap?.killTweensOf(".journey-spine-node.is-active");
    const node = svg.querySelector(".journey-spine-node.is-active");
    if (reducedMotion || !globalThis.gsap || !node) return;
    pulseTween = globalThis.gsap.to(node, {
      attr: { r: 9 },
      duration: 0.85,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });
  };

  const setActive = index => {
    if (index === activeIndex || index < 0 || index >= stops.length) return;
    activeIndex = index;
    stops.forEach((stop, i) => {
      stop.classList.toggle("is-reached", i <= index);
      stop.classList.toggle("is-active", i === index);
    });
    navLinks.forEach((link, i) => {
      link.classList.toggle("is-active", i === index);
      if (i === index) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });
    if (status) {
      status.textContent = `Phase ${index}: ${stops[index].dataset.title || ""}`;
    }
    svg.querySelectorAll(".journey-spine-node").forEach((node, i) => {
      node.classList.toggle("is-reached", i <= index);
      node.classList.toggle("is-active", i === index);
      node.setAttribute("r", String(i === index ? 8 : (stops[i].classList.contains("is-done") ? 7 : 6)));
    });
    svg.querySelectorAll(".journey-spine-fork").forEach((fork, i) => {
      fork.classList.toggle("is-reached", i <= index);
      fork.classList.toggle("is-active", i === index);
    });
    pulseActiveNode();
  };

  const lastCompletedIndex = () => {
    let last = -1;
    stops.forEach((stop, i) => {
      if (stop.classList.contains("is-done")) last = i;
    });
    return last;
  };

  const yAlongScroll = ratio => {
    if (anchors.length < 2) return anchors[0]?.y ?? 0;
    return anchors[0].y + ratio * (anchors[anchors.length - 1].y - anchors[0].y);
  };

  const nearestStopIndex = y => {
    let index = 0;
    let distance = Infinity;
    anchors.forEach((point, i) => {
      const gap = Math.abs(point.y - y);
      if (gap < distance) {
        distance = gap;
        index = i;
      }
    });
    return index;
  };

  const measureAnchors = () => {
    const trackLeft = track.offsetLeft;
    return stops.map(stop => {
      const card = stop.querySelector(".journey-card") || stop;
      const y = stop.offsetTop + stop.offsetHeight / 2;
      const forkX = trackLeft + stop.offsetLeft;
      return { y, forkX };
    });
  };

  const layoutSpine = () => {
    pulseTween?.kill();
    const width = column.offsetWidth;
    const height = track.offsetHeight;
    anchors = measureAnchors();
    if (spine) {
      spine.style.width = `${width}px`;
      spine.style.height = `${height}px`;
    }
    svg.replaceChildren();
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("width", String(width));
    svg.setAttribute("height", String(height));

    if (!anchors.length) return;

    const y0 = anchors[0].y;
    const yEnd = anchors[anchors.length - 1].y;
    svg.append(journeyEl("line", {
      x1: SPINE_X,
      y1: y0,
      x2: SPINE_X,
      y2: yEnd,
      class: "journey-spine-wire"
    }));

    const doneThrough = lastCompletedIndex();
    if (doneThrough >= 0) {
      svg.append(journeyEl("line", {
        x1: SPINE_X,
        y1: y0,
        x2: SPINE_X,
        y2: anchors[doneThrough].y,
        class: "journey-spine-wire is-done"
      }));
    }

    stops.forEach((stop, i) => {
      const { y, forkX } = anchors[i];
      const forkDone = stop.classList.contains("is-done");
      if (forkX > SPINE_X + 2) {
        svg.append(journeyEl("line", {
          x1: SPINE_X,
          y1: y,
          x2: forkX,
          y2: y,
          class: "journey-spine-fork"
            + (forkDone ? " is-done" : "")
            + (i <= activeIndex ? " is-reached" : "")
            + (i === activeIndex ? " is-active" : "")
        }));
      }
      svg.append(journeyEl("circle", {
        cx: SPINE_X,
        cy: y,
        r: i === activeIndex ? 8 : (stop.classList.contains("is-done") ? 7 : 6),
        class: "journey-spine-node"
          + (stop.classList.contains("is-done") ? " is-done" : "")
          + (stop.classList.contains("is-next") ? " is-next" : "")
          + (i <= activeIndex ? " is-reached" : "")
          + (i === activeIndex ? " is-active" : "")
      }));
    });
    pulseActiveNode();
  };

  const updateProgress = () => {
    if (!track || !anchors.length) return;
    const rect = track.getBoundingClientRect();
    const viewHeight = window.innerHeight || 1;
    const traveled = Math.min(rect.height, Math.max(0, viewHeight * 0.38 - rect.top));
    const ratio = Math.max(0, Math.min(1, traveled / Math.max(rect.height, 1)));
    const scrollY = yAlongScroll(ratio);
    const index = nearestStopIndex(scrollY);
    if (index !== activeIndex) setActive(index);
  };

  const observer = new IntersectionObserver(
    entries => {
      if (!reducedMotion) return;
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) {
        const index = stops.indexOf(visible.target);
        if (index >= 0) setActive(index);
      }
    },
    { root: null, rootMargin: "-22% 0px -55% 0px", threshold: [0, 0.15, 0.4, 0.65] }
  );
  stops.forEach(stop => observer.observe(stop));

  const onScroll = () => updateProgress();
  window.addEventListener("scroll", onScroll, { passive: true });

  const resizeObserver = new ResizeObserver(() => {
    layoutSpine();
    updateProgress();
  });
  resizeObserver.observe(column);
  resizeObserver.observe(track);

  layoutSpine();
  activeIndex = -1;
  setActive(0);
  updateProgress();

  roadmapJourneyStop = () => {
    observer.disconnect();
    resizeObserver.disconnect();
    window.removeEventListener("scroll", onScroll);
    pulseTween?.kill();
  };
}