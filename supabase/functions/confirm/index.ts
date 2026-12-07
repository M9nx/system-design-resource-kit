import { confirm } from "../_shared/confirm.js";
import { readFunctionEnv } from "../_shared/deno-env.js";
import { runtimeFromEnv } from "../_shared/runtime.js";

Deno.serve(request => confirm(request, runtimeFromEnv(readFunctionEnv())));
