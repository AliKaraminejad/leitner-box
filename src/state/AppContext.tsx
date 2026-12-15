import { createContext, useContext, useEffect, useReducer } from 'react';
import type { Dispatch, ReactNode } from 'react';
import { loadData, saveData } from '../storage';
import type { AppData } from '../types';
import { appReducer } from './appReducer';
import type { AppAction } from './appReducer';
import { EMPTY_HISTORY } from './history';
import type { History } from './history';

interface AppContextValue {
  data: AppData;
  history: History;
  dispatch: Dispatch<AppAction>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, null, () => ({
    data: loadData(),
    history: EMPTY_HISTORY,
  }));

  useEffect(() => {
    saveData(state.data);
  }, [state.data]);

  return (
    <AppContext.Provider value={{ data: state.data, history: state.history, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (value === null) throw new Error('useApp must be used inside AppProvider');
  return value;
}
