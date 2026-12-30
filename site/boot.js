"use strict";

if (typeof document !== "undefined") {
  const bootNode = document.getElementById("boot");
  if (bootNode && bootNode.textContent) window.__boot = JSON.parse(bootNode.textContent);
}
