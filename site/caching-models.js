function strategyOutcome(strategy, flushed) {
  if (strategy === "back" && !flushed) return { durable: 100, nextRead: 80, lost: true };
  return { durable: 80, nextRead: 80, lost: false };
}

function refillOutcome(guard, readVersion, currentGeneration) {
  const loaded = readVersion >= currentGeneration ? 80 : 100;
  const accepted = !guard || readVersion === currentGeneration;
  return { loaded, stored: accepted ? loaded : null };
}

function stampedeLoad(requests, singleFlight, refreshSucceeds) {
  if (requests <= 0) return { reads: 0, waiting: 0 };
  if (!singleFlight || !refreshSucceeds) return { reads: requests, waiting: 0 };
  return { reads: 1, waiting: Math.max(0, requests - 1) };
}
