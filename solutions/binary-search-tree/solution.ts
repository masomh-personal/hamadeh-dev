/**
 * Binary Search Tree
 * Difficulty: Medium
 * Topics: Tree, Binary Search Tree, Data Structures
 */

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
