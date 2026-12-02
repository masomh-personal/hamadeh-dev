---
title: "Binary Search Tree"
slug: "binary-search-tree"
source: "dsa"
difficulty: "medium"
timeComplexity: "O(log n)"
spaceComplexity: "O(n)"
excerpt: "A generic, comparator-driven binary search tree in TypeScript with encapsulated nodes, iterative traversals, and lazy generators."
publishedAt: "2026-12-02"
tags: ["dsa", "trees", "binary-search"]
---

# Problem

Implement a generic `BinarySearchTree<T>` class in TypeScript backed by a comparator function, with encapsulated internal nodes and iterative operations.

The class should support:

- `BinarySearchTree.numbers(initialItems?)` and `BinarySearchTree.from(items, compare)` factory helpers
- `insert(value: T): this` (chainable, ignores duplicate keys where `compare(a, b) === 0`)
- `has(value: T): boolean` and `find(value: T): T | undefined`
- `delete(value: T): boolean` supporting leaf, single-child, and two-child nodes
- `min(): T | undefined`, `max(): T | undefined`, `height(): number`, `size`, `isEmpty`, and `clear()`
- Lazy generator traversals: `inOrder()`, `preOrder()`, `postOrder()`, `levelOrder()`, plus `[Symbol.iterator]()` defaulting to sorted in-order iteration

## Why Binary Search Trees Matter

Hash maps give you O(1) lookups, which makes them the right default for exact-match queries. Where hash maps fall short is ordering. A hash map cannot tell you the smallest key, the largest key, everything between `A` and `M`, or iterate in sorted order without copying and sorting every key first.

A binary search tree solves that by maintaining a simple structural rule at every node: everything in the left subtree is smaller than the node, and everything in the right subtree is larger. Every step down the tree cuts the remaining search space roughly in half on balanced data, giving you O(log n) search, insertion, deletion, and ordered traversal in one structure.

Even when you reach for a self-balancing tree (AVL, Red-Black, or a database B-Tree) in production, every one of them builds directly on this exact binary search tree model.

## Real-World Use Cases

- **In-memory ordered sets and maps**: Maintain sorted keys while data is inserted and removed dynamically, without re-sorting an array after every write.
- **Range queries and leaderboard slices**: Walk only the subtrees that fall between a lower and upper bound instead of scanning the full collection.
- **Database and storage indexes**: B-Trees and B+ Trees in PostgreSQL, MySQL, and SQLite generalize the BST invariant to wide, disk-friendly nodes.
- **Scheduling and interval tracking**: Find the next available slot, nearest timestamp, or closest price level in a financial order book.

## Constraints

- Internal `TreeNode<T>` references must stay private so callers cannot mutate `.left` or `.right` and corrupt tree ordering
- Comparator follows standard JavaScript convention: negative if `a < b`, zero if equal, positive if `a > b`
- Duplicate keys (`compare(a, b) === 0`) are ignored and do not increase `size`
- Core operations and traversals must be iterative so skewed trees do not overflow the JavaScript call stack
- Empty trees must return `undefined` for `min()`, `max()`, and `find()`, `0` for `height()`, and `false` for `has()` and `delete()`

## Examples

```typescript
// Numeric BST with default sorted iteration
const bst = BinarySearchTree.numbers([8, 3, 10, 1, 6, 14]);
[...bst]; // [1, 3, 6, 8, 10, 14]
bst.min(); // 1
bst.max(); // 14
bst.delete(8); // true
[...bst.levelOrder()]; // [10, 3, 14, 1, 6]

// Custom object lookup by key
interface User {
    id: number;
    name: string;
}

const users = BinarySearchTree.from<User>(
    [
        { id: 20, name: "Mina" },
        { id: 10, name: "Tariq" },
        { id: 30, name: "Lina" },
    ],
    (a, b) => a.id - b.id
);

users.find({ id: 10, name: "" }); // { id: 10, name: "Tariq" }
```

## Approach

1. Keep `#root`, `#size`, and `#compare` as ES private fields, with `TreeNode<T>` as an internal module-private interface.
2. **Insert and search**: Walk from `#root` in a `while` loop, branching left on `cmp < 0` and right on `cmp > 0`.
3. **Delete**: Locate the target node and its parent iteratively.
    - If the node has two children, find its in-order successor (the leftmost node in its right subtree), copy the successor's value into the target node, and splice out the successor (which is guaranteed to have at most one child).
    - If the node has zero or one child, point its parent (or `#root`) directly to the non-null child or `null`.
4. **Traversals**: Implement `inOrder`, `preOrder`, `postOrder`, and `levelOrder` as iterative ES generators (`function*`) so callers can stream values or stop early without allocating an entire result array upfront.

## Design Notes

**Why iterative instead of recursive**

Recursive tree code looks short in a textbook, and on balanced trees it works fine. The moment someone inserts 15,000 sorted IDs into an unbalanced BST, recursion blows the JavaScript call stack. Using explicit stacks for `height()`, `inOrder()`, `preOrder()`, and `postOrder()` keeps the implementation safe even on worst-case degenerate trees.

