"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type TabsRootProps = ComponentProps<typeof TabsPrimitive.Root>;
type TabsListProps = ComponentProps<typeof TabsPrimitive.List>;
type TabsTriggerProps = ComponentProps<typeof TabsPrimitive.Trigger>;
type TabsContentProps = ComponentProps<typeof TabsPrimitive.Content>;

export function Tabs(props: TabsRootProps) {
    return <TabsPrimitive.Root data-slot="tabs" {...props} />;
}

export function TabsList({ className, ...props }: TabsListProps) {
    return (
        <TabsPrimitive.List
            className={cn(
                "inline-flex h-auto items-center gap-2 rounded-md border border-zinc-200 bg-zinc-100 p-2",
                className
            )}
            data-slot="tabs-list"
            {...props}
        />
    );
}

export function TabsTrigger({ className, ...props }: TabsTriggerProps) {
    return (
        <TabsPrimitive.Trigger
            className={cn(
                "cursor-pointer rounded-sm border border-transparent px-3 py-1.5 font-heading text-sm font-semibold text-zinc-600 transition-[color,background-color,border-color,transform,box-shadow] duration-200 ease-out transform-gpu hover:scale-[1.01] active:scale-[0.98] motion-reduce:transform-none hover:border-zinc-300 hover:bg-white hover:text-heading",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white",
                "data-[state=active]:border-primary/40 data-[state=active]:bg-blue-50 data-[state=active]:text-primary",
                "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60 data-[disabled]:hover:scale-100 data-[disabled]:active:scale-100",
                className
            )}
            data-slot="tabs-trigger"
            {...props}
        />
    );
}

export function TabsContent({ className, ...props }: TabsContentProps) {
    return (
        <TabsPrimitive.Content
            className={cn(
                "animate-panel-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white",
                className
            )}
            data-slot="tabs-content"
            {...props}
        />
    );
}
