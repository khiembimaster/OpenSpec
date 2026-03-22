import React, { createContext, useContext, useReducer, type Dispatch } from 'react';

export interface AppState {
  userId: string;
  consentStatus: 'none' | 'granted' | 'revoked';
  consentId: string | null;
  sessionId: string | null;
}

type Action =
  | { type: 'SET_USER_ID'; userId: string }
  | { type: 'SET_CONSENT'; status: AppState['consentStatus']; consentId: string | null }
  | { type: 'SET_SESSION'; sessionId: string };

const initialState: AppState = {
  userId: 'demo-user',
  consentStatus: 'none',
  consentId: null,
  sessionId: null,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_USER_ID':
      return { ...state, userId: action.userId };
    case 'SET_CONSENT':
      return { ...state, consentStatus: action.status, consentId: action.consentId };
    case 'SET_SESSION':
      return { ...state, sessionId: action.sessionId };
    default:
      return state;
  }
}

const AppContext = createContext<{ state: AppState; dispatch: Dispatch<Action> }>({
  state: initialState,
  dispatch: () => {},
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}
