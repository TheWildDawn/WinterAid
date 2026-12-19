import {
  useCallback,
  useEffect,
  useState,
} from 'react';
import { useAuth } from 'react-oidc-context';
import AuthContext from './authContext';
import { getMyProfile, registerUser } from '../services/api';

export function AuthProvider({ children }) {
  const auth = useAuth();
  const accessToken = auth.user?.access_token;

  const [profile, setProfile] = useState(null);
  const [profileStatus, setProfileStatus] = useState('loading');
  const [profileError, setProfileError] = useState(null);
  const [resolvedToken, setResolvedToken] = useState(null);

  const loadProfile = useCallback(async (token) => {
    const result = await getMyProfile(token);

    if (!result?.success || !result?.user) {
      throw new Error('Invalid profile response from WinterAid API.');
    }

    return result.user;
  }, []);

  useEffect(() => {
    if (auth.isLoading) return undefined;

    if (!auth.isAuthenticated || !accessToken) {
      setProfile(null);
      setProfileError(null);
      setResolvedToken(null);
      setProfileStatus('unauthenticated');
      return undefined;
    }

    let cancelled = false;

    setProfileStatus('loading');
    setProfileError(null);

    loadProfile(accessToken)
      .then((user) => {
        if (cancelled) return;
        setProfile(user);
        setProfileStatus('loaded');
        setProfileError(null);
        setResolvedToken(accessToken);
      })
      .catch((error) => {
        if (cancelled) return;

        setProfile(null);
        setResolvedToken(accessToken);

        const code = error.response?.data?.code;
        if (error.response?.status === 404 && code === 'PROFILE_NOT_FOUND') {
          setProfileStatus('not_found');
          setProfileError(null);
          return;
        }

        setProfileStatus('error');
        setProfileError(
          error.response?.data?.message ||
          error.message ||
          'Unable to retrieve your WinterAid profile.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [auth.isLoading, auth.isAuthenticated, accessToken, loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (!auth.isAuthenticated || !accessToken) {
      throw new Error('You must sign in first.');
    }

    setProfileStatus('loading');

    try {
      const user = await loadProfile(accessToken);
      setProfile(user);
      setProfileStatus('loaded');
      setProfileError(null);
      setResolvedToken(accessToken);
      return user;
    } catch (error) {
      setProfileError(
        error.response?.data?.message ||
        error.message ||
        'Unable to refresh your WinterAid profile.'
      );
      setProfileStatus('error');
      throw error;
    }
  }, [auth.isAuthenticated, accessToken, loadProfile]);

  const createProfile = useCallback(async (fullName) => {
    if (!auth.isAuthenticated || !accessToken) {
      throw new Error('You must sign in before creating a profile.');
    }

    const result = await registerUser(accessToken, fullName);

    if (!result?.success || !result?.user) {
      throw new Error('Invalid profile registration response.');
    }

    setProfile(result.user);
    setProfileStatus('loaded');
    setProfileError(null);
    setResolvedToken(accessToken);
    return result.user;
  }, [auth.isAuthenticated, accessToken]);

  const tokenMatches = Boolean(accessToken) && resolvedToken === accessToken;
  const currentProfileStatus = auth.isLoading
    ? 'loading'
    : !auth.isAuthenticated
      ? 'unauthenticated'
      : !tokenMatches
        ? 'loading'
        : profileStatus;

  const value = {
    auth,
    profile: tokenMatches ? profile : null,
    profileStatus: currentProfileStatus,
    profileError: tokenMatches ? profileError : null,
    isAuthenticated: auth.isAuthenticated,
    isAuthLoading: auth.isLoading,
    accessToken,
    refreshProfile,
    createProfile,
    signIn: () => auth.signinRedirect(),
    signOut: () => auth.signoutRedirect(),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
