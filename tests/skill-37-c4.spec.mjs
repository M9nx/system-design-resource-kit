import { expect, test } from "@playwright/test";

for (const width of [1280, 390]) {
  test(`skill 37 renders its C4 dynamic diagram at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#skills/37");
    const figure = page.locator('#walkthrough [data-skill-diagram="p37-dynamic"]');
    const svg = figure.locator(".sd-scroll > svg.sd-svg");
    await expect(svg).toBeVisible();
    await expect(figure.locator(".sd-kind")).toHaveText("C4 dynamic");
    for (const label of [
      "App",
      "Router",
      "Maps partition key",
      "Key lookup",
      "1. Read Customer 1 orders",
      "2. Look up the customer key",
      "3. Read 1 partition",
      "4. Read all customers' orders",
      "5. Scan all 4 partitions",
      "orders_c1",
      "orders_c2",
      "orders_c3",
      "orders_c4"
    ]) {
      await expect(svg).toContainText(label);
    }

    const layout = await svg.evaluate(element => {
      const svg = element;
      const box = svg.viewBox.baseVal;
      const problems = [];
      const texts = Array.from(svg.querySelectorAll("text"));
      svg.querySelectorAll("[data-diagram-box], [data-diagram-frame]").forEach(group => {
        const rects = group.querySelectorAll("rect");
        const shape = (rects.length ? rects[rects.length - 1] : group.querySelector("path"));
        const bounds = shape.getBBox();
        group.querySelectorAll("text").forEach(text => {
          const b = text.getBBox();
          if (b.x < bounds.x + 2 || b.x + b.width > bounds.x + bounds.width - 2 ||
              b.y < bounds.y || b.y + b.height > bounds.y + bounds.height) {
            problems.push("Outside box: " + text.textContent);
          }
        });
      });
      texts.forEach((text, i) => {
        const b = text.getBBox();
        if (b.x < 0 || b.y < 0 || b.x + b.width > box.width || b.y + b.height > box.height) {
          problems.push("Outside SVG: " + text.textContent);
        }
        texts.slice(i + 1).forEach(other => {
          const c = other.getBBox();
          // SVG text boxes include space above and below the glyphs.
          const bi = b.height * 0.18, ci = c.height * 0.18;
          if (Math.min(b.x + b.width, c.x + c.width) - Math.max(b.x, c.x) > 1 &&
              Math.min(b.y + b.height - bi, c.y + c.height - ci) - Math.max(b.y + bi, c.y + ci) > 1) {
            problems.push("Overlapping labels: " + text.textContent + " / " + other.textContent);
          }
        });
      });
      const scroll = svg.parentElement;
      const figure = svg.closest("figure");
      return {
        problems,
        overflow: getComputedStyle(scroll).overflowX,
        scrolls: scroll.scrollWidth > scroll.clientWidth,
        documentWidth: document.documentElement.scrollWidth,
        figureRight: figure.getBoundingClientRect().right,
        parentRight: figure.parentElement.getBoundingClientRect().right
      };
    });
    expect(layout.problems).toEqual([]);
    expect(layout.overflow).toBe("auto");
    expect(layout.figureRight).toBeLessThanOrEqual(layout.parentRight + 1);
    if (width === 390) {
      expect(layout.scrolls).toBe(true);
      const withoutDiagram = await figure.evaluate(element => {
        const html = element;
        const previous = html.style.display;
        html.style.display = "none";
        const measured = document.documentElement.scrollWidth;
        html.style.display = previous;
        return measured;
      });
      expect(layout.documentWidth).toBeLessThanOrEqual(withoutDiagram);
    }
  });
}
