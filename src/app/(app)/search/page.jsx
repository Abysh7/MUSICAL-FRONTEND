'use client';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { 
  searchSongs, 
  searchSongsAdvanced,
  fetchAllSongs, 
  fetchAlbums, 
  addFavorite, 
  removeFavorite,
  addFavoriteToBackend,
  removeFavoriteFromBackend,
  fetchFavoritesFromBackend,
  fetchArtistAlbums,
  fetchAlbumSongs,
  clearArtistSearch,
  setCurrentArtist,
  setCurrentAlbum
} from '@/lib/slices/musicSlice';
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
  Alert,
  Chip,
  Tabs,
  Tab,
  Breadcrumbs,
  Link
} from '@mui/material';
import { Search, PlayArrow, MusicNote, Favorite, FavoriteBorder, Home, Person, Album } from '@mui/icons-material';

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [initialLoad, setInitialLoad] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [activeTab, setActiveTab] = useState(0);
  
  const { token, user } = useSelector(state => state.auth);
  const { 
    songs, 
    albums, 
    userFavorites, 
    loading, 
    error,
    searchResults,
    artistAlbums,
    albumSongs,
    currentArtist,
    currentAlbum
  } = useSelector(state => state.music);
  
  const dispatch = useDispatch();
  const router = useRouter();

  // ✅ Cargar datos al inicio
  useEffect(() => {
    if (token) {
      dispatch(fetchAllSongs(token))
        .unwrap()
        .then(() => {
          setInitialLoad(false);
        })
        .catch(() => setInitialLoad(false));
    } else {
      setInitialLoad(false);
      router.push('/login');
    }
  }, [token, dispatch, router]);

  // ✅ Manejar búsqueda básica
  const handleSearch = (e) => {
    e.preventDefault();
    if (token) {
      if (searchTerm.trim() === '') {
        dispatch(fetchAllSongs(token));
        dispatch(clearArtistSearch());
        setActiveTab(0);
      } else {
        dispatch(searchSongsAdvanced({ search: searchTerm, token }));
        setActiveTab(0);
      }
    }
  };

  // ✅ NUEVO: Buscar álbumes de artista
  const handleSearchArtist = (artistName) => {
    if (token) {
      dispatch(fetchArtistAlbums({ artistName, token }));
      setActiveTab(1); // Cambiar a pestaña de álbumes
    }
  };

  // ✅ NUEVO: Buscar canciones de álbum
  const handleSearchAlbum = (artistName, albumName) => {
    if (token) {
      dispatch(fetchAlbumSongs({ artistName, albumName, token }));
      setActiveTab(2); // Cambiar a pestaña de canciones del álbum
    }
  };

  // ✅ NUEVO: Limpiar búsqueda y volver al inicio
  const handleClearSearch = () => {
    setSearchTerm('');
    dispatch(fetchAllSongs(token));
    dispatch(clearArtistSearch());
    setActiveTab(0);
  };

  // ✅ NUEVO: Navegación con breadcrumbs
  const handleBreadcrumbClick = (type) => {
    switch (type) {
      case 'home':
        handleClearSearch();
        break;
      case 'artist':
        if (currentArtist) {
          handleSearchArtist(currentArtist);
        }
        break;
      default:
        break;
    }
  };

  // ✅ FUNCIONES de favoritos (mantenidas)
  const handleAddFavorite = async (song) => {
    try {
      dispatch(addFavorite(song));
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
      dispatch(removeFavorite(songId));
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

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // ✅ NUEVO: Función para cambiar pestañas
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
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
      {/* ✅ NUEVO: Breadcrumbs de navegación */}
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link
          component="button"
          underline="hover"
          color="inherit"
          onClick={() => handleBreadcrumbClick('home')}
          sx={{ display: 'flex', alignItems: 'center' }}
        >
          <Home sx={{ mr: 0.5 }} fontSize="inherit" />
          Inicio
        </Link>
        {currentArtist && (
          <Link
            component="button"
            underline="hover"
            color="inherit"
            onClick={() => handleBreadcrumbClick('artist')}
            sx={{ display: 'flex', alignItems: 'center' }}
          >
            <Person sx={{ mr: 0.5 }} fontSize="inherit" />
            {currentArtist}
          </Link>
        )}
        {currentAlbum && (
          <Typography sx={{ display: 'flex', alignItems: 'center' }} color="text.primary">
            <Album sx={{ mr: 0.5 }} fontSize="inherit" />
            {currentAlbum}
          </Typography>
        )}
      </Breadcrumbs>

      {/* Barra de búsqueda */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          {currentArtist ? `Artista: ${currentArtist}` : 'Buscar Música'}
          {currentAlbum && ` - ${currentAlbum}`}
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
            Error: {typeof error === 'object' ? (error.message || 'Ocurrió un error desconocido') : String(error)}
          </Typography>
        )}
      </Box>

      {/* ✅ NUEVO: Pestañas de navegación */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label={`Canciones ${searchResults.length > 0 ? `(${searchResults.length})` : ''}`} />
          <Tab label={`Álbumes ${artistAlbums.length > 0 ? `(${artistAlbums.length})` : ''}`} />
          <Tab label={`Álbum Actual ${albumSongs.length > 0 ? `(${albumSongs.length})` : ''}`} />
        </Tabs>
      </Box>

      {/* ✅ CONTENIDO DE PESTAÑAS */}

      {/* Pestaña 1: Canciones */}
      {activeTab === 0 && (
        <Box sx={{ mb: 6 }}>
          <Typography variant="h5" gutterBottom>
            🎵 {searchTerm ? `Resultados para "${searchTerm}"` : 'Todas las Canciones'} 
            {searchResults.length > 0 && ` (${searchResults.length})`}
          </Typography>

          {loading ? (
            <Typography align="center" sx={{ py: 4 }}>
              <CircularProgress sx={{ mr: 2 }} />
              Buscando canciones...
            </Typography>
          ) : searchResults.length === 0 ? (
            <Typography align="center" sx={{ py: 4 }} color="text.secondary">
              {searchTerm ? 'No se encontraron canciones' : 'No hay canciones disponibles'}
            </Typography>
          ) : (
            <Grid container spacing={3}>
              {searchResults.map((song) => (
                <Grid item xs={12} sm={6} md={4} key={song.id}>
                  <Card sx={{ height: '100%', position: 'relative' }}>
                    <IconButton
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        zIndex: 1
                      }}
                      onClick={() => isFavorite(song.id) ? handleRemoveFavorite(song.id) : handleAddFavorite(song)}
                      color={isFavorite(song.id) ? 'error' : 'default'}
                      disabled={loading}
                    >
                      {isFavorite(song.id) ? <Favorite /> : <FavoriteBorder />}
                    </IconButton>

                    <CardContent>
                      <Typography variant="h6" component="h3" gutterBottom>
                        {song.title}
                      </Typography>
                      <Typography color="text.secondary" gutterBottom>
                        🎤 
                        <Chip 
                          label={song.artist} 
                          size="small" 
                          sx={{ ml: 1, cursor: 'pointer' }}
                          onClick={() => handleSearchArtist(song.artist)}
                        />
                      </Typography>
                      <Typography color="text.secondary" gutterBottom>
                        🎵 {song.genre}
                      </Typography>
                      <Typography color="text.secondary" gutterBottom>
                        ⏱️ {song.duration} segundos
                      </Typography>
                      <Typography color="text.secondary" variant="body2" gutterBottom>
                        💿 
                        <Chip 
                          label={song.album || 'Sin álbum'} 
                          size="small" 
                          sx={{ ml: 1, cursor: song.album ? 'pointer' : 'default' }}
                          onClick={song.album ? () => handleSearchAlbum(song.artist, song.album) : undefined}
                          disabled={!song.album}
                        />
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
      )}

      {/* ✅ NUEVO: Pestaña 2 - Álbumes del Artista */}
      {activeTab === 1 && (
        <Box sx={{ mb: 6 }}>
          <Typography variant="h5" gutterBottom>
            🎵 Álbumes de {currentArtist}
            {artistAlbums.length > 0 && ` (${artistAlbums.length})`}
          </Typography>

          {loading ? (
            <Typography align="center" sx={{ py: 4 }}>
              <CircularProgress sx={{ mr: 2 }} />
              Cargando álbumes...
            </Typography>
          ) : artistAlbums.length === 0 ? (
            <Typography align="center" sx={{ py: 4 }} color="text.secondary">
              No se encontraron álbumes para este artista
            </Typography>
          ) : (
            <Grid container spacing={3}>
              {artistAlbums.map((album, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card 
                    sx={{ 
                      height: '100%', 
                      cursor: 'pointer',
                      transition: 'transform 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 4
                      }
                    }}
                    onClick={() => handleSearchAlbum(currentArtist, album)}
                  >
                    <CardContent sx={{ textAlign: 'center', py: 4 }}>
                      <Album sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                      <Typography variant="h6" component="h3" gutterBottom>
                        {album}
                      </Typography>
                      <Typography color="text.secondary">
                        {currentArtist}
                      </Typography>
                      <Button 
                        variant="outlined" 
                        sx={{ mt: 2 }}
                        fullWidth
                      >
                        Ver Canciones
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {/* ✅ NUEVO: Pestaña 3 - Canciones del Álbum */}
      {activeTab === 2 && (
        <Box sx={{ mb: 6 }}>
          <Typography variant="h5" gutterBottom>
            🎵 {currentAlbum} - {currentArtist}
            {albumSongs.length > 0 && ` (${albumSongs.length} canciones)`}
          </Typography>

          {loading ? (
            <Typography align="center" sx={{ py: 4 }}>
              <CircularProgress sx={{ mr: 2 }} />
              Cargando canciones del álbum...
            </Typography>
          ) : albumSongs.length === 0 ? (
            <Typography align="center" sx={{ py: 4 }} color="text.secondary">
              No se encontraron canciones en este álbum
            </Typography>
          ) : (
            <Grid container spacing={3}>
              {albumSongs.map((song) => (
                <Grid item xs={12} sm={6} md={4} key={song.id}>
                  <Card sx={{ height: '100%', position: 'relative' }}>
                    <IconButton
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        zIndex: 1
                      }}
                      onClick={() => isFavorite(song.id) ? handleRemoveFavorite(song.id) : handleAddFavorite(song)}
                      color={isFavorite(song.id) ? 'error' : 'default'}
                      disabled={loading}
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
                        💿 {song.album}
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
      )}

      {/* Snackbar para notificaciones */}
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