import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [adminCheck, setAdminCheck] = useState({ id: null, value: false })
  const userId = user?.id ?? null

  useEffect(() => {
    // Who is logged in right now (restored from the browser after a refresh)?
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setAuthLoading(false)
    })

    // Update whenever someone logs in or out
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  // Ask the database whether this user is an admin
  useEffect(() => {
    if (!userId) return
    let active = true

    supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (active) setAdminCheck({ id: userId, value: Boolean(data) })
      })

    return () => {
      active = false
    }
  }, [userId])

  const isAdmin = Boolean(userId) && adminCheck.id === userId && adminCheck.value
  const adminLoading = Boolean(userId) && adminCheck.id !== userId

  const signUp = (email, password) => supabase.auth.signUp({ email, password })
  const signIn = (email, password) =>
    supabase.auth.signInWithPassword({ email, password })
  const signOut = () => supabase.auth.signOut()

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isAdmin,
        adminLoading,
        signUp,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}