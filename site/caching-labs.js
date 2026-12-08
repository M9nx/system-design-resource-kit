const cachingLabs = {
  26: {
    title: "Follow a price from 100 to 80",
    description: "The old price is 100 and the new price is 80. Cache-aside writes the store and then drops the cached value. Write-through updates both before it finishes. Write-behind updates the cache now. The flush control matters only for write-behind: off means the store has not received 80 yet. These prices belong to this lab only.",
    fields: [
      { key: "strategy", label: "Write strategy", value: "aside", options: [["aside", "Cache-aside"], ["through", "Write-through"], ["back", "Write-behind"]] },
      { key: "flushed", label: "Write-behind flush reached the store", value: false }
    ],
    measure: ({ strategy, flushed }) => {
      const result = strategyOutcome(strategy, flushed);
      const status = strategy === "back" && !flushed
        ? "Write-behind shows 80 from the cache while the store still has 100. Losing the cache before the flush drops the new price."
        : strategy === "back"
          ? "The flush stored 80. A cache read and the store both return 80."
          : strategy === "through"
            ? "Write-through stores 80 in the database and the cache before it finishes. The next read is 80."
            : "Cache-aside writes 80 to the store and drops the cached 100. The next read loads 80.";
      return {
        chart: "Price each copy returns",
        unit: "",
        scale: 100,
        bars: [
          ["Durable store", result.durable],
          ["Next read", result.nextRead]
        ],
        stats: [
          ["Update can be lost", result.lost ? "Yes" : "No"],
          ["Old price", 100, ""],
          ["New price", 80, ""]
        ],
        status
      };
    }
  },
  28: {
    title: "See whether 100 gets stored again",
    description: "Version 1 is price 100. A version at or above the current generation is price 80. The guard stores a refill only when the loaded version equals the generation. With the guard off, the loaded price is stored even when it is older. This version rule belongs to this lab only.",
    fields: [
      { key: "guard", label: "Reject a refill whose version does not match", value: false },
      { key: "readVersion", label: "Version the reader loaded", value: 1, min: 1, max: 5 },
      { key: "currentGeneration", label: "Current generation", value: 2, min: 1, max: 5 }
    ],
    measure: ({ guard, readVersion, currentGeneration }) => {
      const result = refillOutcome(guard, readVersion, currentGeneration);
      const status = result.stored === null
        ? "The reader loaded " + result.loaded + " at version " + readVersion + ". The refill is rejected because the generation is " + currentGeneration + "."
        : "The reader loaded " + result.loaded + " at version " + readVersion + ". That price is stored again.";
      return {
        chart: "Price loaded and price stored",
        unit: "",
        scale: 100,
        bars: [
          ["Price the reader loaded", result.loaded],
          ["Price stored by the refill", result.stored, "Rejected"]
        ],
        stats: [
          ["Refill stored", result.stored === null ? "No" : "Yes"],
          ["Loaded version", readVersion, ""],
          ["Generation", currentGeneration, ""]
        ],
        status
      };
    }
  },
  31: {
    title: "Count database reads for one expired key",
    description: "Every request in the burst misses the same key. With one refresh in flight, a successful refresh reads the database once and the other requests wait. If that refresh does not succeed, this lab sends every request to the database. The request count is this lab's input, separate from the 17,000 and 1,300 per second figures in the Facebook paper.",
    fields: [
      { key: "requests", label: "Requests in the burst", value: 100, min: 0, max: 500 },
      { key: "singleFlight", label: "One refresh in flight", value: false },
      { key: "refreshSucceeds", label: "That refresh succeeds", value: true }
    ],
    measure: ({ requests, singleFlight, refreshSucceeds }) => {
      const result = stampedeLoad(requests, singleFlight, refreshSucceeds);
      const status = !singleFlight
        ? "Each of the " + requests + " requests reads the database."
        : refreshSucceeds
          ? "One request reads the database. The other " + result.waiting + " wait for that result."
          : "The refresh did not finish, so all " + requests + " requests read the database in this model.";
      return {
        chart: "Database reads and callers waiting",
        unit: "requests",
        scale: Math.max(requests, 1),
        bars: [
          ["Database reads", result.reads],
          ["Callers waiting", result.waiting]
        ],
        stats: [
          ["Requests", requests, ""],
          ["Shared refresh", singleFlight ? "On" : "Off"],
          ["Refresh result", refreshSucceeds ? "Succeeded" : "Failed"]
        ],
        status
      };
    }
  }
};
