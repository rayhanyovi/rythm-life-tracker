"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";
import type { Attribute, Today, TodayItem } from "@/lib/api-types";

type WriteOptions<TInput> = {
  request: (input: TInput) => Promise<unknown>;
  success?: (input: TInput) => string;
};

/**
 * A write followed by a refresh. Every screen reads the same tasks, so any
 * change can affect all of them and cached data is refreshed as a whole.
 */
function useWrite<TInput>({ request, success }: WriteOptions<TInput>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: request,
    onSuccess: (_, input) => {
      if (success) {
        toast.success(success(input));
      }

      return queryClient.invalidateQueries();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}

export type TaskInput = {
  attributeId: string;
  cadence?: string;
  description: string | null;
  dueDate?: string | null;
  isActive: boolean;
  taskKind?: string;
  title: string;
};

export const useSaveTask = () =>
  useWrite({
    request: ({ id, input }: { id: string | null; input: TaskInput }) =>
      id
        ? api(`tasks/${id}`, { method: "PATCH", body: input })
        : api("tasks", { method: "POST", body: input }),
    success: ({ id }) => (id ? "Task saved" : "Task added"),
  });

export const useDeleteTask = () =>
  useWrite({
    request: (id: string) => api(`tasks/${id}`, { method: "DELETE" }),
    success: () => "Task deleted",
  });

export const useSaveNote = () =>
  useWrite({
    request: ({ completionId, note }: { completionId: string; note: string }) =>
      api(`completions/${completionId}`, { method: "PATCH", body: { note } }),
    success: () => "Note saved",
  });

export const useDeleteCompletion = () =>
  useWrite({
    request: (id: string) => api(`completions/${id}`, { method: "DELETE" }),
    success: () => "Completion removed",
  });

export const useCreateAttribute = () =>
  useWrite({
    request: (name: string) =>
      api("attributes", { method: "POST", body: { name } }),
    success: (name) => `${name} added`,
  });

export const useRenameAttribute = () =>
  useWrite({
    request: ({ id, name }: { id: string; name: string }) =>
      api(`attributes/${id}`, { method: "PATCH", body: { name } }),
    success: () => "Attribute renamed",
  });

export const useDeleteAttribute = () =>
  useWrite({
    request: (id: string) => api(`attributes/${id}`, { method: "DELETE" }),
    success: () => "Attribute deleted",
  });

export const useSeedAttributes = () =>
  useWrite({
    request: () => api("bootstrap/default-attributes", { method: "POST" }),
    success: () => "Starter attributes added",
  });

export function useReorderAttributes() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (attributes: Attribute[]) =>
      api("attributes/reorder", {
        method: "POST",
        body: { attributeIds: attributes.map(({ id }) => id) },
      }),
    onMutate: async (attributes) => {
      await queryClient.cancelQueries({ queryKey: ["attributes"] });
      queryClient.setQueryData(["attributes"], attributes);
    },
    onError: (error) => {
      toast.error(error.message);
    },
    onSettled: () => queryClient.invalidateQueries(),
  });
}

function applyToggle(item: TodayItem, isCompleted: boolean): TodayItem {
  return {
    ...item,
    isCompletedNow: isCompleted,
    completionId: null,
    note: isCompleted ? item.note : null,
    streak: item.streak === null ? null : item.streak + (isCompleted ? 1 : -1),
    recentPeriods: item.recentPeriods?.with(-1, isCompleted) ?? null,
  };
}

/** Checks a task on or off. The screen updates at once and rolls back on error. */
export function useToggleTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["toggle"],
    mutationFn: ({
      isCompleted,
      note,
      taskId,
    }: {
      isCompleted: boolean;
      note?: string;
      taskId: string;
    }) =>
      isCompleted
        ? api(`tasks/${taskId}/current-completion`, {
            method: "PUT",
            body: { note },
          })
        : api(`tasks/${taskId}/current-completion`, { method: "DELETE" }),
    onMutate: async ({ isCompleted, taskId }) => {
      await queryClient.cancelQueries({ queryKey: ["today"] });

      const snapshots = queryClient.getQueriesData<Today>({ queryKey: ["today"] });

      queryClient.setQueriesData<Today>(
        { queryKey: ["today"] },
        (today) =>
          today && {
            ...today,
            items: today.items.map((item) =>
              item.taskId === taskId && item.isCompletedNow !== isCompleted
                ? applyToggle(item, isCompleted)
                : item,
            ),
          },
      );

      return snapshots;
    },
    onError: (error, _, snapshots) => {
      for (const [queryKey, data] of snapshots ?? []) {
        queryClient.setQueryData(queryKey, data);
      }

      toast.error(error.message);
    },
    onSettled: () => {
      // While other checks are in flight, a refresh would undo them on screen.
      if (queryClient.isMutating({ mutationKey: ["toggle"] }) === 1) {
        return queryClient.invalidateQueries();
      }
    },
  });
}
