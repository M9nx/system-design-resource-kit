import { readFunctionEnv } from "../_shared/deno-env.js";
import { labCount } from "../_shared/lab-count.js";
import { runtimeFromEnv } from "../_shared/runtime.js";

Deno.serve(request => labCount(request, runtimeFromEnv(readFunctionEnv())));
