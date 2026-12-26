import { PriorityQueue } from "stellar-ds/priority-queue";

interface Job {
    name: string;
    priority: number;
}

const jobs = new PriorityQueue<Job>((a, b) => a.priority - b.priority);
jobs.enqueue({ name: "send newsletter", priority: 3 });
jobs.enqueue({ name: "charge card", priority: 1 });

export const nextJob = jobs.dequeue()?.name; // "charge card"
