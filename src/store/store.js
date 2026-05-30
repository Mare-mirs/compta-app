// store.js - Global app state using React Context
import React, { createContext, useContext, useReducer, useEffect } from 'react';
import {
  initDB, getMeta, updateMeta, listRange, addEntry as dbAddEntry,
  deleteEntry as dbDeleteEntry, updateEntry as dbUpdateEntry
} from './database';
import {
  getMonthRange, metaKeyCaisse, metaKeyBanque, todayISO
} from './formatters';

const AppContext = createContext(null);

const initialState = {
  ready: false,
  curYear: new Date().getFullYear(),
  curMonth: new Date().getMonth() + 1,
  initialCaisse: 0,
  initialBanque: 0,
  entries: [],
  search: '',
  loading: false,
  error: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_READY': return { ...state, ready: true };
    case 'SET_MONTH': return { ...state, curYear: action.year, curMonth: action.month };
    case 'SET_BALANCES': return { ...state, initialCaisse: action.caisse, initialBanque: action.banque };
    case 'SET_ENTRIES': return { ...state, entries: action.entries };
    case 'SET_SEARCH': return { ...state, search: action.search };
    case 'SET_LOADING': return { ...state, loading: action.loading };
    case 'SET_ERROR': return { ...state, error: action.error };
    default: return state;
  }
}

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Initialize DB
  useEffect(() => {
    (async () => {
      try {
        await initDB();
        dispatch({ type: 'SET_READY' });
        await loadBalances(state.curYear, state.curMonth);
        await loadEntries(state.curYear, state.curMonth, '');
      } catch (e) {
        dispatch({ type: 'SET_ERROR', error: e.message });
      }
    })();
  }, []);

  const loadBalances = async (year, month) => {
    let caisse = await getMeta(metaKeyCaisse(year, month), null);
    let banque = await getMeta(metaKeyBanque(year, month), null);

    if (caisse === null && banque === null) {
      // Auto-carry from previous month
      let pm = month - 1, py = year;
      if (pm === 0) { pm = 12; py -= 1; }
      caisse = await getMeta(metaKeyCaisse(py, pm), 0.0);
      banque = await getMeta(metaKeyBanque(py, pm), 0.0);
      await updateMeta(metaKeyCaisse(year, month), caisse);
      await updateMeta(metaKeyBanque(year, month), banque);
    }

    dispatch({ type: 'SET_BALANCES', caisse: parseFloat(caisse) || 0, banque: parseFloat(banque) || 0 });
  };

  const loadEntries = async (year, month, search) => {
    dispatch({ type: 'SET_LOADING', loading: true });
    try {
      const { from, to } = getMonthRange(year, month);
      const rows = await listRange(from, to, search || null);
      dispatch({ type: 'SET_ENTRIES', entries: rows });
    } catch (e) {
      dispatch({ type: 'SET_ERROR', error: e.message });
    } finally {
      dispatch({ type: 'SET_LOADING', loading: false });
    }
  };

  const actions = {
    changeMonth: async (year, month) => {
      dispatch({ type: 'SET_MONTH', year, month });
      await loadBalances(year, month);
      await loadEntries(year, month, state.search);
    },
    applyBalances: async (caisse, banque) => {
      await updateMeta(metaKeyCaisse(state.curYear, state.curMonth), caisse);
      await updateMeta(metaKeyBanque(state.curYear, state.curMonth), banque);
      dispatch({ type: 'SET_BALANCES', caisse, banque });
    },
    addEntry: async (data) => {
      const { date_iso, numero, lib, ref, type_op, montant, caisse, banque } = data;
      await dbAddEntry(date_iso, numero, lib, ref, type_op, montant, caisse, banque);
      await loadEntries(state.curYear, state.curMonth, state.search);
    },
    editEntry: async (id, data) => {
      const { date_iso, numero, lib, ref, type_op, montant, caisse, banque } = data;
      await dbUpdateEntry(id, date_iso, numero, lib, ref, type_op, montant, caisse, banque);
      await loadEntries(state.curYear, state.curMonth, state.search);
    },
    deleteEntry: async (id) => {
      await dbDeleteEntry(id);
      await loadEntries(state.curYear, state.curMonth, state.search);
    },
    search: async (q) => {
      dispatch({ type: 'SET_SEARCH', search: q });
      await loadEntries(state.curYear, state.curMonth, q);
    },
    refresh: async () => {
      await loadEntries(state.curYear, state.curMonth, state.search);
    },
  };

  return (
    <AppContext.Provider value={{ state, actions }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
