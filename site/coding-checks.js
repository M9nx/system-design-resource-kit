"use strict";

// Every runnable exercise is registered here (skill 5 is attached from scalability.js).
// Add R3 checks with { language, signature, tests }. See docs/coding/runner.md.

const skillCodingChecks = {
  6: { language: "python", signature: "def finish_times(jobs, workers, service_ms):", tests: [
    ["finish_times(5, 2, 100)", "[100, 100, 200, 200, 300]"], ["finish_times(0, 2, 100)", "[]"]
  ] },
  7: { language: "python", signature: "def success_percentage(good, total):", tests: [
    ["success_percentage(98, 100)", "98.0"], ["success_percentage(0, 0)", "None"]
  ] },
  8: { language: "javascript", signature: "function coordinatedWrite(split, roundTripMs)", tests: [
    ["coordinatedWrite(false, 80)", "100"], ["coordinatedWrite(true, 80)", "null"]
  ] },
  9: { language: "javascript", signature: "function mayShowReply(parentVisible, replyArrived)", tests: [
    ["mayShowReply(false, true)", "false"], ["mayShowReply(true, false)", "false"], ["mayShowReply(true, true)", "true"]
  ] },
  10: { language: "python", signature: "def average_rps(users_per_day, calls_per_user):", tests: [
    ["average_rps(86_400, 2)", "2.0"], ["average_rps(0, 12)", "0.0"]
  ] },
  11: { language: "python", signature: "def passes_target(good, eligible, target_percent):", tests: [
    ["passes_target(480, 500, 95)", "True"], ["passes_target(490, 500, 99)", "False"], ["passes_target(495, 500, 99)", "True"]
  ] },
  12: { language: "javascript", signature: "function canServe(paths, failed)", tests: [
    ["canServe([['api-a', 'db'], ['api-b', 'db']], new Set(['api-a']))", "true"],
    ["canServe([['api-a', 'db'], ['api-b', 'db']], new Set(['db']))", "false"],
    ["canServe([], new Set())", "false"]
  ] },
  13: { language: "python", signature: "def is_hit(now_seconds, expires_at):", tests: [
    ["is_hit(14, 15)", "True"], ["is_hit(15, 15)", "False"], ["is_hit(0, None)", "False"]
  ] },
  14: { language: "python", signature: "def is_fresh(cached_at, now, ttl):", tests: [
    ["is_fresh(0, 45, 60)", "True"], ["is_fresh(0, 60, 60)", "False"], ["is_fresh(0, 0, 0)", "False"]
  ] },
  15: { language: "javascript", signature: "function firstByte(rtt, serverMs, reused)", tests: [
    ["firstByte(80, 120, false)", "360"], ["firstByte(80, 120, true)", "200"]
  ] },
  16: { language: "python", signature: "def prefix_length(received):", tests: [
    ["prefix_length({1, 3})", "1"], ["prefix_length({1, 2, 3})", "3"], ["prefix_length(set())", "0"]
  ] },
  17: { language: "python", signature: "def poll_end(start, timeout, next_event):", tests: [
    ["poll_end(0, 15, 5)", "5"], ["poll_end(0, 15, 25)", "15"], ["poll_end(4, 3, 7)", "7"]
  ] },
  18: { language: "python", signature: "def varint_bytes(value):", tests: [
    ["varint_bytes(0)", "1"], ["varint_bytes(127)", "1"], ["varint_bytes(128)", "2"], ["varint_bytes(16384)", "3"]
  ] },
  19: { language: "javascript", signature: "function countMisses(requests, gap, ttl)", tests: [
    ["countMisses(8, 5, 30)", "2"], ["countMisses(8, 5, 0)", "8"], ["countMisses(0, 5, 30)", "0"]
  ] },
  20: { language: "javascript", signature: "function upstream(path)", tests: [
    ["upstream('/books/7')", "'catalog'"], ["upstream('/covers/7')", "'images'"], ["upstream('/bookstore')", "null"]
  ] },
  21: { language: "javascript", signature: "function inventoryUnserved(apiRequests, callsEach, copies, perCopy)", tests: [
    ["inventoryUnserved(300, 2, 1, 200)", "400"], ["inventoryUnserved(300, 2, 3, 200)", "0"], ["inventoryUnserved(0, 2, 1, 200)", "0"]
  ] },
  22: { language: "javascript", signature: "function pickServer(algorithm, index, activeA, activeB)", tests: [
    ["pickServer('rr', 0, 2, 0)", "'A'"], ["pickServer('lc', 0, 2, 0)", "'B'"], ["pickServer('lc', 1, 1, 1)", "'A'"]
  ] },
  23: { language: "javascript", signature: "function ordersPool(layer, orders, images)", tests: [
    ["ordersPool('l4', 80, 40)", "120"], ["ordersPool('l7', 80, 40)", "80"], ["ordersPool('l4', 0, 0)", "0"]
  ] },
  24: { language: "javascript", signature: "function inRotation(failures, failureLimit, successes, successLimit)", tests: [
    ["inRotation(3, 2, 1, 2)", "false"], ["inRotation(1, 2, 0, 2)", "true"], ["inRotation(3, 2, 2, 2)", "true"]
  ] },
  25: { language: "javascript", signature: "function cartSurvives(mode, failA)", tests: [
    ["cartSurvives('sticky', false)", "true"], ["cartSurvives('sticky', true)", "false"], ["cartSurvives('shared', true)", "true"]
  ] },
  26: { language: "javascript", signature: "function lostUpdate(strategy, flushed)", tests: [
    ["lostUpdate('back', false)", "true"], ["lostUpdate('back', true)", "false"], ["lostUpdate('through', false)", "false"]
  ] },
  27: { language: "javascript", signature: "function evictionResult(policy, clockSeconds, ttlSeconds)", tests: [
    ["evictionResult('lru', 0, 10)", "'A'"], ["evictionResult('lfu', 0, 10)", "'B'"], ["evictionResult('ttl', 11, 10)", "'expired'"]
  ] },
  28: { language: "javascript", signature: "function acceptsRefill(readVersion, currentGeneration)", tests: [
    ["acceptsRefill(1, 2)", "false"], ["acceptsRefill(2, 2)", "true"], ["acceptsRefill(1, 1)", "true"]
  ] },
  29: { language: "javascript", signature: "function reloadsAfterRestart(store, persistence)", tests: [
    ["reloadsAfterRestart('memcached', 'rdb')", "false"], ["reloadsAfterRestart('redis', 'off')", "false"], ["reloadsAfterRestart('redis', 'aof')", "true"]
  ] },
  30: { language: "javascript", signature: "function layerLatency(browserFresh, edgeFresh, appFresh, isPrivate)", tests: [
    ["layerLatency(true, false, false, false)", "0"], ["layerLatency(false, true, false, false)", "20"], ["layerLatency(false, true, true, true)", "80"], ["layerLatency(false, false, false, false)", "180"]
  ] },
  31: { language: "javascript", signature: "function databaseReads(requests, singleFlight)", tests: [
    ["databaseReads(100, false)", "100"], ["databaseReads(100, true)", "1"], ["databaseReads(0, true)", "0"]
  ] },
  32: { language: "javascript", signature: "function customerRows(ordersEach)", tests: [
    ["customerRows(3)", "4"], ["customerRows(0)", "1"], ["customerRows(1)", "2"]
  ] },
  35: { language: "javascript", signature: "function splitWriters(mode, regions)", tests: [
    ["splitWriters('leader', 2)", "1"], ["splitWriters('multi', 2)", "2"], ["splitWriters('leaderless', 3)", "3"]
  ] },
  37: { language: "javascript", signature: "function customerPartitions(strategy, months)", tests: [
    ["customerPartitions('customer', 12)", "1"], ["customerPartitions('month', 12)", "12"], ["customerPartitions('customer', 1)", "1"]
  ] },
  38: { language: "javascript", signature: "function clockwiseOwner(key, first, second)", tests: [
    ["clockwiseOwner(10, 40, 80)", "40"], ["clockwiseOwner(50, 40, 80)", "80"], ["clockwiseOwner(90, 40, 80)", "40"]
  ] }
};

