import { IntervalMultiMap } from "stellar-ds/interval-multi-map";

// "[)" excludes the end, so one meeting can start as another ends
const room = new IntervalMultiMap<string>({ bounds: "[)" });
room.add(9, 10, "Ada");

export const clashes = room.hasOverlap(9.5, 11); // true
export const backToBack = room.hasOverlap(10, 11); // false
