import { useContext } from 'react'
import { AuthContext } from './authContextStore'

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider.')
  return context
}
// Exposes authentication context values through a reusable React hook.