const phaseCodingChecks = {
  1: { language: "sql", signature: "CREATE TABLE links", tests: [
    ["constraint", "constraint", "Duplicate short code is rejected"],
    ["SELECT code, url FROM links", "Z7|https://example.org/a", "The first URL stays stored"]
  ] },
  0: { language: "python", signature: "def find_book(book_id, books):", tests: [
    ["find_book(7, {7: 'System design', 9: ''})", "(200, 'System design')"],
    ["find_book(9, {7: 'System design', 9: ''})", "(200, '')"],
    ["find_book(10, {7: 'System design', 9: ''})", "(404, None)"]
  ] },
  2: { language: "javascript", signature: "function countUnique(ids)", tests: [
    ["countUnique(['A', 'B', 'A'])", "2"], ["countUnique([])", "0"]
  ] },
  3: { language: "python", signature: "def encode62(n):", tests: [
    ["encode62(0)", "'0'"], ["encode62(61)", "'z'"], ["encode62(62)", "'10'"], ["encode62(3844)", "'100'"]
  ] },
  5: { language: "javascript", signature: "class Spot", tests: [
    ["(() => { const spot = new Spot(); return spot.tryOccupy(); })()", "true", "First call takes a free spot"],
    ["(() => { const spot = new Spot(); spot.tryOccupy(); return spot.tryOccupy(); })()", "false", "Second call on the same spot loses"],
    ["(() => { const first = new Spot(); const second = new Spot(); return first.tryOccupy() && second.tryOccupy(); })()", "true", "Each spot has its own lock"]
  ] },
  4: { language: "javascript", signature: "function retryDelay(step)", tests: [
    ["retryDelay(0)", "100"], ["retryDelay(2)", "400"], ["retryDelay(9)", "800"]
  ] }
};

const requestLabCodingCheck = {
  language: "python",
  signature: "def get_status(path, pages):",
  tests: [
    ["get_status('/books/7', {'/', '/books/7'})", "200", "Known page"],
    ["get_status('/books/9', {'/', '/books/7'})", "404", "Missing page"],
    ["get_status('/books/7/', {'/', '/books/7'})", "404", "Extra slash"]
  ]
};
