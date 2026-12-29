# TutorHub

React Native / Expo tutoring booking app with decoupled session services, Zustand persistence (`AsyncStorage`, schema v1), and a global `ErrorBoundary`.

## Key Architecture
- **Service Layer:** `src/services/sessionsService.ts`
- **State & Persistence:** Zustand `persist` middleware with `AsyncStorage` (`version: 1`, hydration tracking)
- **Error Recovery:** Global `ErrorBoundary` with fallback UI and retry
- **Filtering & Data:** `src/utils/filterSessions.ts`, `src/data/sessions.ts`

## Verification & Tests
```powershell
npx tsc --noEmit
npx jest --watchAll=false