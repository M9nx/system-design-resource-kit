(() => {
  "use strict";

  function createViewer() {
    if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return null;

    const dialog = document.createElement("dialog");
    dialog.className = "diagram-viewer";
    dialog.setAttribute("aria-labelledby", "diagram-viewer-title");
    dialog.innerHTML = `
      <header class="diagram-viewer-header">
        <h2 id="diagram-viewer-title"></h2>
        <button type="button" data-diagram-close autofocus>Close</button>
      </header>
      <div class="diagram-viewer-controls" role="group" aria-label="Diagram zoom">
        <button type="button" data-diagram-out>− <span>Zoom out</span></button>
        <button type="button" data-diagram-fit>Fit</button>
        <button type="button" data-diagram-in>+ <span>Zoom in</span></button>
        <output role="status" aria-live="polite">Fit</output>
        <a href="#" data-diagram-file target="_blank" rel="noopener noreferrer">Open image file</a>
      </div>
      <div class="diagram-viewer-frame" tabindex="0" role="region" aria-label="Scrollable diagram">
        <img alt="">
      </div>
      <p class="diagram-viewer-note"></p>
      <p class="diagram-viewer-credits"></p>
    `;

    const query = selector => dialog.querySelector(selector);
    const title = query("h2");
    const img = query("img");
    const viewport = query(".diagram-viewer-frame");
    const note = query(".diagram-viewer-note");
    const credits = query(".diagram-viewer-credits");
    const out = query("[data-diagram-out]");
    const zoomIn = query("[data-diagram-in]");
    const status = query("output");
    const file = query("[data-diagram-file]");
    const close = query("[data-diagram-close]");
    const zoomLevels = [1, 1.5, 2, 3, 4];
    let step = 0;
    let opener;
    let dimensions = [];

    function creditLink(text, url) {
      const link = document.createElement("a");
      link.textContent = text;
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      return link;
    }

    function fitWidth() {
      const [width, height] = dimensions;
      if (!width || !height) return null;
      return Math.min(viewport.clientWidth - 16, (viewport.clientHeight - 16) * width / height);
    }

    function updateZoom(preserveCenter = false) {
      const base = fitWidth();
      if (!base || base <= 0) return;
      const oldWidth = img.getBoundingClientRect().width || base;
      const oldHeight = img.getBoundingClientRect().height || base;
      const h = viewport.clientHeight;
      const w = viewport.clientWidth;
      const centerY = (viewport.scrollTop + h / 2) / Math.max(oldHeight, h);
      const centerX = (viewport.scrollLeft + w / 2) / Math.max(oldWidth, w);
      const width = Math.round(base * zoomLevels[step]);
      img.style.width = width + "px";
      if (preserveCenter) {
        viewport.scrollLeft = Math.max(0, viewport.scrollWidth * centerX - w / 2);
        viewport.scrollTop = Math.max(0, viewport.scrollHeight * centerY - h / 2);
      } else {
        viewport.scrollLeft = viewport.scrollTop = 0;
      }
      out.disabled = step === 0;
      zoomIn.disabled = step === zoomLevels.length - 1;
      status.value = step === 0 ? "Fit" : Math.round(zoomLevels[step] * 100) + "% of fit";
    }

    function changeZoom(delta) {
      step = Math.max(0, Math.min(zoomLevels.length - 1, step + delta));
      updateZoom(true);
    }

    function setImage(asset, name, anchor) {
      opener = anchor;
      step = 0;
      title.textContent = name;
      img.style.width = "";
      img.alt = asset.alt || name;
      note.textContent = asset.caption || "";
      note.hidden = !asset.caption;
      credits.replaceChildren();
      credits.hidden = !asset.creator;
      if (asset.creator) {
        credits.append(asset.creator, " · ", creditLink("Source", asset.source), " · ",
          creditLink(asset.license, asset.licenseUrl));
      }
      dimensions = asset.width && asset.height ? [asset.width, asset.height] : [];
      file.href = img.src = asset.src;
      dialog.showModal();
      if (!dimensions.length && img.complete && img.naturalWidth) {
        dimensions = [img.naturalWidth, img.naturalHeight];
      }
      updateZoom();
    }

    img.addEventListener("load", () => {
      if (!dialog.open || !img.naturalWidth) return;
      dimensions = [img.naturalWidth, img.naturalHeight];
      updateZoom(true);
    });
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      file.href = "#";
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      opener = undefined;
    });
    out.addEventListener("click", () => changeZoom(-1));
    zoomIn.addEventListener("click", () => changeZoom(1));
    query("[data-diagram-fit]").addEventListener("click", () => {
      step = 0;
      updateZoom();
    });
    dialog.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        if (dialog.open) dialog.close();
        return;
      }
      if (event.key === "+" || event.key === "=") changeZoom(1);
      else if (event.key === "-") changeZoom(-1);
      else if (event.key === "0") {
        step = 0;
        updateZoom();
      } else return;
      event.preventDefault();
    });
    window.addEventListener("resize", () => {
      if (dialog.open) updateZoom(true);
    });

    document.body.append(dialog);
    return {
      attach(anchor, asset, name) {
        anchor.setAttribute("aria-haspopup", "dialog");
        anchor.addEventListener("click", event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          setImage(asset, name, anchor);
        });
      },
      close() {
        if (dialog.open) dialog.close();
      }
    };
  }

  globalThis.createDiagramViewer = createViewer;
})();
