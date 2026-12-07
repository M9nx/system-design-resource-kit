import { readFunctionEnv } from "../_shared/deno-env.js";
import { runtimeFromEnv } from "../_shared/runtime.js";
import { unsubscribe } from "../_shared/unsubscribe.js";

Deno.serve(request => unsubscribe(request, runtimeFromEnv(readFunctionEnv())));
