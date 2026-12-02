const fundamentalLabs = {
  6: {
    title: "Drain a burst of requests",
    description: "All requests arrive at time zero. Workers take one job at a time. Job duration stays fixed, so changes in wait come from the queue.",
    fields: [
      { key: "jobs", label: "Requests in the burst", value: 12, min: 1, max: 60 },
      { key: "workers", label: "Workers", value: 3, min: 1, max: 12 },
      { key: "duration", label: "Work per request (ms)", value: 100, min: 1, max: 1000 }
    ],
    measure: ({ jobs, workers, duration }) => {
      const burst = workerBurst(jobs, workers, duration);
      const interval = Math.ceil(burst.waves / 8);
      const bars = [["0 ms", 0]];
      for (let wave = interval; wave < burst.waves; wave += interval) {
        bars.push([wave * duration + " ms", wave * workers]);
      }
      bars.push([burst.duration + " ms", jobs]);
      return {
        chart: "Requests completed by each time",
        unit: "requests",
        scale: jobs,
        bars,
        stats: [["Burst duration", burst.duration, "ms"], ["p95 latency", burst.p95, "ms"], ["Average throughput", burst.completionsPerSecond, "requests/s"]],
        status: "The first requests finish at " + duration + " ms. The last finish at " + burst.duration + " ms."
      };
    }
  },
  7: {
    title: "Measure an incident three ways",
    description: "These are separate observed samples. Changing one column describes a different measurement, so it leaves the other two alone.",
    fields: [
      { key: "failed", label: "Failed requests out of 100", value: 2, min: 0, max: 100 },
      { key: "interrupted", label: "Interrupted runs out of 20", value: 3, min: 0, max: 20 },
      { key: "lost", label: "Objects lost out of 100", value: 1, min: 0, max: 100 }
    ],
    measure: ({ failed, interrupted, lost }) => {
      const [availability, uninterrupted, retained] = serviceOutcomes(failed, interrupted, lost);
      return {
        chart: "Observed percentages within each sample",
        unit: "%",
        scale: 100,
        bars: [["Requests succeeded", availability], ["Runs completed without interruption", uninterrupted], ["Stored objects recovered", retained]],
        stats: [["Good requests", (100 - failed) + " of 100"], ["Uninterrupted runs", (20 - interrupted) + " of 20"], ["Objects recovered", (100 - lost) + " of 100"]],
        status: "Availability and durability can tell different stories about the same incident."
      };
    }
  },
  8: {
    title: "Split the network",
    description: "Compare a write in A and a read in B. B reads 10 ms after an acknowledgment, or tries a separate read when there is none. Local work takes 20 ms. On a healthy link, local updates propagate in half the round-trip time.",
    fields: [
      { key: "split", label: "Break the link between regions", value: false },
      { key: "roundTrip", label: "Healthy round-trip time (ms)", value: 80, min: 0, max: 400 }
    ],
    measure: ({ split, roundTrip }) => {
      const result = partitionOutcomes(split, roundTrip);
      return {
        chart: "Time to acknowledge the seat update",
        unit: "ms",
        scale: 20 + roundTrip,
        bars: [["Wait for both regions", result.coordinatedMs, "No acknowledgment"], ["Accept in region A", result.localMs]],
        stats: [
          ["B read after a coordinated attempt", split ? "Refused under this policy" : "1 available seat"],
          ["B read after a local write", result.localReply]
        ],
        status: split ? "Both servers are running, but the coordinated path cannot complete the write across the split."
          : "On a healthy link, waiting for the second region adds " + roundTrip + " ms."
      };
    }
  },
  9: {
    title: "Read before and after replication",
    description: "The leader commits the post at 0 ms and the reply at 50 ms. Choose when the reader looks and when each message reaches the follower.",
    fields: [
      { key: "at", label: "Read at (ms)", value: 120, min: 0, max: 400 },
      { key: "parent", label: "Original reaches follower (ms)", value: 180, min: 0, max: 400 },
      { key: "reply", label: "Reply reaches follower (ms)", value: 100, min: 50, max: 400 }
    ],
    measure: ({ at, parent, reply }) => {
      const result = visiblePosts(at, parent, reply);
      const reads = [
        ["Authoritative leader", result.strong],
        ["Simple eventual follower", result.eventual],
        ["Causal follower", result.causal]
      ];
      return {
        chart: "Number of messages visible on each read path",
        unit: "messages",
        scale: 2,
        bars: reads.map(([label, messages]) => [label, messages.length]),
        stats: reads.map(([label, messages]) => [label, messages.join(" and ") || "No messages yet"]),
        status: result.eventual.includes("Reply") && !result.eventual.includes("Original post")
          ? "The eventual follower has received the reply by itself. The causal follower waits for the original post."
          : "The three read paths use the same read time and message arrivals."
      };
    }
  },
  10: {
    title: "Estimate a launch",
    description: "Change the assumptions and read the units. Uploads are fixed at one 200 KB object per 100 active users, with 30 days of raw storage and decimal units.",
    fields: [
      { key: "users", label: "Active users per day", value: 120000, min: 0, max: 200000000 },
      { key: "reads", label: "Reads per user per day", value: 12, min: 0, max: 500 },
      { key: "peak", label: "Peak multiplier", value: 4, min: 1, max: 30 },
      { key: "size", label: "Mean response size (KB)", value: 40, min: 0, max: 50000 }
    ],
    measure: ({ users, reads, peak, size }) => {
      const estimate = capacityEstimate(users, reads, peak, size);
      return {
        chart: "Estimated read demand",
        unit: "requests/s",
        scale: Math.max(1, Math.ceil(estimate.peak)),
        bars: [["Average", estimate.average], ["Peak", estimate.peak]],
        stats: [
          ["Reads per day", estimate.reads],
          ["Peak outbound bandwidth", estimate.outboundMB, "MB/s"],
          ["Raw storage for 30 days", estimate.storageGB, "GB"]
        ],
        status: "The peak estimate is " + peak + " times the average. Compare it with measured capacity before launch."
      };
    }
  },
  11: {
    title: "Check the wishlist targets",
    description: "A fast successful attempt must first be successful. Both measures divide by all eligible attempts. Fast means the attempt succeeded within 300 ms.",
    fields: [
      { key: "total", label: "Eligible attempts", value: 500, min: 1, max: 100000 },
      { key: "succeeded", label: "Successful attempts", value: 490, min: 0, max: 100000 },
      { key: "fast", label: "Fast successful attempts", value: 480, min: 0, max: 100000 },
      { key: "successTarget", label: "Success target (%)", value: 99, min: 0, max: 100, step: .01 },
      { key: "fastTarget", label: "Fast success target (%)", value: 95, min: 0, max: 100, step: .01 }
    ],
    measure: ({ total, succeeded, fast, successTarget, fastTarget }) => {
      const result = requirementsOutcome(total, succeeded, fast, successTarget, fastTarget);
      if (!result) return { status: "Fast successes cannot exceed successes. Successes cannot exceed eligible attempts." };
      return {
        chart: "Measured results with their targets",
        unit: "%",
        scale: 100,
        bars: [
          ["Successful", result.successfulPercent, null, successTarget],
          ["Fast and successful", result.fastPercent, null, fastTarget]
        ],
        stats: [
          ["Success target", result.successPass ? "Passed" : "Missed"],
          ["Fast success target", result.fastPass ? "Passed" : "Missed"]
        ],
        status: "The vertical markers show each target."
      };
    }
  },
  12: {
    title: "Take one dependency offline",
    description: "API A and API B can each handle 250 requests/s. The improved design has separately usable entry points and a standby database in Zone B. Its graph assumes a successful switch and enough database capacity.",
    fields: [
      { key: "failure", label: "Failure to simulate", value: "zone", options: [
        ["none", "No failure"], ["api", "API A stops"], ["balancer", "Entry in Zone A fails"], ["database", "Primary database fails"], ["zone", "All of Zone A goes offline"]
      ] }
    ],
    measure: ({ failure }) => {
      const result = failoverCapacity(failure);
      return {
        chart: "Checkout capacity after recovery",
        unit: "requests/s",
        scale: 500,
        bars: [["Shared entry and database", result.sharedPath], ["Entry and database failover", result.independentPath]],
        stats: [["Shared design", result.sharedPath === 0 ? "Checkout unavailable" : "Checkout can run"],
          ["Improved design", result.independentPath < 400 ? "Below 400 requests/s peak" : "Can meet 400 requests/s peak"]],
        status: "This graph counts capacity after a switch. Actual failover can interrupt in-progress requests."
      };
    }
  },
  13: {
    title: "Balance origin load and freshness",
    description: "Follow one key for two minutes. Requests arrive evenly, the cache starts empty, and a miss fills it immediately. A zero-second TTL means no cached reuse.",
    fields: [
      { key: "rate", label: "Title reads per minute", value: 120, min: 1, max: 300 },
      { key: "ttl", label: "Cache lifetime (seconds)", value: 15, min: 0, max: 120 },
      { key: "target", label: "Allowed stale time (seconds)", value: 20, min: 0, max: 120 }
    ],
    measure: ({ rate, ttl, target }) => {
      const result = cacheExperiment(rate, ttl);
      return {
        chart: "Database reads over the simulated two minutes",
        unit: "reads",
        scale: result.requests,
        bars: [["Without reusable cache", result.requests], ["With the selected lifetime", result.originReads]],
        stats: [["Cache hits", result.hits], ["Modeled stale-time bound", ttl, "s"], ["Freshness target", ttl <= target ? "Fits the target" : "Exceeds the target"]],
        status: "A change just after the cache fills can leave the old value visible for almost its full remaining lifetime."
      };
    }
  }
};

