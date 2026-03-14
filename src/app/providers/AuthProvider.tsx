import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, firebaseConfigError, isFirebaseConfigured, requireAuth } from '../../config/firebase';

type AuthContextValue = {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  loginWithEmailPassword: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: !!user,
      isLoading,
      user,
      loginWithEmailPassword: async (email, password) => {
        const nextAuth = requireAuth();
        await signInWithEmailAndPassword(nextAuth, email, password);
      },
      logout: async () => {
        const nextAuth = requireAuth();
        await signOut(nextAuth);
      },
    }),
    [isLoading, user]
  );

  if (!isFirebaseConfigured) {
    return (
      <>
        <div style={{ padding: 12, background: '#fff4e5', border: '1px solid #f5c06f' }}>
          Firebase is not configured. {firebaseConfigError}
        </div>
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
      </>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
