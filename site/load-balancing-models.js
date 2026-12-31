function placementLoad(apiRequests, apiCopies, perApi, callsEach, inventoryCopies, perInventory) {
  const apiCapacity = apiCopies * perApi;
  const apiServed = Math.min(apiRequests, apiCapacity);
  const inventoryDemand = apiServed * callsEach;
  const inventoryCapacity = inventoryCopies * perInventory;
  const inventoryServed = Math.min(inventoryDemand, inventoryCapacity);
  return {
    apiCapacity,
    apiServed,
    inventoryDemand,
    inventoryCapacity,
    inventoryServed,
    inventoryUnserved: inventoryDemand - inventoryServed
  };
}

function pathRouting(layer, orders, images) {
  const ordersCap = 100;
  const mediaCap = 50;
  const ordersReceived = layer === "l7" ? orders : orders + images;
  const mediaReceived = layer === "l7" ? images : 0;
  return {
    ordersCap,
    mediaCap,
    ordersReceived,
    mediaReceived,
    unserved: (ordersReceived - Math.min(ordersReceived, ordersCap)) + (mediaReceived - Math.min(mediaReceived, mediaCap))
  };
}

function rotationShare(failures, failureLimit, successes, successLimit, requests) {
  const accepting = failures < failureLimit || successes >= successLimit;
  if (!accepting) return { accepting, a: requests, b: 0 };
  const a = Math.ceil(requests / 2);
  return { accepting, a, b: requests - a };
}

function lbAlgorithmPlan(algorithm, activeA, activeB, hashKey, addC) {
  const servers = addC ? ["A", "B", "C"] : ["A", "B"];
  const start = { A: Math.max(0, activeA), B: Math.max(0, activeB), C: 0 };
  const active = { ...start };
  const counts = { A: 0, B: 0, C: 0 };
  const rows = [];
  const totalRequests = algorithm === "wrr" ? 5 : 4;
  const keyNum = hashKey === "user=8" ? 8 : 7;

  function pickConsistent(k, hasC) {
    const pos = k === 7 ? 25 : k === 8 ? 65 : (k * 17) % 100;
    // Ring positions are teaching values.
    const ring = hasC ? [[10, "A"], [50, "B"], [80, "C"]] : [[10, "A"], [50, "B"]];
    for (const [p, name] of ring) {
      if (pos <= p) return name;
    }
    return ring[0][1];
  }

  function pickModulo(k, hasC) {
    const list = hasC ? ["A", "B", "C"] : ["A", "B"];
    return list[k % list.length];
  }

  const wrrOrder = addC ? ["A", "A", "A", "B", "C"] : ["A", "A", "A", "B", "A"];

  for (let i = 0; i < totalRequests; i += 1) {
    let chosen = "A";
    if (algorithm === "rr") {
      chosen = servers[i % servers.length];
    } else if (algorithm === "lc") {
      chosen = servers.reduce((best, s) => (active[s] < active[best] ? s : best), servers[0]);
    } else if (algorithm === "hash") {
      chosen = pickModulo(keyNum, addC);
    } else if (algorithm === "chash") {
      chosen = pickConsistent(keyNum, addC);
    } else if (algorithm === "wrr") {
      chosen = wrrOrder[i];
    }
    counts[chosen] += 1;
    active[chosen] += 1;
    rows.push({
      request: i + 1,
      algorithm,
      chosen,
      activeA: active.A,
      activeB: active.B,
      activeC: active.C
    });
  }

  let movedKeys = 0;
  if (algorithm === "hash" || algorithm === "chash") {
    for (let k = 1; k <= 6; k += 1) {
      const before = algorithm === "hash" ? pickModulo(k, false) : pickConsistent(k, false);
      const after = algorithm === "hash" ? pickModulo(k, true) : pickConsistent(k, true);
      if (before !== after) movedKeys += 1;
    }
  }

  return { servers, start, active, counts, rows, totalRequests, movedKeys };
}

function stickySessionOutcome(mode, failA) {
  const shared = mode === "shared";
  const target = failA ? "B" : "A";
  const cartAvailable = shared || !failA;
  const storeReadMs = shared ? 5 : 0;
  return {
    mode,
    failA,
    target,
    cartAvailable,
    storeReadMs,
    cartLocation: shared ? "Shared store (C7)" : (failA ? "Lost (A down)" : "Server A RAM (C7)")
  };
}