function fundamentalField({ key, label, value, min, max, step = 1, options }) {
  const name = escapeHtml(key);
  const title = escapeHtml(label);
  if (options) {
    return `<label>${title}<select name="${name}">${options.map(([id, text]) => `<option value="${escapeHtml(id)}"${id === value ? " selected" : ""}>${escapeHtml(text)}</option>`).join("")}</select></label>`;
  }
  if (typeof value === "boolean") {
    return `<label class="fundamental-checkbox"><input type="checkbox" name="${name}"${value ? " checked" : ""}> ${title}</label>`;
  }
  return `<label>${title}<input type="number" name="${name}" value="${value}" min="${min}" max="${max}" step="${step}" required></label>`;
}

function fundamentalChart({ chart, unit, scale, bars }) {
  const format = value => fundamentalValue(value, unit);
  return `<figure class="fundamental-chart">
    <figcaption>${escapeHtml(chart)}</figcaption>
    <div class="fundamental-axis" aria-hidden="true"><span>0</span><span>${escapeHtml(format(scale))}</span></div>
    <ul class="fundamental-bars">
      ${bars.map(([label, value, emptyText, target]) => `<li>
        <div class="bar-label"><span>${escapeHtml(label)}</span><b>${escapeHtml(value === null ? emptyText : format(value))}</b></div>
        <div class="bar-track" aria-hidden="true">
          <span class="bar-fill" style="--bar-size:${(value ?? 0) * 100 / scale}%"></span>
          ${typeof target === "number" ? `<span class="bar-target" style="--target:${target * 100 / scale}%"></span>` : ""}
        </div>
        ${typeof target === "number" ? `<p class="meta">Target ${escapeHtml(format(target))}</p>` : ""}
      </li>`).join("")}
    </ul>
  </figure>`;
}

