import type { AppData } from '../types';
import { EMPTY_HISTORY, recordAnswer, redoAnswer, undoAnswer } from './history';
import type { History } from './history';
import { reducer } from './reducer';
import type { Action } from './reducer';

export interface AppState {
  data: AppData;
  history: History;
}

export type AppAction = Action | { type: 'session/undo' } | { type: 'session/redo' };

export function appReducer(state: AppState, action: AppAction): AppState {
  if (action.type === 'session/undo') {
    return undoAnswer(state.data, state.history) ?? state;
  }
  if (action.type === 'session/redo') {
    return redoAnswer(state.data, state.history) ?? state;
  }

  const data = reducer(state.data, action);
  if (data === state.data) return state;
  if (action.type === 'session/answer') {
    return { data, history: recordAnswer(state.history, state.data, data) };
  }
  if (action.type === 'settings/testMode') return { data, history: state.history };
  return { data, history: EMPTY_HISTORY };
}
