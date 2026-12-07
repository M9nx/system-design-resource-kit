import { readFunctionEnv } from "../_shared/deno-env.js";
import { exportProgress } from "../_shared/export-progress.js";
import { runtimeFromEnv } from "../_shared/runtime.js";

Deno.serve(request => exportProgress(request, runtimeFromEnv(readFunctionEnv())));
