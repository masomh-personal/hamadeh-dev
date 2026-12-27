import { RadixTree } from "stellar-ds/radix-tree";

const commands = new RadixTree<string>();
commands.set("cart", "Open cart");
commands.set("catalog", "Browse catalog");
commands.set("checkout", "Check out");

// Visits only the keys that start with "ca"
export const matches = Array.from(
    commands.prefixEntries("ca"),
    ([, label]) => label
); // ["Open cart", "Browse catalog"]
