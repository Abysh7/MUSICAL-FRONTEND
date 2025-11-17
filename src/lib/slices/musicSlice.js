import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// ✅ Async Thunk para buscar canciones con filtro backend
export const searchSongs = createAsyncThunk(
  'music/searchSongs',
  async ({ search, token }, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8080/api/songs', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        params: { search }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Error buscando canciones');
    }
  }
);

// ✅ Async Thunk para obtener todas las canciones
export const fetchAllSongs = createAsyncThunk(
  'music/fetchAllSongs',
  async (token, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8080/api/songs', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Error cargando canciones');
    }
  }
);

// ✅ Async Thunk para obtener álbumes
export const fetchAlbums = createAsyncThunk(
  'music/fetchAlbums',
  async (token, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8080/api/albums', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Error cargando álbumes');
    }
  }
);

// ✅ NUEVO: Async Thunk para agregar favorito AL BACKEND
export const addFavoriteToBackend = createAsyncThunk(
  'music/addFavoriteToBackend',
  async ({ songId, token }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `http://localhost:8080/api/user/favorites/${songId}`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return { songId, message: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Error agregando favorito');
    }
  }
);

// ✅ NUEVO: Async Thunk para quitar favorito DEL BACKEND
export const removeFavoriteFromBackend = createAsyncThunk(
  'music/removeFavoriteFromBackend',
  async ({ songId, token }, { rejectWithValue }) => {
    try {
      const response = await axios.delete(
        `http://localhost:8080/api/user/favorites/${songId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return { songId, message: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Error quitando favorito');
    }
  }
);

// ✅ NUEVO: Async Thunk para cargar favoritos DEL BACKEND
export const fetchFavoritesFromBackend = createAsyncThunk(
  'music/fetchFavoritesFromBackend',
  async (token, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        'http://localhost:8080/api/user/favorites',
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Error cargando favoritos');
    }
  }
);

// ✅ Slice principal
const musicSlice = createSlice({
  name: 'music',
  initialState: {
    songs: [],
    albums: [],
    currentSong: null,
    isPlaying: false,
    loading: false,
    error: null,
    searchResults: [],
    userFavorites: [] // ← Lista de favoritos
  },
  reducers: {
    // 🔄 Acciones síncronas
    setCurrentSong: (state, action) => {
      state.currentSong = action.payload;
    },
    playSong: (state) => {
      state.isPlaying = true;
    },
    pauseSong: (state) => {
      state.isPlaying = false;
    },
    togglePlay: (state) => {
      state.isPlaying = !state.isPlaying;
    },

    // ✅ ACCIONES LOCALES DE FAVORITOS (para respuesta inmediata)
    addFavorite: (state, action) => {
      if (!state.userFavorites.some(song => song.id === action.payload.id)) {
        state.userFavorites.push(action.payload);
      }
    },
    
    removeFavorite: (state, action) => {
      state.userFavorites = state.userFavorites.filter(song => song.id !== action.payload);
    },

    clearError: (state) => {
      state.error = null;
    },
    clearSearch: (state) => {
      state.searchResults = [];
    }
  },
  extraReducers: (builder) => {
    builder
      // ✅ Búsqueda de canciones
      .addCase(searchSongs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchSongs.fulfilled, (state, action) => {
        state.loading = false;
        state.songs = action.payload;
        state.searchResults = action.payload;
      })
      .addCase(searchSongs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // ✅ Obtener todas las canciones
      .addCase(fetchAllSongs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllSongs.fulfilled, (state, action) => {
        state.loading = false;
        state.songs = action.payload;
      })
      .addCase(fetchAllSongs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // ✅ Obtener álbumes
      .addCase(fetchAlbums.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAlbums.fulfilled, (state, action) => {
        state.loading = false;
        state.albums = action.payload;
      })
      .addCase(fetchAlbums.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // ✅ NUEVO: Cargar favoritos del backend
      .addCase(fetchFavoritesFromBackend.fulfilled, (state, action) => {
        state.userFavorites = action.payload; // ← Favoritos REALES del backend
      })
      
      // ✅ NUEVO: Manejar errores de favoritos
      .addCase(addFavoriteToBackend.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(removeFavoriteFromBackend.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchFavoritesFromBackend.rejected, (state, action) => {
        state.error = action.payload;
      });
  }
});

// ✅ Exportar acciones y reducer
export const {
  setCurrentSong,
  playSong,
  pauseSong,
  togglePlay,
  addFavorite,
  removeFavorite,
  clearError,
  clearSearch
} = musicSlice.actions;

export default musicSlice.reducer;