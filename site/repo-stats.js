"use strict";

if (typeof document !== "undefined" && typeof fetch === "function") {
  fetch("https://api.github.com/repos/M9nx/system-design-resource-kit")
    .then(response => response.ok ? response.json() : null)
    .then(repo => {
      if (!repo) return;
      const count = new Intl.NumberFormat("en");
      const label = (id, value, one, many) => {
        const text = document.querySelector("#" + id + " span");
        if (text && Number.isFinite(value)) text.textContent = count.format(value) + " " + (value === 1 ? one : many);
      };
      label("repo-stars", repo.stargazers_count, "star", "stars");
      label("repo-forks", repo.forks_count, "fork", "forks");
    })
    .catch(() => {});
}
