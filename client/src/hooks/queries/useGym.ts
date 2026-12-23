import { clearSavedSession } from "@/utils/savedSession"
import { QUERY_KEYS } from "@/constants/queryKeys"
import { WorkoutService } from "@/services/WorkoutService"
import { toDateKey } from "@/utils/date"
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

// The plan being followed. data null = none.
export const useActivePlan = () =>
  useQuery({ queryKey: QUERY_KEYS.activePlan, queryFn: ({ signal }) => WorkoutService.getActivePlan({ signal }) })

// One plan (1r). data null = no such plan.
export const usePlan = (id: string) =>
  useQuery({ queryKey: QUERY_KEYS.plan(id), queryFn: ({ signal }) => WorkoutService.getPlan(id, { signal }) })

// Every plan, whatever its status (All plans, 1q).
export const usePlans = () =>
  useQuery({ queryKey: QUERY_KEYS.plans, queryFn: ({ signal }) => WorkoutService.getPlans({ signal }) })

export const useCreatePlan = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: WorkoutService.createPlan,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.plans }),
  })
}

// The user's splits, their own first.
export const useSplits = () =>
  useQuery({ queryKey: QUERY_KEYS.splits, queryFn: ({ signal }) => WorkoutService.getSplits({ signal }) })

// One split. data null = no such split.
export const useSplit = (id: string) =>
  useQuery({ queryKey: QUERY_KEYS.split(id), queryFn: ({ signal }) => WorkoutService.getSplit(id, { signal }) })

export const useUpdateSplit = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: WorkoutService.updateSplit,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.splits }),
  })
}

// Plans built on the split, so saving can ask which to update.
export const usePlansUsingSplit = (splitId: string | undefined) =>
  useQuery({
    queryKey: QUERY_KEYS.plansUsingSplit(splitId ?? ""),
    queryFn: ({ signal }) => WorkoutService.getPlansUsingSplit(splitId!, { signal }),
    enabled: splitId !== undefined,
  })

export const useUpdatePlansFromSplit = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: WorkoutService.updatePlansFromSplit,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.plans }),
  })
}

export const useCreateSplit = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: WorkoutService.createSplit,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.splits }),
  })
}

export const useCreateExercise = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: WorkoutService.createExercise,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.exercises }),
  })
}

// The exercise library, by name.
export const useExercises = () =>
  useQuery({ queryKey: QUERY_KEYS.exercises, queryFn: ({ signal }) => WorkoutService.getExercises({ signal }) })

// Muscles, equipment, record types and weight units to choose from. Fetched once per session.
export const useExerciseOptions = () =>
  useQuery({
    queryKey: QUERY_KEYS.exerciseOptions,
    queryFn: ({ signal }) => WorkoutService.getExerciseOptions({ signal }),
    staleTime: Infinity,
  })

export const useTemplates = () =>
  useQuery({ queryKey: QUERY_KEYS.templates, queryFn: ({ signal }) => WorkoutService.getTemplates({ signal }) })

// The last workout finished before `date`. data null = none yet.
export const useLastSession = (date: Date) => {
  const key = toDateKey(date)
  return useQuery({
    queryKey: QUERY_KEYS.lastSession(key),
    queryFn: ({ signal }) => WorkoutService.getLastSession(key, { signal }),
  })
}

// Every finished workout, newest first, without its sets.
export const useSessions = () =>
  useQuery({ queryKey: QUERY_KEYS.sessions, queryFn: ({ signal }) => WorkoutService.getSessions({ signal }) })

// The workout done on `date`, with every set; undefined = don't fetch yet. data null = none that day.
export const useSession = (date: Date | undefined) => {
  const key = date ? toDateKey(date) : ""
  return useQuery({
    queryKey: QUERY_KEYS.session(key),
    queryFn: ({ signal }) => WorkoutService.getSession(key, { signal }),
    enabled: date !== undefined,
    // Moving between days keeps the last one on screen until the new one arrives, instead of blinking.
    placeholderData: keepPreviousData,
  })
}

// The sets last done for each exercise, by exercise id (the workout session's Previous column).
export const usePreviousSets = (exerciseIds: string[]) =>
  useQuery({
    queryKey: QUERY_KEYS.previousSets(exerciseIds),
    queryFn: ({ signal }) => WorkoutService.getPreviousSets(exerciseIds, { signal }),
    enabled: exerciseIds.length > 0,
    // An exercise added mid-session changes the ids: keep the others' numbers on screen meanwhile.
    placeholderData: keepPreviousData,
  })

// Saves a finished workout; the last-session queries (Gym, Home) refetch.
export const useFinishSession = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: WorkoutService.finishSession,
    // Cleared here, not on the page, so it happens even if the page is left while saving.
    onSuccess: (_, session) => {
      clearSavedSession(session.date)
      return queryClient.invalidateQueries({ queryKey: ["sessions"] })
    },
  })
}
