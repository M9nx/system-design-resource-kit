/**
 * Scroll-linked phase progress on the home roadmap (#roadmap).
 */
let roadmapJourneyStop = null;

function haltRoadmapJourney() {
  roadmapJourneyStop?.();
  roadmapJourneyStop = null;
}

function connectRoadmapJourney(root) {
  const layout = root.querySelector("[data-roadmap-journey]");
  if (!layout) return;
  haltRoadmapJourney();

  const nav = layout.querySelector(".journey-nav");
  const track = layout.querySelector(".journey-track");
  const fill = layout.querySelector(".journey-line-fill");
  const status = layout.querySelector(".journey-scroll-status");
  const stops = [...layout.querySelectorAll(".journey-stop")];
  const navLinks = [...nav.querySelectorAll("a")];
  if (!stops.length) return;

  let activeIndex = 0;

  const setActive = index => {
    if (index === activeIndex || index < 0 || index >= stops.length) return;
    activeIndex = index;
    stops.forEach((stop, i) => stop.classList.toggle("is-active", i === index));
    navLinks.forEach((link, i) => {
      link.classList.toggle("is-active", i === index);
      if (i === index) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });
    if (status) {
      status.textContent = `Phase ${index}: ${stops[index].dataset.title || ""}`;
    }
  };

  const updateProgress = () => {
    if (!fill || !track) return;
    const rect = track.getBoundingClientRect();
    const viewHeight = window.innerHeight || 1;
    const traveled = Math.min(rect.height, Math.max(0, viewHeight * 0.35 - rect.top));
    const ratio = Math.max(0, Math.min(1, traveled / Math.max(rect.height, 1)));
    fill.style.transform = `scaleY(${ratio})`;
  };

  const observer = new IntersectionObserver(
    entries => {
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
  updateProgress();
  setActive(0);

  roadmapJourneyStop = () => {
    observer.disconnect();
    window.removeEventListener("scroll", onScroll);
  };
}