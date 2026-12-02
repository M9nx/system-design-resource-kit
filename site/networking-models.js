function dnsLookup(ttl, movedAt, lookupAt) {
  const cached = lookupAt < ttl;
  return {
    cached,
    address: !cached && lookupAt >= movedAt ? "192.0.2.20" : "192.0.2.10",
    remaining: cached ? ttl - lookupAt : ttl
  };
}

function requestTiming(mode, rtt, serviceMs) {
  const tcp = mode === "reuse" ? 0 : rtt;
  const tls = mode === "reuse" ? 0 : rtt;
  const http = mode === "invalid" ? null : rtt + serviceMs;
  return { tcp, tls, http, total: http === null ? null : tcp + tls + http };
}

function transportDelivery(readAt, dropped, repairDelay) {
  const first = readAt >= 30;
  const second = !dropped && readAt >= 50;
  const third = readAt >= 70;
  const repaired = dropped && readAt >= 50 + repairDelay;
  return {
    tcp: [...(first ? [1] : []), ...(second || repaired ? [2] : []), ...(third && (second || repaired) ? [3] : [])],
    udp: [...(first ? [1] : []), ...(second ? [2] : []), ...(third ? [3] : [])]
  };
}

function streamingExchanges(eventInterval, timeout, outgoing) {
  let longPolls = 0;
  let sentAt = 0;
  let nextEvent = eventInterval;
  while (sentAt < 60) {
    longPolls += 1;
    const deadline = sentAt + timeout;
    sentAt = Math.min(deadline, nextEvent);
    if (sentAt === nextEvent) nextEvent += eventInterval;
  }
  return {
    events: Math.floor(59 / eventInterval),
    longPolls,
    longPollHttp: longPolls + outgoing,
    sseHttp: 1 + outgoing,
    socketHttp: 1
  };
}

function varintBytes(value) {
  let count = 1;
  while (value >= 128) {
    value = Math.floor(value / 128);
    count += 1;
  }
  return count;
}

function readingBytes(sensorId, value, messages) {
  const protobuf = (sensorId === 0 ? 0 : 1 + varintBytes(sensorId))
    + (value === 0 ? 0 : 1 + varintBytes(value));
  const json = JSON.stringify({ sensorId, value }).length;
  return { protobuf: protobuf * messages, framed: (protobuf + 5) * messages, json: json * messages };
}

function edgeDelivery(requests, gap, ttl, originExtraMs) {
  const misses = countCacheMisses(requests, gap, ttl);
  return { misses, hits: requests - misses, averageMs: 20 + misses * originExtraMs / requests };
}

function proxyRoute(role, path, allowed, originMs) {
  const intermediaryMs = role === "gateway" ? 5 : 2;
  const rejected = role !== "reverse" && !allowed;
  const status = rejected ? (role === "gateway" ? 401 : 403) : 200;
  const destination = role === "forward" ? "Docs server" : path === "covers" ? "Image service" : "Catalog service";
  const upstreamMs = rejected ? null : originMs;
  return { status, destination, intermediaryMs, upstreamMs, totalMs: 10 + intermediaryMs + (upstreamMs ?? 0) };
}
