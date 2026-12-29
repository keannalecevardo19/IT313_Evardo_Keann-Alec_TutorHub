import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type BookingStatus = 'confirmed' | 'cancelled';

export type Booking = {
  id: string;
  sessionId: string | number;
  studentName: string;
  notes?: string;
  createdAt: string;
  status: BookingStatus;
  updatedAt?: string;
};

type PersistedBookingState = {
  bookings: Booking[];
};

type BookingStore = {
  bookings: Booking[];
  hasHydrated: boolean;
  storageError: string | null;
  setHasHydrated: (value: boolean) => void;
  setStorageError: (error: string | null) => void;
  addBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'status'>) => void;
  cancelBooking: (bookingId: string) => void;
  updateBookingNotes: (bookingId: string, notes: string) => void;
  clearBookings: () => void;
  isSessionBooked: (sessionId: string | number) => boolean;
};

function normalizeLegacyBookings(rawBookings: unknown): Booking[] {
  if (!Array.isArray(rawBookings)) {
    return [];
  }

  return rawBookings
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id.length > 0 ? item.id : `migrated-${idx}`,
      sessionId:
        typeof item.sessionId === 'string' || typeof item.sessionId === 'number'
          ? item.sessionId
          : '',
      studentName:
        typeof item.studentName === 'string' && item.studentName.trim().length > 0
          ? item.studentName.trim()
          : 'Student',
      notes: typeof item.notes === 'string' ? item.notes.trim() : undefined,
      createdAt:
        typeof item.createdAt === 'string' && item.createdAt.length > 0
          ? item.createdAt
          : new Date().toLocaleDateString(),
      status: item.status === 'cancelled' ? 'cancelled' : 'confirmed',
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : undefined,
    }));
}

export const useBookingStore = create<BookingStore>()(
  persist(
    (set, get) => ({
      bookings: [],
      hasHydrated: false,
      storageError: null,

      setHasHydrated: (value) => set({ hasHydrated: value }),
      setStorageError: (error) => set({ storageError: error }),

      addBooking: ({ sessionId, studentName, notes }) =>
        set((state) => {
          const normalizedId = String(sessionId);
          const alreadyExists = state.bookings.some(
            (b) => String(b.sessionId) === normalizedId && b.status !== 'cancelled'
          );
          if (alreadyExists) {
            return state;
          }

          const now = new Date().toLocaleDateString();
          const newBooking: Booking = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            sessionId,
            studentName: studentName.trim() || 'Student',
            notes: notes?.trim() || undefined,
            createdAt: now,
            status: 'confirmed',
          };

          return {
            bookings: [newBooking, ...state.bookings],
            storageError: null,
          };
        }),

      cancelBooking: (bookingId) =>
        set((state) => ({
          bookings: state.bookings.filter((b) => b.id !== bookingId),
          storageError: null,
        })),

      updateBookingNotes: (bookingId, notes) =>
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  notes: notes.trim(),
                  updatedAt: new Date().toLocaleDateString(),
                }
              : b
          ),
          storageError: null,
        })),

      clearBookings: () => set({ bookings: [], storageError: null }),

      isSessionBooked: (sessionId) => {
        const normalizedId = String(sessionId);
        return get().bookings.some(
          (b) => String(b.sessionId) === normalizedId && b.status !== 'cancelled'
        );
      },
    }),
    {
      name: 'tutorhub-bookings-storage',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state): PersistedBookingState => ({
        bookings: state.bookings,
      }),
      migrate: (persistedState, version) => {
        const raw = persistedState as { bookings?: unknown } | undefined;
        if (version === 0) {
          return {
            bookings: normalizeLegacyBookings(raw?.bookings),
          };
        }
        return {
          bookings: normalizeLegacyBookings(raw?.bookings),
        };
      },
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          state?.setStorageError('Could not restore saved bookings from device storage.');
        }
        state?.setHasHydrated(true);
      },
    }
  )
);