**Encapsulating `TreeNode<T>`**

Many introductory implementations export `TreeNode` and return raw node objects from `find()`. That leaks internal pointers and lets any caller accidentally break the BST invariant. Returning `T | undefined` from `find()` keeps the tree's invariants intact while still letting you look up full objects by key.

**The balancing tradeoff (be honest about worst-case O(n))**

A plain BST gives O(log n) operations when insertions arrive in roughly random order, but sorted input turns it into a linked list with O(n) height and O(n) operations. Production ordered collections use self-balancing variants like Red-Black trees, AVL trees, or B-Trees to guarantee O(log n) worst-case height at the cost of rotation logic.

## Implementation

```typescript
export type Comparator<T> = (a: T, b: T) => number;

interface TreeNode<T> {
    value: T;
    left: TreeNode<T> | null;
    right: TreeNode<T> | null;
}

const ascendingNumbers: Comparator<number> = (a, b) => a - b;

export class BinarySearchTree<T> {
    #root: TreeNode<T> | null = null;
    #size = 0;
    readonly #compare: Comparator<T>;

    constructor(compare: Comparator<T>, initialItems?: Iterable<T>) {
        this.#compare = compare;

        if (initialItems !== undefined) {
            for (const item of initialItems) {
                this.insert(item);
            }
        }
    }

    /**
     * Convenience factory for numeric binary search trees.
     */
    static numbers(initialItems?: Iterable<number>): BinarySearchTree<number> {
        return new BinarySearchTree<number>(ascendingNumbers, initialItems);
    }

    /**
     * Builds a binary search tree from an iterable and custom comparator.
     */
    static from<T>(
        items: Iterable<T>,
        compare: Comparator<T>
    ): BinarySearchTree<T> {
        return new BinarySearchTree<T>(compare, items);
    }

    get size(): number {
        return this.#size;
    }

    get isEmpty(): boolean {
        return this.#size === 0;
    }

    /**
     * Inserts a value into the tree. Duplicates (comparator === 0) are ignored.
     * Average O(log n), worst-case O(n) on skewed inputs.
     */
    insert(value: T): this {
        const newNode: TreeNode<T> = { value, left: null, right: null };

        if (this.#root === null) {
            this.#root = newNode;
            this.#size = 1;
            return this;
        }

        let current: TreeNode<T> = this.#root;
        while (true) {
            const cmp = this.#compare(value, current.value);
            if (cmp === 0) {
                return this;
            }

            if (cmp < 0) {
                if (current.left === null) {
                    current.left = newNode;
                    this.#size += 1;
                    return this;
                }
                current = current.left;
            } else {
                if (current.right === null) {
                    current.right = newNode;
                    this.#size += 1;
                    return this;
                }
                current = current.right;
            }
        }
    }

    /**
     * Returns true if a matching value exists in the tree.
     */
    has(value: T): boolean {
        return this.#findNode(value) !== null;
    }

    /**
     * Returns the stored value matching the probe, or undefined if absent.
     * Useful when T is an object compared by key.
     */
    find(value: T): T | undefined {
        return this.#findNode(value)?.value;
    }

    /**
     * Removes a matching value from the tree. Returns true if a node was deleted.
     * Handles leaf, single-child, and two-child (in-order successor) cases iteratively.
     */
    delete(value: T): boolean {
        let parent: TreeNode<T> | null = null;
        let current: TreeNode<T> | null = this.#root;

        while (current !== null) {
            const cmp = this.#compare(value, current.value);
            if (cmp === 0) {
                break;
            }
            parent = current;
            current = cmp < 0 ? current.left : current.right;
        }

        if (current === null) {
            return false;
        }

        // Case 1: Two children. Replace with in-order successor (leftmost node in right subtree),
        // then remove the successor node (which has at most one child).
        if (current.left !== null && current.right !== null) {
            let successorParent: TreeNode<T> = current;
            let successor: TreeNode<T> = current.right;

            while (successor.left !== null) {
                successorParent = successor;
                successor = successor.left;
            }

            current.value = successor.value;
            parent = successorParent;
            current = successor;
        }

        // Case 2: Zero or one child. Splice current out of the tree.
        const replacement =
            current.left !== null ? current.left : current.right;

        if (parent === null) {
            this.#root = replacement;
        } else if (parent.left === current) {
            parent.left = replacement;
        } else {
            parent.right = replacement;
        }

        this.#size -= 1;
        return true;
    }

    /**
     * Returns the smallest value in the tree, or undefined if empty.
     */
    min(): T | undefined {
        let current = this.#root;
        if (current === null) {
            return undefined;
        }

        while (current.left !== null) {
            current = current.left;
        }
        return current.value;
    }

    /**
     * Returns the largest value in the tree, or undefined if empty.
     */
    max(): T | undefined {
        let current = this.#root;
        if (current === null) {
            return undefined;
        }

        while (current.right !== null) {
            current = current.right;
        }
        return current.value;
    }

    /**
     * Returns the height of the tree (0 for empty, 1 for a single root node).
     */
    height(): number {
        if (this.#root === null) {
            return 0;
        }

        let maxDepth = 0;
        const stack: Array<{ node: TreeNode<T>; depth: number }> = [
            { node: this.#root, depth: 1 },
        ];

        while (stack.length > 0) {
            const entry = stack.pop();
            if (entry === undefined) {
                break;
            }

            if (entry.depth > maxDepth) {
                maxDepth = entry.depth;
            }
            if (entry.node.left !== null) {
                stack.push({ node: entry.node.left, depth: entry.depth + 1 });
            }
            if (entry.node.right !== null) {
                stack.push({ node: entry.node.right, depth: entry.depth + 1 });
            }
        }

        return maxDepth;
    }

    /**
     * Removes all nodes from the tree. O(1).
     */
    clear(): this {
        this.#root = null;
        this.#size = 0;
        return this;
    }

    /**
     * Yields values in ascending sorted order (left, root, right). Iterative.
     */
    *inOrder(): Generator<T, void, undefined> {
        const stack: TreeNode<T>[] = [];
        let current = this.#root;

        while (current !== null || stack.length > 0) {
            while (current !== null) {
                stack.push(current);
                current = current.left;
            }

            const node = stack.pop();
            if (node === undefined) {
                break;
            }

            yield node.value;
            current = node.right;
        }
    }

    /**
     * Yields values in pre-order (root, left, right). Iterative.
     */
    *preOrder(): Generator<T, void, undefined> {
        if (this.#root === null) {
            return;
        }

        const stack: TreeNode<T>[] = [this.#root];
        while (stack.length > 0) {
            const node = stack.pop();
            if (node === undefined) {
                break;
            }

            yield node.value;
            if (node.right !== null) {
                stack.push(node.right);
            }
            if (node.left !== null) {
                stack.push(node.left);
            }
        }
    }

    /**
     * Yields values in post-order (left, right, root). Iterative.
     */
    *postOrder(): Generator<T, void, undefined> {
        const stack: TreeNode<T>[] = [];
        let current = this.#root;
        let lastVisited: TreeNode<T> | null = null;

        while (current !== null || stack.length > 0) {
            if (current !== null) {
                stack.push(current);
                current = current.left;
                continue;
            }

            const peekNode = stack[stack.length - 1];
            if (peekNode === undefined) {
                break;
            }

            if (peekNode.right !== null && lastVisited !== peekNode.right) {
                current = peekNode.right;
            } else {
                yield peekNode.value;
                lastVisited = stack.pop() ?? null;
            }
        }
    }

    /**
     * Yields values level by level (breadth-first traversal).
     */
    *levelOrder(): Generator<T, void, undefined> {
        if (this.#root === null) {
            return;
        }

        const queue: TreeNode<T>[] = [this.#root];
        let head = 0;

        while (head < queue.length) {
            const node = queue[head] as TreeNode<T>;
            head += 1;
            yield node.value;

            if (node.left !== null) {
                queue.push(node.left);
            }
            if (node.right !== null) {
                queue.push(node.right);
            }
        }
    }

    /**
     * Default iteration yields values in sorted in-order sequence.
     */
    [Symbol.iterator](): Generator<T, void, undefined> {
        return this.inOrder();
    }

    #findNode(value: T): TreeNode<T> | null {
        let current = this.#root;

        while (current !== null) {
            const cmp = this.#compare(value, current.value);
            if (cmp === 0) {
                return current;
            }
            current = cmp < 0 ? current.left : current.right;
        }

        return null;
    }
}
```

