import { readFunctionEnv } from "../_shared/deno-env.js";
import { runtimeFromEnv } from "../_shared/runtime.js";
import { subscribe } from "../_shared/subscribe.js";

Deno.serve(request => subscribe(request, runtimeFromEnv(readFunctionEnv())));
