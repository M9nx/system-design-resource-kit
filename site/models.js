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
