import { start } from "@tanstack/react-start";
import { getRouter } from "./router";

const router = getRouter();
start({ router });
