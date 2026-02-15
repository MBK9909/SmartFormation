import React, { createContext, useContext, useReducer } from 'react';

// Créer le contexte
const FormationContext = createContext();

// Actions
export const FORMATION_ACTIONS = {
  FETCH_START: 'FETCH_START',
  FETCH_SUCCESS: 'FETCH_SUCCESS',
  FETCH_ERROR: 'FETCH_ERROR',
  SET_FORMATIONS: 'SET_FORMATIONS',
  SET_CURRENT_FORMATION: 'SET_CURRENT_FORMATION',
  UPDATE_PROGRESS: 'UPDATE_PROGRESS',
  SET_USER_FORMATIONS: 'SET_USER_FORMATIONS',
};

// État initial
const initialState = {
  formations: [],
  userFormations: [],
  currentFormation: null,
  loading: false,
  error: null,
  pagination: {
    currentPage: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  },
};

// Reducer
const formationReducer = (state, action) => {
  switch (action.type) {
    case FORMATION_ACTIONS.FETCH_START:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case FORMATION_ACTIONS.FETCH_SUCCESS:
      return {
        ...state,
        formations: action.payload.formations,
        pagination: action.payload.pagination,
        loading: false,
        error: null,
      };

    case FORMATION_ACTIONS.FETCH_ERROR:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    case FORMATION_ACTIONS.SET_CURRENT_FORMATION:
      return {
        ...state,
        currentFormation: action.payload,
      };

    case FORMATION_ACTIONS.UPDATE_PROGRESS:
      return {
        ...state,
        currentFormation: {
          ...state.currentFormation,
          progress: action.payload,
        },
      };

    case FORMATION_ACTIONS.SET_USER_FORMATIONS:
      return {
        ...state,
        userFormations: action.payload,
      };

    default:
      return state;
  }
};

// Provider Component
export const FormationProvider = ({ children }) => {
  const [state, dispatch] = useReducer(formationReducer, initialState);

  return (
    <FormationContext.Provider value={{ ...state, dispatch }}>
      {children}
    </FormationContext.Provider>
  );
};

// Hook custom
export const useFormation = () => {
  const context = useContext(FormationContext);
  if (!context) {
    throw new Error('useFormation doit être utilisé dans un FormationProvider');
  }
  return context;
};
