const fundamentalLessons = {
  6: {
    summary: "Measure how long one request takes and how much work the system finishes per second. Then see what changes when requests have to wait.",
    art: ["A stopwatch above packages on a conveyor", "Time one package. Then count how many packages the conveyor moves in a second."],
    heading: "Measure the wait and the work",
    intro: "During a bookstore launch, many readers ask for book pages at the same time. One page depends on the time that reader waits. The launch depends on how many pages the service can finish each second. Both measures matter when you check capacity.",
    terms: [
      ["Latency", "Time from a request starting until its response finishes. An end-to-end measure may include the network, waiting in a queue, application work, and database work. Use milliseconds for short requests."],
      ["Throughput", "The amount of work completed per unit of time. Count completed requests per second, or bytes per second when measuring a transfer. Incoming load is the rate at which requests arrive."],
      ["Tail latency", "The slow end of the group. In this lesson, p95 is the time at position ceil(0.95 × number of requests) in the sorted list. It helps you notice slow requests that an average can hide."]
    ],
    example: ["Twelve requests arrive together", [
      "Start with 3 workers. Each can do one request at a time and takes 100 ms once it starts.",
      "At 100 ms, the first 3 requests finish. The other 9 have waited in a queue for a worker.",
      "There are 4 groups of 3, so the last group finishes at 400 ms. Average throughput for this burst is 12 ÷ 0.4 seconds, or 30 completed requests per second.",
      "The 12th completion is the p95 for this small teaching sample, so p95 is 400 ms. With 6 workers, the burst takes 200 ms and finishes at 60 requests per second. Each worker still spends 100 ms on a request."
    ]],
    takeaway: ["Decide what to measure", "If load keeps arriving faster than the system can finish it, the queue grows until work times out, is dropped, or incoming load falls. More workers can help when they can work independently. A shared, saturated database can make more workers compete for the same resource. During a load test, watch incoming rate, completions, error rate, and p95 or p99 together."],
    refs: ["primerLatency", "tailLatency", "capacity"],
    quiz: [
      ["A single request takes 150 ms. The system finishes 80 requests in one second. What is 80 requests per second?", ["The latency", "The throughput", "The queue wait"], 1, "It counts finished work over time.", "primerLatency"],
      ["Why do the last requests in a burst take longer, even if workers spend the same time on each?", ["They wait for a worker", "The rate changes the number of milliseconds in a second", "The worker has more instructions in the final request"], 0, "The last requests wait behind earlier groups.", "tailLatency"]
    ],
    code: ["Python", "Write finish_times(jobs, workers, service_ms) for a batch arriving together. Return one completion time per job, in completion order. Assume positive worker count and service time.", "finish_times(5, 2, 100) → [100, 100, 200, 200, 300]", "Number the jobs from zero. Integer division by workers gives each job's wave before adding one.", "def finish_times(jobs, workers, service_ms):\n    return [(job // workers + 1) * service_ms for job in range(jobs)]\n\nassert finish_times(5, 2, 100) == [100, 100, 200, 200, 300]\nassert finish_times(0, 2, 100) == []", "primerLatency"]
  },
  7: {
    summary: "Tell apart a service that answers, a workflow that completes without interruption, and data that survives a failure.",
    art: ["An open storefront, a gear, and a storage vault", "The shop can open today, the checkout can fail during a run, and yesterday’s receipts can still survive."],
    heading: "Ask three different questions",
    intro: "After restarting, the bookstore API can accept new requests. A checkout that was already in progress may have failed. The orders saved before the outage might still be recoverable. A single up-or-down indicator cannot describe all three things.",
    terms: [
      ["Availability", "Can a user get usable service when they try? One way to measure it is successful eligible requests divided by all eligible requests during a window. Some services measure uptime instead. Define what counts before quoting a percentage."],
      ["Reliability", "Can a system keep doing its intended job without failure under stated conditions for a stated period? This lesson uses the share of complete runs that needed no failure recovery as a teaching measurement."],
      ["Durability", "Will data that the system accepted remain recoverable? Scope the promise to objects, failure types, and a time window. Redundant storage and tested restores help preserve data through different failures."]
    ],
    example: ["Audit a short incident", [
      "Of 100 eligible requests, 98 succeeded. The request-based availability measure is 98% for this sample.",
      "Of 20 checkout workflow trials, 3 were interrupted. 17 ÷ 20 = 85% completed without interruption. A successful retry later does not change what happened in the original run.",
      "Of 100 objects known to be saved before the incident, restore checks recovered 99. The recovery check shows 99% retained for this sample. It does not estimate an annual durability promise."
    ]],
    takeaway: ["Use the right safeguard", "A standby API can keep new requests working. A workflow that can safely resume from a saved step helps when a worker dies mid-run. Copies in independent locations help if one location is lost. Version history and backups protect against some accidental deletions that live replication can copy to every replica. Test those protections against the failure they are meant to cover."],
    refs: ["primerAvailability", "slo", "durability"],
    quiz: [
      ["The API is answering new requests. What check tests whether old orders survived?", ["Measure network latency", "Restore and verify the saved orders", "Count current API instances"], 1, "A restore and verification test checks recoverability.", "durability"],
      ["Seventeen out of 20 trial runs completed without interruption. What is the observed share?", ["17%", "85%", "97%"], 1, "17 divided by 20 is 0.85.", "slo"]
    ],
    code: ["Python", "Calculate the success percentage for a measurement. Return None for an empty sample.", "success_percentage(98, 100) → 98.0\nsuccess_percentage(0, 0) → None", "Divide the count of good events by the total before converting to percent.", "def success_percentage(good, total):\n    if total == 0:\n        return None\n    return 100 * good / total\n\nassert success_percentage(98, 100) == 98.0\nassert success_percentage(0, 0) is None", "slo"]
  },
  8: {
    summary: "Follow two regions when their network link fails. Compare waiting for a shared decision with serving from local data.",
    art: ["Two server cabinets joined by a broken cable", "Both servers can be running while their link is broken."],
    heading: "What can you promise during a network split?",
    intro: "A bookstore with two regions keeps copies of an event’s seat count. The servers still run when the link between regions breaks. Each side has to decide what it can safely tell the user while it cannot check the other copy.",
    terms: [
      ["C · Consistency", "CAP uses a strong model called linearizability. Completed actions behave as if they happened in one shared order that respects real time. A read after a completed write should see that write or a later one."],
      ["A · Availability", "In the theorem, a request to a running node must eventually finish with a result for that operation. An error for a valid operation does not give the requested service, even when that error arrives quickly."],
      ["P · Partition tolerance", "The network can separate running nodes so some messages never arrive. When that happens, a replicated operation cannot guarantee both linearizability and availability at every running node."],
      ["PACELC", "If there is a Partition, consider Availability versus Consistency. Else, during normal operation, consider Latency versus Consistency. A write that waits for a second region can pay a network cost even on a healthy link."]
    ],
    example: ["Two copies start with 2 available seats", [
      "A buyer requests a seat in region A. The coordinated design in this example waits for both regions before acknowledging that the new count is 1.",
      "On a healthy link with an 80 ms round trip and 20 ms of local processing, the coordinated write takes 100 ms in our teaching model. Region B can show 1 after the write is acknowledged.",
      "If the link breaks first, this coordinated design cannot acknowledge the update. Region B also refuses a read it cannot safely verify under this scenario.",
      "A design that accepts a local update can acknowledge A in 20 ms. B may still show 2 while the update is delayed. If both sides sell the last seat independently, the design needs a policy for the conflict."
    ]],
    takeaway: ["Choose a guarantee for each operation", "A product can show an approximate seat count for browsing and use a coordinated reservation for the final seat. When you describe a system, say which requests can return old data, which may be refused during a split, and when replicas reconcile. A database can offer different behavior for different operations or settings."],
    refs: ["capPaper", "pacelc", "linearizable"],
    quiz: [
      ["During a network split, which two guarantees does CAP say the modeled replicated operation cannot both promise?", ["Encryption and low cost", "Linearizability and availability on every running node", "Backups and monitoring"], 1, "The trade-off concerns the consistency and availability guarantees during the partition.", "capPaper"],
      ["Both regions can communicate. Why could the coordinated write still take longer?", ["It waits for work across the network", "The values must always disagree", "A healthy link forces all clients to retry"], 0, "The round trip adds time even while the system is healthy.", "pacelc"]
    ],
    code: ["JavaScript", "Return the write acknowledgment time for the lab’s coordinated path, or null when the link is split. Local work takes 20 ms.", "coordinatedWrite(false, 80) → 100\ncoordinatedWrite(true, 80) → null", "A split prevents this design from completing its cross-region wait.", "function coordinatedWrite(split, roundTripMs) {\n  if (split) return null;\n  return 20 + roundTripMs;\n}\n\nconsole.assert(coordinatedWrite(false, 80) === 100);\nconsole.assert(coordinatedWrite(true, 80) === null);", "pacelc"]
  },
  9: {
    summary: "Watch an original post and its reply arrive out of order. See what a reader is allowed to see under each model.",
    art: ["Two stacks of replicated message cards", "Different copies of a discussion can receive its messages in a different order."],
    heading: "What can a reader see after a write?",
    intro: "A replica is a copy of data held by another server. A discussion app often has replicas near different readers. A consistency model defines which results a read may return when a write has changed one copy and other copies are still catching up.",
    terms: [
      ["Strong · linearizable", "After a write has completed, a later read sees its value or a later write. In this exercise, the read uses a current, authoritative leader. A real system must also handle leadership changes and network failures safely."],
      ["Eventual", "If updates stop and the replicas can exchange the necessary data, they converge. Some earlier reads may still return older state. Our basic teaching replica applies each arrival separately so you can see one result this guarantee permits."],
      ["Causal", "If one action depends on another, readers see the cause before its effect. A reply depends on the post its author read. Independent actions can still appear in different orders at different readers."]
    ],
    example: ["Read a discussion at 120 ms", [
      "The leader accepts an original post at 0 ms and a reply at 50 ms. The reply’s writer has already seen the post.",
      "At the follower, the reply arrives at 100 ms and the original post arrives at 180 ms.",
      "A read at 120 ms can see both messages on the authoritative leader. A simple eventual replica in the lab shows the reply that already arrived. A causal replica holds that reply until the original post arrives.",
      "At 200 ms, both copies have both messages and all three paths show the whole conversation."
    ]],
    takeaway: ["Choose what users need to observe", "A user editing a profile may expect to see their own edit immediately. That requirement is called read-your-writes. A discussion may need every reply to have a visible parent. A slow report can often use an older copy. State the requirement for each screen. Eventual convergence by itself does not promise a maximum delay."],
    refs: ["primerConsistency", "linearizable", "causal"],
    quiz: [
      ["A follower receives a reply before its original post. What does the causal path do?", ["Shows the reply immediately", "Holds the reply until the original post is visible", "Deletes the original post"], 1, "The reply depends on the original, so expose its cause first.", "causal"],
      ["Which promise is read-your-writes?", ["I can see my own completed edit when I read again", "Every read is fast", "Every user sees every edit at the same moment"], 0, "The guarantee is about what the writer can see on their later read.", "primerConsistency"]
    ],
    code: ["JavaScript", "Decide whether a replica may show a reply under the lab’s causal rule. The inputs say whether the parent is visible and whether the reply has arrived.", "mayShowReply(false, true) → false\nmayShowReply(true, true) → true", "Both conditions must hold at the same time.", "function mayShowReply(parentVisible, replyArrived) {\n  return parentVisible && replyArrived;\n}\n\nconsole.assert(!mayShowReply(false, true));\nconsole.assert(!mayShowReply(true, false));\nconsole.assert(mayShowReply(true, true));", "causal"]
  },
  10: {
    summary: "Turn a rough user count into an average request rate, a peak request rate, network demand, and a storage estimate.",
    art: ["A clipboard, pencil, and storage disks", "Write the assumption and its unit before you multiply."],
    heading: "Estimate the workload before buying capacity",
    intro: "A back-of-the-envelope estimate uses easy numbers to find the size of a problem. It gives you a starting range for a design. Keep units visible. Requests per day, requests per second, and bytes per request answer different questions.",
    terms: [
      ["Average and peak", "Divide daily requests by 86,400 seconds to get average requests per second. Multiply by an explicit peak factor as a first guess. Check how the result changes if a launch or busy hour brings more traffic."],
      ["Network bandwidth", "Multiply peak requests per second by average response size to estimate peak outbound bytes per second. Incoming traffic, protocol overhead, uploads, and internal requests may need separate estimates."],
      ["Storage", "Multiply records per day by bytes per record and days kept. Add overhead for indexes, replicas, backups, and headroom separately. This lesson uses decimal KB, MB, and GB."]
    ],
    example: ["Estimate a bookstore catalog", [
      "Assume 120,000 active users a day, each making 12 page reads. That gives 1,440,000 reads per day, or about 16.7 reads per second on average.",
      "Assume the peak is four times the average. That gives about 66.7 reads per second.",
      "If each response averages 40 KB, the peak outbound estimate is about 2,667 KB/s, or 2.67 MB/s.",
      "Assume one new 200 KB upload per 100 active users, with 30 days kept. That gives 1,200 × 200 KB × 30 = 7.2 GB of raw storage."
    ]],
    takeaway: ["Expose the uncertain number", "User counts and busiest-hour estimates are usually guesses at first. Try changing each assumption that could swing your design. Estimate each dependency separately if a request makes several database calls. Use a load test to verify that the chosen hardware can handle the estimate at the latency and error targets."],
    refs: ["primerEstimate", "napkin", "capacity"],
    quiz: [
      ["There are 864,000 requests in a day. What is the average rate?", ["10 requests/s", "100 requests/s", "864 requests/s"], 0, "864,000 ÷ 86,400 = 10.", "primerEstimate"],
      ["If you keep the same upload rate and store a second full copy, what changes?", ["The raw stored bytes roughly double within this estimate", "Every request is twice as fast", "The number of users doubles"], 0, "Each object now has two stored copies.", "napkin"]
    ],
    code: ["Python", "Write average_rps(users_per_day, calls_per_user). Keep the result as a number so it can be reused when finding peak demand.", "average_rps(86_400, 2) → 2.0\naverage_rps(0, 12) → 0.0", "First multiply the daily user count by calls per user. Then divide by seconds in a day.", "def average_rps(users_per_day, calls_per_user):\n    return users_per_day * calls_per_user / 86_400\n\nassert average_rps(86_400, 2) == 2.0\nassert average_rps(0, 12) == 0.0", "napkin"]
  },
  11: {
    summary: "Turn a request such as “the wishlist should work and feel fast” into checks you can run and grade.",
    art: ["An open book, checklist, and ruler", "One check asks what the app must do. Another measures how well it does it."],
    heading: "Write requirements that a team can test",
    intro: "A user asks for a wishlist. Before you draw servers, ask who can save a book, how it appears later, and what happens when an item already exists. Ask how often and how quickly those actions must work under the expected load.",
    terms: [
      ["Functional requirement", "A behavior the system must support. For example, a signed-in reader can add or remove a book from their own wishlist. Check the behavior with an input and an expected result."],
      ["Non-functional requirement", "A measurable quality of the behavior, such as speed, availability, or recoverability. State what you measure, the target, the user or workload, and the measurement window."],
      ["Constraint", "A limit on possible designs. For example, the project has a fixed budget or records must remain in a specified region. A decision to use one database engine is a design choice unless the project requires that engine."]
    ],
    example: ["Define a test for saving a book", [
      "Behavior: a signed-in reader can save a book and see it in their wishlist. Saving the same book twice keeps one entry.",
      "Quality: over 30 days, at least 99% of eligible save attempts succeed. At least 95% of those same eligible attempts succeed within 300 ms. Both percentages use all eligible attempts as their denominator.",
      "Sample 500 attempts. 490 succeed and 480 succeed within 300 ms. The success rate is 98% and the fast-and-successful rate is 96%. The first target fails. The second passes.",
      "Check the feature separately. Send repeat saves and verify that the book appears exactly once for the correct user. A good timing score alone says nothing about duplicate entries."
    ]],
    takeaway: ["Keep features and quality checks together", "State the operation and eligible cases before measuring. Agree on how to treat client cancellations and expected authorization denials. Use a small test run to catch problems and a larger agreed window for a service-level target. When the workload or requirement is unclear, write a temporary assumption and confirm it with the person who needs the feature."],
    refs: ["primerScope", "requirements", "slo"],
    quiz: [
      ["Which sentence is a functional requirement?", ["Readers can remove a saved book", "95% of eligible reads finish within 300 ms", "The service has a monthly operating budget"], 0, "It specifies a behavior a reader can use.", "requirements"],
      ["480 of 500 eligible requests both succeeded and finished within 300 ms. What is the fast-and-successful rate?", ["96%", "98%", "100%"], 0, "The stated denominator is all 500 eligible requests.", "slo"]
    ],
    code: ["Python", "Write passes_target(good, eligible, target_percent) for a nonempty sample. An exact match should pass.", "passes_target(480, 500, 95) → True\npasses_target(490, 500, 99) → False", "Compare good × 100 with eligible × target_percent.", "def passes_target(good, eligible, target_percent):\n    return good * 100 >= eligible * target_percent\n\nassert passes_target(480, 500, 95)\nassert not passes_target(490, 500, 99)\nassert passes_target(495, 500, 99)", "slo"]
  },
  12: {
    summary: "Break one part of a request path. See whether healthy servers can still reach the pieces they need.",
    art: ["A branching connection reaching two server cabinets", "The second branch helps when it has its own working route and dependencies."],
    heading: "Look at the entire request path",
    intro: "The bookstore runs two API servers, one per zone. A zone is an isolated location within a cloud region. If both APIs need one database and one traffic entry, losing either of those single components can still stop checkout.",
    terms: [
      ["Single point of failure", "One part whose failure can stop an operation you care about. The answer depends on the operation. Losing the database can stop placing orders while cached browsing still works."],
      ["Redundancy", "A second part that can take over some work. Check the whole chain for hidden shared pieces: load balancers, identity services, configuration, power, or networking."],
      ["Failover", "Detect the failure and move the work to a healthy replacement. Measure the time to switch, what happens to in-progress requests, and how much saved data might be missing after promotion."]
    ],
    example: ["Compare two checkout paths", [
      "The shared design has the traffic entry and database primary in Zone A. API A and API B each handle 250 requests per second. All checkout traffic depends on the shared entry and primary.",
      "If API A fails alone, API B can handle 250 requests per second in both designs, assuming the entry and database still work.",
      "If Zone A fails, the shared design has no working entry or database. The independent design uses an entry and a database standby in Zone B. After successful failover, API B can serve up to 250 requests per second.",
      "If the expected peak is 400 requests per second, one remaining API is still too small. Aim for enough surviving capacity or define what you will shed during recovery."
    ]],
    takeaway: ["Test recovery in the same fault boundary", "Walk the user’s read and write paths. For each dependency, ask what survives if one process, one zone, or a shared service stops working. Make sure the second copy has the right data and that the promotion process prevents two writers from acting as primary at once. Separate the time it takes to switch from the capacity you will have after the switch."],
    refs: ["primerAvailability", "primerBalancer", "faultIsolation"],
    quiz: [
      ["Both API servers need one database to save an order. What can stop all order writes even when both APIs are healthy?", ["A failure of that database", "One slow client", "Changing the color of a chart"], 0, "The database is shared by every path for that operation.", "primerAvailability"],
      ["Two APIs are both in Zone A. What does adding another API in Zone A fail to protect against?", ["Losing every resource in Zone A", "Losing exactly one process", "A temporary increase in request work"], 0, "They share the same zone failure boundary.", "faultIsolation"]
    ],
    code: ["JavaScript", "Given alternative complete paths and a set of failed parts, return whether any path is still usable. Every part of a usable path must work.", "Two API paths with a shared database both fail when the database fails.", "Look for at least one path whose parts all avoid the failed set.", "function canServe(paths, failed) {\n  return paths.some(path => path.every(part => !failed.has(part)));\n}\n\nconst paths = [['api-a', 'db'], ['api-b', 'db']];\nconsole.assert(canServe(paths, new Set(['api-a'])));\nconsole.assert(!canServe(paths, new Set(['db'])));", "faultIsolation"]
  },
  13: {
    summary: "Make a design choice by showing what it improves, what it costs, and when you would change it.",
    art: ["A balance scale holding a stopwatch and a stack of disks", "A faster read can shift cost into memory, storage, or extra work to keep data fresh."],
    heading: "Say what gets better and what gets harder",
    intro: "The bookstore’s title page is popular. Reading the price from the database on every request gives the newest value available there, but repeated reads cost work. A cache holds a copy nearby. It can cut database reads and may show an old price after the source changes.",
    terms: [
      ["Goal and limit", "Write what you are optimizing and what cannot be crossed. Example: reduce repeated reads while keeping displayed prices at most 20 seconds behind a saved change in this design."],
      ["Option and cost", "Compare at least two concrete options. A cache uses memory and needs a freshness policy. Reading the source directly gives up potential cache savings and leaves more work for the database."],
      ["Trigger to revisit", "Say what evidence would change your decision. If origin read traffic grows or old price complaints rise, measure and revisit the TTL, invalidation strategy, or which fields you cache."]
    ],
    example: ["Choose a cache duration for a popular title", [
      "Assume one title gets 120 reads per minute for two minutes. The cache starts empty. Reads arrive at even intervals, and one fetch on a miss fills the cache.",
      "With no caching, all 240 reads go to the database. With a 15-second TTL, a read refreshes the copy at 0, 15, 30, and every 15 seconds through 105 seconds. There are 8 database reads in this model.",
      "A 60-second TTL reduces the same model to 2 database reads. If the price changes just after a fill, the cached value can be nearly 60 seconds old relative to the change. That exceeds the model’s 20-second freshness target.",
      "Choose 15 seconds if the modeled database load is acceptable. If writes are rare and need faster visibility, you can invalidate the cache on a successful update, then test races and recovery when invalidation fails."
    ]],
    takeaway: ["Write down the decision and its boundary", "A usable decision explains the goal, the options, the reasons, and how to revisit it. For price display, the stale window may be acceptable. Recheck the actual price when charging money. Cache performance can change with request mix, the number of keys, and cold starts. Measure both database reads and the freshness users actually receive."],
    refs: ["primerCache", "cache", "adr"],
    quiz: [
      ["Our teaching cache can serve a price up to 60 seconds after it changes. The target is at most 20 seconds of staleness. Which property falls short?", ["Freshness", "The count of users", "Storage durability"], 0, "A cache hit can return a value older than the stated limit.", "cache"],
      ["Which sentence gives a clear engineering trade-off?", ["Use a cache because caches are fast", "A 15-second cache can cut repeated reads while fitting the 20-second freshness target under these assumptions", "Use the most popular database"], 1, "It states the improvement, the constraint, and the condition on the decision.", "adr"]
    ],
    code: ["Python", "For one cached item, decide whether a read at now_seconds is a hit. The item has a stored expiry, or None if it is missing. A read exactly at expiry is a miss.", "is_hit(14, 15) → True\nis_hit(15, 15) → False\nis_hit(0, None) → False", "Check for a stored expiry and compare the current time with it.", "def is_hit(now_seconds, expires_at):\n    return expires_at is not None and now_seconds < expires_at\n\nassert is_hit(14, 15)\nassert not is_hit(15, 15)\nassert not is_hit(0, None)", "cache"]
  }
};

