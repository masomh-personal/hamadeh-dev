import { LRUCache } from "stellar-ds/lru-cache";

const cache = new LRUCache<string, string>(2);
cache.set("ada", "Ada Lovelace");
cache.set("alan", "Alan Turing");
cache.get("ada");
cache.set("grace", "Grace Hopper"); // Alan gets evicted

export const hasAlan = cache.has("alan"); // false
export const hasAda = cache.has("ada"); // true