function fundamentalValue(value, unit = "") {
  if (typeof value !== "number") return value;
  const suffix = unit && unit !== "%" ? " " + unit : unit;
  return number.format(value) + suffix;
}

function connectFundamentalLab(root, lab) {
  const form = root.querySelector("[data-fundamental-form]");
  const output = root.querySelector("[data-fundamental-output]");
  const status = root.querySelector("[data-fundamental-status]");
  function update() {
    const invalid = form.querySelector(":invalid");
    if (invalid) {
      output.replaceChildren();
      status.textContent = invalid.validationMessage;
      return;
    }
    const settings = Object.fromEntries(lab.fields.map(field => {
      const control = form.elements.namedItem(field.key);
      const value = typeof field.value === "boolean" ? control.checked
        : field.options ? control.value : control.valueAsNumber;
      return [field.key, value];
    }));
    const result = lab.measure(settings);
    output.innerHTML = result.bars ? fundamentalChart(result) +
      `<dl class="fundamental-stats">${result.stats.map(([label, value, unit]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(fundamentalValue(value, unit))}</dd></div>`).join("")}</dl>` : "";
    status.textContent = result.status;
  }
  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("input", update);
  form.querySelector("[data-fundamental-reset]").addEventListener("click", () => {
    form.reset();
    update();
  });
  update();
}