const fundamentalSections = [
  ["concept", "Core idea"],
  ["walkthrough", "Worked example"],
  ["simulator", "Live graph"],
  ["decision", "How to apply it"],
  ["practice", "Check your understanding"],
  ["references", "References"]
];

function fundamentalContent(row, lesson, lab) {
  const [alt, caption] = lesson.art;
  const tile = row - 6;
  const x = tile % 4 * 100 / 3;
  const y = Math.floor(tile / 4) * 100;
  return `<section class="panel lesson-section" id="concept" tabindex="-1">
    <div class="fundamental-intro">
      <div><h2>${escapeHtml(lesson.heading)}</h2><p>${escapeHtml(lesson.intro)}</p></div>
      <figure class="fundamental-illustration">
        <div class="fundamental-art" role="img" aria-label="${escapeHtml(alt)}" style="--art-x:${x}%;--art-y:${y}%"></div>
        <figcaption>${escapeHtml(caption)}</figcaption>
      </figure>
    </div>
    <dl class="fundamental-terms">${lesson.terms.map(([term, meaning]) =>
      `<div><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(meaning)}</dd></div>`).join("")}</dl>
  </section>
  <section class="panel lesson-section" id="walkthrough" tabindex="-1">
    <h2>${escapeHtml(lesson.example[0])}</h2>
    <ol class="walkthrough-list">${lesson.example[1].map(step => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
  </section>
  <section class="panel lesson-section" id="simulator" tabindex="-1">
    <h2>${escapeHtml(lab.title)}</h2>
    <p>${escapeHtml(lab.description)}</p>
    <form class="fundamental-controls" data-fundamental-form>
      ${lab.fields.map(fundamentalField).join("")}
      <div><button type="button" class="button" data-fundamental-reset>Reset lab</button></div>
    </form>
    <div data-fundamental-output></div>
    <p class="fundamental-status meta" role="status" data-fundamental-status></p>
  </section>
  <section class="panel lesson-section" id="decision" tabindex="-1">
    <h2>${escapeHtml(lesson.takeaway[0])}</h2>
    <p>${escapeHtml(lesson.takeaway[1])}</p>
  </section>
  <section class="lesson-section" id="practice" tabindex="-1">
    ${quizPanel(lesson.quiz)}
    ${codingPanel(lesson.code)}
  </section>
  <section class="panel lesson-section" id="references" tabindex="-1">
    <h2>References</h2>
    <p>The lesson draws on Donne Martin’s <em>System Design Primer</em> (CC BY 4.0) and the sources below. The examples and lab values were created for this lesson.</p>
    ${sourceLinks(lesson.refs, sheetLink("Skills Matrix", row))}
  </section>`;
}
