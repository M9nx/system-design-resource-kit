"use strict";

// Skulpt 1.2.0, loaded only when a learner runs a check.
// https://github.com/skulpt/skulpt (see SKULPT-LICENSE.txt).
importScripts("./skulpt.min.js");
importScripts("./skulpt-sys.js");

self.onmessage = async ({ data: { source, signature, tests } }) => {
  let output = "";
  Sk.configure({
    __future__: Sk.python3,
    execLimit: 2000,
    output: text => { output += text.slice(0, 2000 - output.length); },
    onBeforeImport: name => name === "sys" || "Use built-in Python features for this exercise.",
    read: path => path === "src/builtin/sys.js" ? "var $builtinmodule = self.$builtinmodule;" : undefined,
    inputfun: () => { throw new Sk.builtin.RuntimeError("Use the function arguments for input."); }
  });

  const errorText = error => String(error).slice(0, 500);
  try {
    const functionName = signature.slice(4, signature.indexOf("("));
    const checks = tests.map(([expression, expected], index) =>
      `def _exercise_test_${index}():\n    return ((${expression}), (${expected}))`).join("\n\n");
    const module = await Sk.misceval.asyncToPromise(() =>
      Sk.importMainWithBody("<exercise>", false, `${source}\n\n${checks}`, true));
    const solve = module.$d[functionName];
    if (!solve || !Sk.builtin.checkCallable(solve)) {
      self.postMessage({ error: `Define a function named ${functionName}.`, output });
      return;
    }

    const results = [];
    for (let index = 0; index < tests.length; index += 1) {
      try {
        const check = module.$d[`_exercise_test_${index}`];
        const pair = await Sk.misceval.asyncToPromise(() => Sk.misceval.callsimOrSuspendArray(check, []));
        const [result, expected] = pair.v;
        const sameBooleanType = (result instanceof Sk.builtin.bool) === (expected instanceof Sk.builtin.bool);
        const passed = sameBooleanType && Sk.misceval.richCompareBool(result, expected, "Eq");
        results.push({ passed, actual: Sk.misceval.objectRepr(result).slice(0, 150) });
      } catch (error) {
        results.push({ passed: false, error: errorText(error) });
      }
    }
    self.postMessage({ results, output });
  } catch (error) {
    self.postMessage({ error: errorText(error), output });
  }
};
