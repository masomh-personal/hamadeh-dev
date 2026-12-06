import { useRef, useState } from "react";
import { Deque } from "stellar-ds/deque";
import { DoublyLinkedList, type ListNode } from "stellar-ds/linked-list";
import { Queue } from "stellar-ds/queue";
import { RingBuffer } from "stellar-ds/ring-buffer";
import { Stack } from "stellar-ds/stack";
import { getStructureById, type StructureId } from "@/lib/stellar-ds-catalog";
import {
    controlButtonClasses,
    pillSelectorClasses,
    primaryControlButtonClasses,
    WorkbenchFrame,
} from "./WorkbenchFrame";

type LinearStructureId =
    | "stack"
    | "queue"
    | "deque"
    | "linked-list"
    | "ring-buffer";

const LINEAR_IDS: readonly LinearStructureId[] = [
    "stack",
    "queue",
    "deque",
    "linked-list",
    "ring-buffer",
];

const RING_CAPACITY = 5;

interface LinearWorkbenchProps {
    selectedId: StructureId;
    onSelectStructure: (id: StructureId) => void;
}

function isLinearId(id: StructureId): id is LinearStructureId {
    return (LINEAR_IDS as readonly string[]).includes(id);
}

interface LinkedListBundle {
    list: DoublyLinkedList<string>;
    nodes: Map<string, ListNode<string>>;
}

function createInitialLinkedList(): LinkedListBundle {
    const list = new DoublyLinkedList<string>();
    const nodes = new Map<string, ListNode<string>>();
    for (const label of ["alpha", "beta", "gamma", "delta"]) {
        nodes.set(label, list.pushBack(label));
    }
    return { list, nodes };
}

