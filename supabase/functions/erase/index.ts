import { readFunctionEnv } from "../_shared/deno-env.js";
import { erase } from "../_shared/erase.js";
import { runtimeFromEnv } from "../_shared/runtime.js";

Deno.serve(request => erase(request, runtimeFromEnv(readFunctionEnv())));
