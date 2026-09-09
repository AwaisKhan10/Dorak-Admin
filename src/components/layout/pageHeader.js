import { createContext, useContext, useEffect } from 'react'

export const PageHeaderContext = createContext(null)

export function usePageHeader({ title, backTo } = {}) {
  const setOverride = useContext(PageHeaderContext)

  useEffect(() => {
    if (!setOverride) return undefined
    setOverride({ title, backTo })
    return () => setOverride(null)
  }, [backTo, setOverride, title])
}
