import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// ✅ NUEVO: Async Thunk para CREAR CANCIÓN
export const createSong = createAsyncThunk(
  'music/createSong',
  async ({ songData, token }, { rejectWithValue }) => {
    try {
      const response = await axios.post('http://localhost:8000/api/songs', songData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Error creando canción');
    }
  }
);

// ✅ NUEVO: Async Thunk para BÚSQUEDA AVANZADA
export const searchSongsAdvanced = createAsyncThunk(
  'music/searchSongsAdvanced',
  async ({ search, token }, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/songs/search', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        params: { q: search }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Error buscando canciones');
    }
  }
);

// ✅ NUEVO: Async Thunk para obtener álbumes de artista
export const fetchArtistAlbums = createAsyncThunk(
  'music/fetchArtistAlbums',
  async ({ artistName, token }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`http://localhost:8000/api/artist/${encodeURIComponent(artistName)}/albums`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      return { artistName, albums: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Error cargando álbumes del artista');
    }
  }
);

// ✅ NUEVO: Async Thunk para obtener canciones de álbum
export const fetchAlbumSongs = createAsyncThunk(
  'music/fetchAlbumSongs',
  async ({ artistName, albumName, token }, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `http://localhost:8000/api/artist/${encodeURIComponent(artistName)}/album/${encodeURIComponent(albumName)}/songs`, 
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return { artistName, albumName, songs: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Error cargando canciones del álbum');
    }
  }
);

// ✅ Async Thunk para buscar canciones con filtro backend
export const searchSongs = createAsyncThunk(
  'music/searchSongs',
  async ({ search, token }, { rejectWithValue }) => {
    try {
      const response = await axios.get('http://localhost:8000/api/songs', {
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
      const response = await axios.get('http://localhost:8000/api/songs', {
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
      const response = await axios.get('http://localhost:8000/api/albums', {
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

// ✅ Async Thunk para agregar favorito AL BACKEND
export const addFavoriteToBackend = createAsyncThunk(
  'music/addFavoriteToBackend',
  async ({ songId, token }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `http://localhost:8000/api/user/favorites/${songId}`,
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

// ✅ Async Thunk para quitar favorito DEL BACKEND
export const removeFavoriteFromBackend = createAsyncThunk(
  'music/removeFavoriteFromBackend',
  async ({ songId, token }, { rejectWithValue }) => {
    try {
      const response = await axios.delete(
        `http://localhost:8000/api/user/favorites/${songId}`,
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

// ✅ Async Thunk para cargar favoritos DEL BACKEND
export const fetchFavoritesFromBackend = createAsyncThunk(
  'music/fetchFavoritesFromBackend',
  async (token, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        'http://localhost:8000/api/user/favorites',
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
    userFavorites: [],
    // ✅ NUEVOS ESTADOS para búsqueda avanzada
    artistAlbums: [],
    albumSongs: [],
    currentArtist: null,
    currentAlbum: null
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
    },
    
    // ✅ NUEVO: Limpiar búsqueda de artista/álbum
    clearArtistSearch: (state) => {
      state.artistAlbums = [];
      state.albumSongs = [];
      state.currentArtist = null;
      state.currentAlbum = null;
    },
    
    // ✅ NUEVO: Setear artista actual
    setCurrentArtist: (state, action) => {
      state.currentArtist = action.payload;
    },
    
    // ✅ NUEVO: Setear álbum actual  
    setCurrentAlbum: (state, action) => {
      state.currentAlbum = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // ✅ NUEVO: Crear canción
      .addCase(createSong.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSong.fulfilled, (state, action) => {
        state.loading = false;
        state.songs.push(action.payload); // Agrega la nueva canción a la lista
      })
      .addCase(createSong.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // ✅ Búsqueda de canciones (original)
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
      
      // ✅ NUEVO: Búsqueda avanzada de canciones
      .addCase(searchSongsAdvanced.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchSongsAdvanced.fulfilled, (state, action) => {
        state.loading = false;
        state.searchResults = action.payload;
      })
      .addCase(searchSongsAdvanced.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // ✅ NUEVO: Obtener álbumes de artista
      .addCase(fetchArtistAlbums.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchArtistAlbums.fulfilled, (state, action) => {
        state.loading = false;
        state.artistAlbums = action.payload.albums;
        state.currentArtist = action.payload.artistName;
      })
      .addCase(fetchArtistAlbums.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // ✅ NUEVO: Obtener canciones de álbum
      .addCase(fetchAlbumSongs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAlbumSongs.fulfilled, (state, action) => {
        state.loading = false;
        state.albumSongs = action.payload.songs;
        state.currentAlbum = action.payload.albumName;
      })
      .addCase(fetchAlbumSongs.rejected, (state, action) => {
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
      
      // ✅ Cargar favoritos del backend
      .addCase(fetchFavoritesFromBackend.fulfilled, (state, action) => {
        state.userFavorites = action.payload;
      })
      
      // ✅ Manejar errores de favoritos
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
  clearSearch,
  clearArtistSearch,
  setCurrentArtist,
  setCurrentAlbum
} = musicSlice.actions;

export default musicSlice.reducer;