"use client"

import { createContext, useContext, useReducer, type ReactNode } from "react"
import { initialPractice, practiceReducer } from "@/lib/game/practice"

function useSessionState() {
  const [state, dispatch] = useReducer(practiceReducer, initialPractice)
  return { showOpener: state.nextId === 1, drill: state.drill, darts: state.throws[state.drill], dispatch }
}

const Session = createContext<ReturnType<typeof useSessionState> | null>(null)

export function PracticeProvider({ children }: { children: ReactNode }) {
  const session = useSessionState()
  return <Session.Provider value={session}>{children}</Session.Provider>
}

export function usePractice() {
  const session = useContext(Session)
  if (!session) throw new Error("Missing practice provider")
  return session
}
