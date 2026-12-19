import { useContext } from 'react';
import AuthContext from './authContext';

export function useWinterAidAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useWinterAidAuth must be used inside AuthProvider.'
    );
  }

  return context;
}