## Complexity

- **Time**: `O(log n)` average for `insert`, `has`, `find`, `delete`, `min`, and `max` on balanced trees; `O(n)` worst case on a skewed tree; `O(n)` for all traversals and `height()`.
- **Space**: `O(n)` to store `n` nodes, plus `O(h)` stack space for iterative DFS traversals (where `h` is tree height) and `O(w)` queue space for `levelOrder` (where `w` is maximum width).

## Edge Cases Checklist

- Queries, traversals, and `delete()` on an empty tree return safe zero/undefined/false values
- Duplicate keys are ignored and never inflate `size`
- Deleting the only node resets the tree to empty cleanly
- Deleting a two-child root replaces it with its in-order successor without losing either subtree
- Deleting a missing key returns `false` and leaves `size` untouched
- Deeply skewed insertions do not trigger a stack overflow during `insert`, `height`, or traversals

## Test Coverage

The test suite in `solutions/binary-search-tree/solution.test.ts` covers:

- Sorted in-order iteration via `[Symbol.iterator]()`
- `preOrder()`, `postOrder()`, and `levelOrder()` traversal sequences
- `has()`, `find()`, `min()`, `max()`, and `height()` accuracy
- Custom object comparators and key-based lookup with `find()`
- Deletion of leaf, single-child, and two-child (root) nodes
- Empty tree, duplicate insertion, single-node deletion, missing-key deletion, and `clear()` edge cases
- Deeply skewed insertion test verifying iterative stack safety
- Deterministic 4,000-operation stress test verifying exact equivalence against a reference `Set`