export function LinearWorkbench({
    selectedId,
    onSelectStructure,
}: LinearWorkbenchProps): React.ReactElement {
    const activeId: LinearStructureId = isLinearId(selectedId)
        ? selectedId
        : "stack";

    // Stack
    const [stack] = useState<Stack<string>>(() =>
        Stack.from(["parse()", "typecheck()", "bundle()"])
    );
    const [stackItems, setStackItems] = useState<string[]>(() =>
        stack.toArray()
    );
    const [stackLog, setStackLog] = useState(
        "Top of stack is bundle() — LIFO order"
    );
    const stackCounterRef = useRef(4);

    // Queue
    const [queue] = useState<Queue<string>>(() =>
        Queue.from(["req-101", "req-102", "req-103"])
    );
    const [queueItems, setQueueItems] = useState<string[]>(() =>
        queue.toArray()
    );
    const [queueLog, setQueueLog] = useState(
        "Front of queue is req-101 — FIFO order"
    );
    const queueCounterRef = useRef(104);

    // Deque
    const [deque] = useState<Deque<string>>(() => Deque.from(["B", "C", "D"]));
    const [dequeItems, setDequeItems] = useState<string[]>(() =>
        deque.toArray()
    );
    const [dequeLog, setDequeLog] = useState(
        "O(1) push/pop on both ends with power-of-2 ring buffer"
    );
    const dequeCounterRef = useRef(1);

    // DoublyLinkedList
    const [listBundle] = useState<LinkedListBundle>(() =>
        createInitialLinkedList()
    );
    const [listItems, setListItems] = useState<string[]>(() =>
        listBundle.list.toArray()
    );
    const [listLog, setListLog] = useState(
        "Click any node handle to moveToFront, moveToBack, or remove in O(1)"
    );
    const listCounterRef = useRef(1);

    // RingBuffer
    const [ring] = useState<RingBuffer<string>>(() =>
        RingBuffer.from(["12ms", "18ms", "15ms", "22ms"], RING_CAPACITY)
    );
    const [ringItems, setRingItems] = useState<string[]>(() => ring.toArray());
    const [ringLog, setRingLog] = useState(
        "Capacity 5 — once full, push() overwrites the oldest slot with zero resizing"
    );
    const ringTickRef = useRef(5);

    const meta = getStructureById(activeId);

    const metrics =
        activeId === "stack"
            ? [
                  { label: "size", value: stackItems.length },
                  { label: "peek()", value: stackItems[0] ?? "—" },
              ]
            : activeId === "queue"
              ? [
                    { label: "size", value: queueItems.length },
                    { label: "peek()", value: queueItems[0] ?? "—" },
                ]
              : activeId === "deque"
                ? [
                      { label: "size", value: dequeItems.length },
                      {
                          label: "front / back",
                          value: `${dequeItems[0] ?? "—"} / ${dequeItems[dequeItems.length - 1] ?? "—"}`,
                      },
                  ]
                : activeId === "linked-list"
                  ? [
                        { label: "size", value: listItems.length },
                        {
                            label: "head -> tail",
                            value: `${listItems[0] ?? "—"} -> ${listItems[listItems.length - 1] ?? "—"}`,
                        },
                    ]
                  : [
                        {
                            label: "size / cap",
                            value: `${ringItems.length} / ${RING_CAPACITY}`,
                        },
                        {
                            label: "isFull",
                            value:
                                ringItems.length === RING_CAPACITY
                                    ? "true"
                                    : "false",
                        },
                    ];

    return (
        <div className="space-y-5">
            <fieldset className="flex flex-wrap gap-2">
                <legend className="sr-only">Select linear structure</legend>
                {LINEAR_IDS.map((id) => {
                    const item = getStructureById(id);
                    return (
                        <button
                            key={id}
                            type="button"
                            onClick={() => onSelectStructure(id)}
                            aria-pressed={activeId === id}
                            className={pillSelectorClasses(activeId === id)}
                        >
                            {item.name}
                        </button>
                    );
                })}
            </fieldset>

            <WorkbenchFrame meta={meta} metrics={metrics}>
                {activeId === "stack" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                className={primaryControlButtonClasses}
                                onClick={() => {
                                    const label = `frame_${stackCounterRef.current++}()`;
                                    stack.push(label);
                                    setStackItems(stack.toArray());
                                    setStackLog(`push("${label}") -> O(1)`);
                                }}
                            >
                                push()
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                disabled={stackItems.length === 0}
                                onClick={() => {
                                    const popped = stack.pop();
                                    setStackItems(stack.toArray());
                                    setStackLog(
                                        `pop() -> "${popped ?? "undefined"}"`
                                    );
                                }}
                            >
                                pop()
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                onClick={() => {
                                    stack.clear();
                                    stack
                                        .push("parse()")
                                        .push("typecheck()")
                                        .push("bundle()");
                                    stackCounterRef.current = 4;
                                    setStackItems(stack.toArray());
                                    setStackLog("Reset stack to 3 call frames");
                                }}
                            >
                                Reset
                            </button>
                        </div>

                        <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                            <p className="font-mono text-[0.7rem] uppercase tracking-wider text-content-muted">
                                LIFO Iteration Order (Top -&gt; Bottom)
                            </p>
                            {stackItems.length === 0 ? (
                                <p className="mt-3 font-mono text-xs text-content-muted">
                                    Stack is empty.
                                </p>
                            ) : (
                                <div className="mt-3 flex flex-col gap-2">
                                    {stackItems.map((item, idx) => (
                                        <div
                                            key={`${item}-${idx}`}
                                            className={`flex items-center justify-between rounded-md border px-3 py-2 font-mono text-xs ${
                                                idx === 0
                                                    ? "border-primary/50 bg-primary/14 font-semibold text-primary"
                                                    : "border-(--border) bg-surface text-heading"
                                            }`}
                                        >
                                            <span>{item}</span>
                                            <span className="text-[0.65rem] text-content-muted">
                                                {idx === 0
                                                    ? "TOP (peek)"
                                                    : `depth ${idx}`}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <p className="mt-3 font-mono text-xs text-content-muted">
                                {stackLog}
                            </p>
                        </div>
                    </div>
                ) : null}

                {activeId === "queue" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                className={primaryControlButtonClasses}
                                onClick={() => {
                                    const label = `req-${queueCounterRef.current++}`;
                                    queue.enqueue(label);
                                    setQueueItems(queue.toArray());
                                    setQueueLog(`enqueue("${label}") -> O(1)`);
                                }}
                            >
                                enqueue()
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                disabled={queueItems.length === 0}
                                onClick={() => {
                                    const item = queue.dequeue();
                                    setQueueItems(queue.toArray());
                                    setQueueLog(
                                        `dequeue() -> "${item ?? "undefined"}"`
                                    );
                                }}
                            >
                                dequeue()
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                onClick={() => {
                                    queue.clear();
                                    queue
                                        .enqueue("req-101")
                                        .enqueue("req-102")
                                        .enqueue("req-103");
                                    queueCounterRef.current = 104;
                                    setQueueItems(queue.toArray());
                                    setQueueLog("Reset FIFO queue");
                                }}
                            >
                                Reset
                            </button>
                        </div>

                        <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                            <p className="font-mono text-[0.7rem] uppercase tracking-wider text-content-muted">
                                FIFO Order (Front -&gt; Back)
                            </p>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                {queueItems.length === 0 ? (
                                    <span className="font-mono text-xs text-content-muted">
                                        Queue is empty.
                                    </span>
                                ) : (
                                    queueItems.map((item, idx) => (
                                        <div
                                            key={`${item}-${idx}`}
                                            className={`rounded-md border px-3 py-2 font-mono text-xs ${
                                                idx === 0
                                                    ? "border-secondary/50 bg-secondary/14 font-semibold text-secondary"
                                                    : "border-(--border) bg-surface text-heading"
                                            }`}
                                        >
                                            <span>{item}</span>
                                            {idx === 0 ? (
                                                <span className="ml-1.5 text-[0.65rem] opacity-80">
                                                    FRONT
                                                </span>
                                            ) : null}
                                        </div>
                                    ))
                                )}
                            </div>
                            <p className="mt-3 font-mono text-xs text-content-muted">
                                {queueLog}
                            </p>
                        </div>
                    </div>
                ) : null}

                {activeId === "deque" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                className={primaryControlButtonClasses}
                                onClick={() => {
                                    const label = `F${dequeCounterRef.current++}`;
                                    deque.pushFront(label);
                                    setDequeItems(deque.toArray());
                                    setDequeLog(`pushFront("${label}")`);
                                }}
                            >
                                pushFront()
                            </button>
                            <button
                                type="button"
                                className={primaryControlButtonClasses}
                                onClick={() => {
                                    const label = `B${dequeCounterRef.current++}`;
                                    deque.pushBack(label);
                                    setDequeItems(deque.toArray());
                                    setDequeLog(`pushBack("${label}")`);
                                }}
                            >
                                pushBack()
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                disabled={dequeItems.length === 0}
                                onClick={() => {
                                    const removed = deque.popFront();
                                    setDequeItems(deque.toArray());
                                    setDequeLog(
                                        `popFront() -> "${removed ?? "undefined"}"`
                                    );
                                }}
                            >
                                popFront()
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                disabled={dequeItems.length === 0}
                                onClick={() => {
                                    const removed = deque.popBack();
                                    setDequeItems(deque.toArray());
                                    setDequeLog(
                                        `popBack() -> "${removed ?? "undefined"}"`
                                    );
                                }}
                            >
                                popBack()
                            </button>
                        </div>

                        <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                            <p className="font-mono text-[0.7rem] uppercase tracking-wider text-content-muted">
                                Indexed Deque (supports negative indexing like
                                at(-1))
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {dequeItems.length === 0 ? (
                                    <span className="font-mono text-xs text-content-muted">
                                        Deque is empty.
                                    </span>
                                ) : (
                                    dequeItems.map((item, idx) => (
                                        <div
                                            key={`${item}-${idx}`}
                                            className="rounded-md border border-(--border) bg-surface px-3 py-2 text-center font-mono text-xs"
                                        >
                                            <div className="font-semibold text-heading">
                                                {item}
                                            </div>
                                            <div className="text-[0.65rem] text-content-muted">
                                                [{idx}] / [
                                                {idx - dequeItems.length}]
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                            <p className="mt-3 font-mono text-xs text-content-muted">
                                {dequeLog}
                            </p>
                        </div>
                    </div>
                ) : null}

                {activeId === "linked-list" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                className={primaryControlButtonClasses}
                                onClick={() => {
                                    const label = `node-${listCounterRef.current++}`;
                                    const handle =
                                        listBundle.list.pushBack(label);
                                    listBundle.nodes.set(label, handle);
                                    setListItems(listBundle.list.toArray());
                                    setListLog(
                                        `pushBack("${label}") -> returned owner-tracked ListNode handle`
                                    );
                                }}
                            >
                                pushBack()
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                onClick={() => {
                                    listBundle.list.clear();
                                    listBundle.nodes.clear();
                                    for (const label of [
                                        "alpha",
                                        "beta",
                                        "gamma",
                                        "delta",
                                    ]) {
                                        listBundle.nodes.set(
                                            label,
                                            listBundle.list.pushBack(label)
                                        );
                                    }
                                    listCounterRef.current = 1;
                                    setListItems(listBundle.list.toArray());
                                    setListLog("Reset doubly linked list");
                                }}
                            >
                                Reset
                            </button>
                        </div>

                        <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                            <p className="font-mono text-[0.7rem] uppercase tracking-wider text-content-muted">
                                Owner-Tracked ListNode Handles (O(1) pointer
                                rewiring)
                            </p>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                {listItems.length === 0 ? (
                                    <span className="font-mono text-xs text-content-muted">
                                        List is empty.
                                    </span>
                                ) : (
                                    listItems.map((label, idx) => (
                                        <div
                                            key={label}
                                            className="flex items-center gap-2"
                                        >
                                            <div className="rounded-md border border-(--border) bg-surface p-2 font-mono text-xs">
                                                <div className="font-semibold text-heading">
                                                    {label}
                                                </div>
                                                <div className="mt-1.5 flex gap-1">
                                                    <button
                                                        type="button"
                                                        className="cursor-pointer rounded border border-primary/40 bg-primary/10 px-1.5 py-0.5 text-[0.65rem] text-primary hover:bg-primary/20"
                                                        onClick={() => {
                                                            const node =
                                                                listBundle.nodes.get(
                                                                    label
                                                                );
                                                            if (!node) return;
                                                            listBundle.list.moveToFront(
                                                                node
                                                            );
                                                            setListItems(
                                                                listBundle.list.toArray()
                                                            );
                                                            setListLog(
                                                                `moveToFront(node("${label}")) in O(1)`
                                                            );
                                                        }}
                                                    >
                                                        Front
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="cursor-pointer rounded border border-secondary/40 bg-secondary/10 px-1.5 py-0.5 text-[0.65rem] text-secondary hover:bg-secondary/20"
                                                        onClick={() => {
                                                            const node =
                                                                listBundle.nodes.get(
                                                                    label
                                                                );
                                                            if (!node) return;
                                                            listBundle.list.moveToBack(
                                                                node
                                                            );
                                                            setListItems(
                                                                listBundle.list.toArray()
                                                            );
                                                            setListLog(
                                                                `moveToBack(node("${label}")) in O(1)`
                                                            );
                                                        }}
                                                    >
                                                        Back
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="cursor-pointer rounded border border-danger/40 bg-danger/10 px-1.5 py-0.5 text-[0.65rem] text-danger hover:bg-danger/20"
                                                        onClick={() => {
                                                            const node =
                                                                listBundle.nodes.get(
                                                                    label
                                                                );
                                                            if (!node) return;
                                                            listBundle.list.remove(
                                                                node
                                                            );
                                                            listBundle.nodes.delete(
                                                                label
                                                            );
                                                            setListItems(
                                                                listBundle.list.toArray()
                                                            );
                                                            setListLog(
                                                                `remove(node("${label}")) in O(1)`
                                                            );
                                                        }}
                                                    >
                                                        Del
                                                    </button>
                                                </div>
                                            </div>
                                            {idx < listItems.length - 1 ? (
                                                <span
                                                    aria-hidden="true"
                                                    className="font-mono text-xs text-content-muted"
                                                >
                                                    &lt;-&gt;
                                                </span>
                                            ) : null}
                                        </div>
                                    ))
                                )}
                            </div>
                            <p className="mt-3 font-mono text-xs text-content-muted">
                                {listLog}
                            </p>
                        </div>
                    </div>
                ) : null}

                {activeId === "ring-buffer" ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                className={primaryControlButtonClasses}
                                onClick={() => {
                                    const ms = `${10 + ((ringTickRef.current * 7) % 35)}ms (#${ringTickRef.current++})`;
                                    const wasFull = ring.isFull;
                                    const oldest = ring.peekFront();
                                    ring.push(ms);
                                    setRingItems(ring.toArray());
                                    setRingLog(
                                        wasFull
                                            ? `push("${ms}") -> overwrote oldest sample "${oldest}"`
                                            : `push("${ms}") -> appended without resizing`
                                    );
                                }}
                            >
                                push() sample
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                disabled={ringItems.length === 0}
                                onClick={() => {
                                    const removed = ring.popFront();
                                    setRingItems(ring.toArray());
                                    setRingLog(
                                        `popFront() -> "${removed ?? "undefined"}"`
                                    );
                                }}
                            >
                                popFront()
                            </button>
                            <button
                                type="button"
                                className={controlButtonClasses}
                                onClick={() => {
                                    ring.clear();
                                    for (const sample of [
                                        "12ms",
                                        "18ms",
                                        "15ms",
                                        "22ms",
                                    ]) {
                                        ring.push(sample);
                                    }
                                    ringTickRef.current = 5;
                                    setRingItems(ring.toArray());
                                    setRingLog(
                                        "Reset fixed-capacity RingBuffer (capacity 5)"
                                    );
                                }}
                            >
                                Reset
                            </button>
                        </div>

                        <div className="rounded-lg border border-(--border) bg-surface-bar p-4">
                            <p className="font-mono text-[0.7rem] uppercase tracking-wider text-content-muted">
                                Fixed 5-Slot Window (Oldest -&gt; Newest)
                            </p>
                            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                                {Array.from(
                                    { length: RING_CAPACITY },
                                    (_, slot) => {
                                        const val = ringItems[slot];
                                        const isNewest =
                                            slot === ringItems.length - 1 &&
                                            val !== undefined;
                                        return (
                                            <div
                                                key={slot}
                                                className={`rounded-md border px-3 py-2.5 text-center font-mono text-xs ${
                                                    val === undefined
                                                        ? "border-dashed border-(--border) text-content-muted"
                                                        : isNewest
                                                          ? "border-tertiary/55 bg-tertiary/14 font-semibold text-tertiary"
                                                          : "border-(--border) bg-surface text-heading"
                                                }`}
                                            >
                                                <div>{val ?? "empty"}</div>
                                                <div className="mt-0.5 text-[0.65rem] text-content-muted">
                                                    {slot === 0 &&
                                                    val !== undefined
                                                        ? "oldest"
                                                        : isNewest
                                                          ? "newest"
                                                          : `slot ${slot}`}
                                                </div>
                                            </div>
                                        );
                                    }
                                )}
                            </div>
                            <p className="mt-3 font-mono text-xs text-content-muted">
                                {ringLog}
                            </p>
                        </div>
                    </div>
                ) : null}
            </WorkbenchFrame>
        </div>
    );
}
