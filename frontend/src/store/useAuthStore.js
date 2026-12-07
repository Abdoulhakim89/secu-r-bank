import {create} from 'zustand'

export const useAuthStore = create((set) => ({
    accountId: null,
    isAdmin: false,
    setUser: (accountId) => set({accountId}),
    setAdmin: (isAdmin) => set({isAdmin}),
    clear: () => set ({accountId: null, isAdmin: false})
}))