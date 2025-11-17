'use client';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  searchSongs, 
  fetchAllSongs, 
  fetchAlbums, 
  addFavorite, 
  removeFavorite,
  addFavoriteToBackend,
  removeFavoriteFromBackend,
  fetchFavoritesFromBackend
} from '@/lib/slices/musicSlice'; // ✅ AGREGAR las acciones asíncronas
import {
  TextField,
  Button,
  Box,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  InputAdornment,
  CircularProgress,
  IconButton,
  Snackbar,
  Alert
} from '@mui/material';
import { Search, PlayArrow, MusicNote, Favorite, FavoriteBorder } from '@mui/icons-material';

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [initialLoad, setInitialLoad] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  const { token, user } = useSelector(state => state.auth);
  const { 
    songs, 
    albums, 
    userFavorites, 
    loading, 
    error 
  } = useSelector(state => state.music);
  
  const dispatch = useDispatch();

  // ✅ Cargar datos y favoritos al inicio
  useEffect(() => {
    if (token) {
      dispatch(fetchAllSongs(token))
        .unwrap()
        .then(() => {
          dispatch(fetchAlbums(token));
          // ✅ CARGAR FAVORITOS DEL BACKEND
          dispatch(fetchFavoritesFromBackend(token));
          setInitialLoad(false);
        })
        .catch(() => setInitialLoad(false));
    }
  }, [token, dispatch]);

  // ✅ Manejar búsqueda usando Redux Thunk
  const handleSearch = (e) => {
    e.preventDefault();
    if (token) {
      if (searchTerm.trim() === '') {
        dispatch(fetchAllSongs(token));
        dispatch(fetchAlbums(token));
      } else {
        dispatch(searchSongs({ search: searchTerm, token }));
      }
    }
  };

  // ✅ FUNCIONES CORREGIDAS: Favoritos con persistencia en backend
  const handleAddFavorite = async (song) => {
    try {
      // 1. Actualizar Redux inmediatamente (para respuesta rápida)
      dispatch(addFavorite(song));
      
      // 2. Guardar en backend (para persistencia)
      const result = await dispatch(addFavoriteToBackend({ 
        songId: song.id, 
        token 
      })).unwrap();
      
      setSnackbar({
        open: true,
        message: 'Canción agregada a favoritos',
        severity: 'success'
      });
      
    } catch (error) {
      // Si falla el backend, revertir en Redux
      dispatch(removeFavorite(song.id));
      setSnackbar({
        open: true,
        message: 'Error al agregar a favoritos',
        severity: 'error'
      });
    }
  };

  const handleRemoveFavorite = async (songId) => {
    try {
      // 1. Actualizar Redux inmediatamente
      dispatch(removeFavorite(songId));
      
      // 2. Quitar del backend
      const result = await dispatch(removeFavoriteFromBackend({ 
        songId, 
        token 
      })).unwrap();
      
      setSnackbar({
        open: true,
        message: 'Canción quitada de favoritos',
        severity: 'success'
      });
      
    } catch (error) {
      // Si falla el backend, podrías reintentar o mostrar error
      setSnackbar({
        open: true,
        message: 'Error al quitar de favoritos',
        severity: 'error'
      });
    }
  };

  const isFavorite = (songId) => {
    return userFavorites.some(song => song.id === songId);
  };

  const handlePlay = (song) => {
    console.log('Reproduciendo:', song.title);
    alert(`Reproduciendo: ${song.title} - ${song.artist}`);
  };

  const handleViewAlbum = (album) => {
    setSearchTerm(album.title || album.name);
    dispatch(searchSongs({ search: album.title || album.name, token }));
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (initialLoad) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Barra de búsqueda */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Buscar Música
        </Typography>
        
        <form onSubmit={handleSearch}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Buscar canciones, artistas, álbumes o géneros..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <Button 
                    type="submit" 
                    variant="contained"
                    disabled={loading}
                  >
                    {loading ? <CircularProgress size={24} /> : 'Buscar'}
                  </Button>
                </InputAdornment>
              )
            }}
          />
        </form>

        {error && (
          <Typography color="error" sx={{ mt: 2 }}>
            Error: {error}
          </Typography>
        )}
      </Box>

      {/* Resultados de Canciones */}
      <Box sx={{ mb: 6 }}>
        <Typography variant="h5" gutterBottom>
          🎵 Canciones {searchTerm && `para "${searchTerm}"`} 
          {songs.length > 0 && ` (${songs.length})`}
        </Typography>

        {loading ? (
          <Typography align="center" sx={{ py: 4 }}>
            <CircularProgress sx={{ mr: 2 }} />
            Buscando canciones...
          </Typography>
        ) : songs.length === 0 ? (
          <Typography align="center" sx={{ py: 4 }} color="text.secondary">
            {searchTerm ? 'No se encontraron canciones' : 'No hay canciones disponibles'}
          </Typography>
        ) : (
          <Grid container spacing={3}>
            {songs.map((song) => (
              <Grid item xs={12} sm={6} md={4} key={song.id}>
                <Card sx={{ height: '100%', position: 'relative' }}>
                  {/* ✅ Botón de favorito con persistencia */}
                  <IconButton
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      zIndex: 1
                    }}
                    onClick={() => isFavorite(song.id) ? handleRemoveFavorite(song.id) : handleAddFavorite(song)}
                    color={isFavorite(song.id) ? 'error' : 'default'}
                    disabled={loading} // Deshabilitar durante carga
                  >
                    {isFavorite(song.id) ? <Favorite /> : <FavoriteBorder />}
                  </IconButton>

                  <CardContent>
                    <Typography variant="h6" component="h3" gutterBottom>
                      {song.title}
                    </Typography>
                    <Typography color="text.secondary" gutterBottom>
                      🎤 {song.artist}
                    </Typography>
                    <Typography color="text.secondary" gutterBottom>
                      🎵 {song.genre}
                    </Typography>
                    <Typography color="text.secondary" gutterBottom>
                      ⏱️ {song.duration} segundos
                    </Typography>
                    <Typography color="text.secondary" variant="body2">
                      💿 {song.album || 'Sin álbum'}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                      <Button
                        variant="contained"
                        startIcon={<PlayArrow />}
                        fullWidth
                        onClick={() => handlePlay(song)}
                      >
                        Reproducir
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {/* Resultados de Álbumes */}
      <Box>
        <Typography variant="h5" gutterBottom>
          💿 Álbumes {searchTerm && `para "${searchTerm}"`}
          {albums.length > 0 && ` (${albums.length})`}
        </Typography>

        {loading ? (
          <Typography align="center" sx={{ py: 4 }}>
            Buscando álbumes...
          </Typography>
        ) : albums.length === 0 ? (
          <Typography align="center" sx={{ py: 4 }} color="text.secondary">
            {searchTerm ? 'No se encontraron álbumes' : 'No hay álbumes disponibles'}
          </Typography>
        ) : (
          <Grid container spacing={3}>
            {albums.map((album) => (
              <Grid item xs={12} sm={6} md={4} key={album.id}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <MusicNote sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                      <Box>
                        <Typography variant="h6" component="h3">
                          {album.title || album.name}
                        </Typography>
                        <Typography color="text.secondary">
                          {album.artist}
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Typography color="text.secondary" gutterBottom>
                      🎵 {album.genre || 'Variado'}
                    </Typography>
                    <Typography color="text.secondary" variant="body2">
                      📀 Canciones del álbum
                    </Typography>
                    
                    <Button
                      variant="outlined"
                      fullWidth
                      sx={{ mt: 2 }}
                      onClick={() => handleViewAlbum(album)}
                    >
                      Ver Álbum
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {/* ✅ Snackbar para notificaciones */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}