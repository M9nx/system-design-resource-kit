function accessRows(model, customers, ordersEach) {
  const orders = customers * ordersEach;
  if (model === "session") return { one: 1, all: customers };
  return { one: 1 + ordersEach, all: customers + orders };
}

function replicationPlan(mode, regions) {
  if (mode === "leader") return { writers: 1, acks: 1, conflicts: 0 };
  if (mode === "multi") return { writers: regions, acks: 1, conflicts: regions > 1 ? 1 : 0 };
  return { writers: regions, acks: 2, conflicts: 0 };
}

function partitionTouch(strategy, customers, months) {
  if (strategy === "customer") return { one: 1, all: customers };
  return { one: months, all: months };
}

function clockwiseOwner(key, nodes) {
  const sorted = [...nodes].sort((a, b) => a - b);
  const next = sorted.find(node => node > key);
  return next === undefined ? sorted[0] : next;
}

function ringMove(keys, before, after) {
  const moved = keys.filter(key => clockwiseOwner(key, before) !== clockwiseOwner(key, after));
  return { moved: moved.length, stayed: keys.length - moved.length, owners: keys.map(key => [key, clockwiseOwner(key, after)]) };
}
