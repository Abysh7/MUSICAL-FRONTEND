import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  token: null, // ✅ NUEVO: almacenar token JWT
  isAuthenticated: false,
  loading: false,
  error: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    // ✅ ACTUALIZADO: Ahora recibe { user, token }
    loginSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user; // ✅ user dentro del payload
      state.token = action.payload.token; // ✅ token dentro del payload
      state.error = null;
      
      // ✅ OPCIONAL: Guardar en localStorage para persistencia
      localStorage.setItem('user', JSON.stringify(action.payload.user));
      localStorage.setItem('token', action.payload.token);
    },
    loginFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    // ✅ ACTUALIZADO: Limpiar token también
    logout: (state) => {
      state.user = null;
      state.token = null; // ✅ Limpiar token
      state.isAuthenticated = false;
      state.error = null;
      
      // ✅ Limpiar localStorage
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    },
    clearError: (state) => {
      state.error = null;
    },
    // ✅ NUEVO: Restaurar sesión desde localStorage
    restoreAuth: (state) => {
      const storedUser = localStorage.getItem('user');
      const storedToken = localStorage.getItem('token');
      
      if (storedUser && storedToken) {
        state.user = JSON.parse(storedUser);
        state.token = storedToken;
        state.isAuthenticated = true;
      }
    },
    // ✅ NUEVO: Para registro exitoso
    registerSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.error = null;
      
      localStorage.setItem('user', JSON.stringify(action.payload.user));
      localStorage.setItem('token', action.payload.token);
    }
  },
});

export const { 
  loginStart, 
  loginSuccess, 
  loginFailure, 
  logout, 
  clearError,
  restoreAuth, // ✅ NUEVO
  registerSuccess // ✅ NUEVO
} = authSlice.actions;

export default authSlice.reducer;