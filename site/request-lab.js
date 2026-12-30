"use strict";

document.addEventListener("DOMContentLoaded", () => {
  document.querySelector("[data-request-coding]").innerHTML = codingEditor("Python", requestLabCodingCheck, requestLabCodingExplanations);
  document.querySelector("[data-request-solution-tools]").innerHTML = codingSolutionTools();
  connectCodingPractice(document.getElementById("coding"));
});
const addresses = {
  success: "https://books.example/books/7",
  missing: "https://books.example/books/9",
  dns: "https://missing.books.example/books/7",
  tls: "https://books.example/books/7"
};
const dnsStep = ["Find the server", "DNS gives the browser an IP address for books.example.", "books.example → 192.0.2.10"];
const tlsStep = ["Set up a protected connection", "The browser checks the server's certificate and sets up TLS for HTTPS.", "Certificate accepted"];
const scenarios = {
  success: [
    dnsStep,
    tlsStep,
    ["Ask for the book page", "The browser sends a GET request. The server finds the page and sends the HTML.", "GET /books/7 → 200 OK"],
    ["Show the page", "The browser reads the HTML and displays the book page.", "Book 7"]
  ],
  missing: [
    dnsStep,
    tlsStep,
    ["Ask for a missing page", "The server replies, but it could not find a page at this path.", "GET /books/9 → 404 Not Found"],
    ["Show the error page", "The browser displays the error page the server sent.", "Page not found"]
  ],
  dns: [
    ["Stop at DNS", "DNS reports that this domain name does not exist. The browser cannot connect to a web server for it.", "NXDOMAIN · no HTTP response", true]
  ],
  tls: [
    dnsStep,
    ["Stop at TLS", "In this scenario the certificate has expired. The browser blocks the page request and shows a warning.", "Certificate expired · no HTTP response", true]
  ]
};

const scenarioSelect = document.querySelector("#scenario");
const address = document.querySelector("#address");
const stages = [...document.querySelectorAll(".trace li")];
const stageTitle = document.querySelector("#stage-title");
const stageCopy = document.querySelector("#stage-copy");
const stageOutput = document.querySelector("#stage-output");
const next = document.querySelector("#next");
let step = -1;

function showStep() {
  const scenario = scenarioSelect.value;
  const steps = scenarios[scenario];
  const current = steps[step];
  address.textContent = addresses[scenario];
  stageTitle.textContent = current?.[0] ?? "Ready to start";
  stageCopy.textContent = current?.[1] ?? "Choose a scenario and run the first step.";
  stageOutput.textContent = current?.[2] ?? "";
  stageOutput.hidden = !current;
  next.disabled = step >= steps.length - 1;
  next.textContent = next.disabled ? "Trace complete" : "Next step";

  stages.forEach((stage, index) => {
    let state = "waiting";
    let label = "Waiting";
    if (index < step) {
      state = "done";
      label = "Complete";
    } else if (index === step) {
      if (current[3]) {
        state = "failed";
        label = "Stopped here";
      } else if (next.disabled) {
        state = "done";
        label = "Complete";
      } else {
        state = "active";
        label = "Current step";
      }
    } else if (current?.[3]) {
      state = "skipped";
      label = "Skipped";
    }
    stage.dataset.state = state;
    stage.querySelector("span").textContent = label;
    if (index === step) stage.setAttribute("aria-current", "step");
    else stage.removeAttribute("aria-current");
  });
}

function resetTrace() {
  step = -1;
  showStep();
}

next.addEventListener("click", () => {
  step += 1;
  showStep();
});
scenarioSelect.addEventListener("change", resetTrace);
document.querySelector("#reset").addEventListener("click", resetTrace);
document.querySelectorAll(".questions fieldset").forEach((question) => {
  question.addEventListener("change", (event) => {
    const correct = event.target.value === question.dataset.answer;
    const feedback = question.querySelector(".feedback");
    feedback.dataset.result = correct ? "pass" : "try";
    feedback.textContent = correct ? question.dataset.correct : question.dataset.retry;
  });
});
showStep();
