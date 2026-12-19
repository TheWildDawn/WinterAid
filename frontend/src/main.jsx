import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider as OidcAuthProvider } from 'react-oidc-context';

import { AuthProvider as WinterAidAuthProvider } from './context/AuthContext.jsx';

import './styles/variables.css';
import './styles/global.css';
import AppRoutes from './routes/AppRoutes';

const cognitoAuthConfig = {
  authority: import.meta.env.VITE_COGNITO_AUTHORITY,
  client_id: import.meta.env.VITE_COGNITO_CLIENT_ID,
  redirect_uri: import.meta.env.VITE_COGNITO_REDIRECT_URI,
  post_logout_redirect_uri: import.meta.env.VITE_COGNITO_LOGOUT_URI,
  response_type: 'code',
  scope: 'openid email phone',

  onSigninCallback: () => {
    window.history.replaceState(
      {},
      document.title,
      window.location.pathname
    );
  },
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <OidcAuthProvider {...cognitoAuthConfig}>
      <WinterAidAuthProvider>
        <AppRoutes />
      </WinterAidAuthProvider>
    </OidcAuthProvider>
  </StrictMode>
);