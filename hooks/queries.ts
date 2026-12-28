"use client";

import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

import { api, toQueryString } from "@/lib/api-client";
import type {
  ActivityPage,
  Attribute,
  CalendarMonth,
  TaskRecord,
  Today,
  Upcoming,
} from "@/lib/api-types";

export type Filters = Record<string, boolean | string>;

function useFilteredQuery<T>(path: string, filters: Filters) {
  return useQuery({
    queryKey: [path, filters],
    queryFn: ({ signal }) => api<T>(path + toQueryString(filters), { signal }),
    placeholderData: keepPreviousData,
  });
}

export const useToday = (filters: Filters) =>
  useFilteredQuery<Today>("today", filters);

export const useUpcoming = (filters: Filters) =>
  useFilteredQuery<Upcoming>("upcoming", filters);

export const useCalendar = (filters: Filters) =>
  useFilteredQuery<CalendarMonth>("calendar", filters);

export const useTasks = (filters: Filters) =>
  useFilteredQuery<{ tasks: TaskRecord[] }>("tasks", filters);

export function useTask(id: string | null) {
  return useQuery({
    queryKey: ["tasks", id],
    queryFn: ({ signal }) => api<{ task: TaskRecord }>(`tasks/${id}`, { signal }),
    enabled: id !== null,
  });
}

export function useAttributes() {
  return useQuery({
    queryKey: ["attributes"],
    queryFn: async ({ signal }) => {
      const { attributes } = await api<{ attributes: Attribute[] }>("attributes", {
        signal,
      });

      return attributes;
    },
  });
}

export function useActivityLog(filters: Filters) {
  return useInfiniteQuery({
    queryKey: ["activity-log", filters],
    queryFn: ({ pageParam, signal }) =>
      api<ActivityPage>(
        `activity-log${toQueryString({ ...filters, cursor: pageParam })}`,
        { signal },
      ),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextCursor,
    placeholderData: keepPreviousData,
  });
}
