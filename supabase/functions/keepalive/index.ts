import { readFunctionEnv } from "../_shared/deno-env.js";
import { keepalive } from "../_shared/keepalive.js";
import { runtimeFromEnv } from "../_shared/runtime.js";

Deno.serve(request => keepalive(request, runtimeFromEnv(readFunctionEnv())));
