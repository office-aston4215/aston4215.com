import { useSyncExternalStore } from 'react'
import { returnNotice, safeNext } from './auth'

const never = () => () => {}

/** For values only the browser knows, such as the address: `initial` in the static HTML, then what `read` returns. */
export const useBrowserValue = <T>(read: () => T, initial: T): T => useSyncExternalStore(never, read, () => initial)

export const useNext = () => useBrowserValue(() => safeNext(new URLSearchParams(location.search).get('next')), '/')
export const useReturnNotice = () => useBrowserValue(() => returnNotice(location.hash), undefined)
