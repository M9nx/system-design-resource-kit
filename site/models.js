function estimateTraffic(requestsPerDay, peakFactor, writesPerDay, bytesPerWrite) {
  return {
    average: requestsPerDay / 86400,
    peak: requestsPerDay / 86400 * peakFactor,
    gigabytes: writesPerDay * bytesPerWrite * 30 / 1e9
  };
}

function distributeRequests(requests, nodeCount, skipB) {
  const nodes = Array.from({ length: nodeCount }, (_, index) => ({
    name: String.fromCharCode(65 + index),
    healthy: !(skipB && index === 1),
    requests: 0
  }));
  const healthy = nodes.filter(node => node.healthy);
  for (let request = 0; request < requests; request += 1) {
    healthy[request % healthy.length].requests += 1;
  }
  return nodes;
}

function deliveryOutcome(attempts, safeRetry) {
  return safeRetry && attempts > 0 ? 1 : attempts;
}

function allowedFailures(total, target) {
  // Represent percentages in hundredths to keep whole request counts exact.
  return Math.floor(total * (10000 - Math.round(target * 100)) / 10000);
}

function gateOutcome(locked) {
  return locked ? ["Gate A gets S1", "Gate B sees it occupied"] : ["Gate A assigns S1", "Gate B also assigns S1 using its earlier read"];
}

function scalingOutcome(demand, servers, databaseLimit, loseServer) {
  const verticalApi = loseServer ? 0 : 500;
  const horizontalApi = (servers - Number(loseServer)) * 250;
  const result = api => {
    const capacity = Math.min(api, databaseLimit);
    const served = Math.min(capacity, demand);
    return { api, capacity, served, excess: demand - served };
  };
  return { vertical: result(verticalApi), horizontal: result(horizontalApi) };
}

function workerBurst(jobs, workers, serviceMs) {
  const waves = Math.ceil(jobs / workers);
  return {
    waves,
    duration: waves * serviceMs,
    p95: Math.ceil(Math.ceil(.95 * jobs) / workers) * serviceMs,
    completionsPerSecond: jobs * 1000 / (waves * serviceMs)
  };
}

function serviceOutcomes(failedRequests, interruptedRuns, lostFiles) {
  return [100 - failedRequests, 5 * (20 - interruptedRuns), 100 - lostFiles];
}

function partitionOutcomes(split, roundTripMs) {
  const localMs = 20;
  return {
    coordinatedMs: split ? null : localMs + roundTripMs,
    localMs,
    localReply: split || roundTripMs > 20 ? "2 available seats" : "1 available seat"
  };
}

function visiblePosts(readAt, parentArrival, replyArrival) {
  const post = "Original post";
  const reply = "Reply";
  const parentVisible = readAt >= parentArrival;
  const replyArrived = readAt >= replyArrival;
  return {
    strong: readAt >= 50 ? [post, reply] : [post],
    eventual: [...(parentVisible ? [post] : []), ...(replyArrived ? [reply] : [])],
    causal: [...(parentVisible ? [post] : []), ...(parentVisible && replyArrived ? [reply] : [])]
  };
}

function capacityEstimate(users, readsPerUser, peakFactor, responseKB) {
  const reads = users * readsPerUser;
  const average = reads / 86400;
  const peak = average * peakFactor;
  return { reads, average, peak, outboundMB: peak * responseKB / 1000, storageGB: users / 100 * 200 * 30 / 1e6 };
}

function requirementsOutcome(total, succeeded, fast, successTarget, fastTarget) {
  if (fast > succeeded || succeeded > total) return null;
  return {
    successfulPercent: succeeded * 100 / total,
    fastPercent: fast * 100 / total,
    successPass: succeeded * 10000 >= total * Math.round(successTarget * 100),
    fastPass: fast * 10000 >= total * Math.round(fastTarget * 100)
  };
}

function failoverCapacity(failure) {
  const availableApps = failure === "zone" || failure === "api" ? 1 : 2;
  const sharedFailure = ["zone", "database", "balancer"].includes(failure);
  return {
    sharedPath: sharedFailure ? 0 : availableApps * 250,
    independentPath: availableApps * 250
  };
}

function countCacheMisses(requests, gap, ttl) {
  let expiresAt = 0;
  let misses = 0;
  for (let index = 0; index < requests; index += 1) {
    const timestamp = index * gap;
    if (timestamp >= expiresAt) {
      misses += 1;
      expiresAt = timestamp + ttl;
    }
  }
  return misses;
}

function cacheExperiment(readsPerMinute, ttl) {
  const requests = readsPerMinute * 2;
  // Scale time by the read rate so expiry comparisons stay integer-exact.
  const originReads = countCacheMisses(requests, 60, ttl * readsPerMinute);
  return { requests, originReads, hits: requests - originReads };
}
