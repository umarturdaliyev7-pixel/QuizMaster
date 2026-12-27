/** Testlar uchun: kengaytmasiz importlarni yoqish (node --import ./tests/setup.mjs) */
import { register } from "node:module";

register("./resolve-hook.mjs", import.meta.url);
