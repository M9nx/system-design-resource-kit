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
