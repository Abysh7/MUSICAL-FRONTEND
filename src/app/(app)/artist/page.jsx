'use client';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { logout } from '@/lib/slices/authSlice';
import axios from 'axios';
import {
  TextField,
  Button,
  Box,
  Typography,
  Paper,
  Container,
  Grid,
  Card,
  CardContent,
  Alert
} from '@mui/material';
import { Add, Logout } from '@mui/icons-material';

export default function ArtistDashboard() {
  const { user, token } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const router = useRouter();
  
  const [songData, setSongData] = useState({
    title: '',
    album: '',
    genre: '',
    duration: ''
  });

  const [songs, setSongs] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const isAuthenticated = !!user;

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'artist') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  const fetchSongs = async () => {
    if (!token) {
      console.log('No hay token disponible');
      return;
    }

    try {
      const response = await axios.get('http://localhost:8080/api/songs', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      setSongs(response.data);
    } catch (error) {
      console.error('Error cargando canciones:', error);
      if (error.response?.status === 401) {
        setMessage('Error de autenticación. Por favor, vuelve a iniciar sesión.');
      }
    }
  };

  useEffect(() => {
    if (token && user?.role === 'artist') {
      fetchSongs();
    }
  }, [token, user]);

  const handleLogout = () => {
    dispatch(logout());
    router.push('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    if (!songData.title || !songData.album || !songData.genre || !songData.duration) {
      setMessage('Por favor completa todos los campos');
      setLoading(false);
      return;
    }

    if (!token) {
      setMessage('Error: No hay token de autenticación. Por favor, vuelve a iniciar sesión.');
      setLoading(false);
      return;
    }

    // ✅ DEBUG: Verificar datos antes de enviar
    console.log('Token:', token);
    console.log('User:', user);
    console.log('Request data:', {
      title: songData.title,
      artist: user?.name,
      genre: songData.genre,
      duration: parseInt(songData.duration),
      albumName: songData.album // ✅ CORREGIDO: albumName
    });

    try {
      const response = await axios.post('http://localhost:8080/api/songs/create', 
        {
          title: songData.title,
          artist: user?.name,
          genre: songData.genre,
          duration: parseInt(songData.duration),
          albumName: songData.albumName
        }, 
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      setMessage('¡Canción agregada exitosamente al backend!');
      
      fetchSongs();
      
      setSongData({
        title: '',
        album: '',
        genre: '',
        duration: ''
      });

    } catch (error) {
      console.error('Error agregando canción:', error);
      let errorMessage = 'Error al agregar la canción';
      
      if (error.response?.status === 401) {
        errorMessage = 'Error de autenticación. Por favor, vuelve a iniciar sesión.';
      } else if (error.response?.status === 403) {
        errorMessage = 'No tienes permisos para agregar canciones. Verifica que seas artista.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setMessage(errorMessage);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 5000);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSongData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (!isAuthenticated || user?.role !== 'artist') {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <Typography>Redirigiendo...</Typography>
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h3" component="h1" gutterBottom>
            Dashboard del Artista
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Bienvenido, {user?.name}!
          </Typography>
          {token && (
            <Typography variant="caption" color="primary">
              Token disponible ✓
            </Typography>
          )}
        </Box>
        <Button
          variant="outlined"
          startIcon={<Logout />}
          onClick={handleLogout}
          color="error"
        >
          Cerrar Sesión
        </Button>
      </Box>

      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" component="h2" gutterBottom>
              Agregar Nueva Canción
            </Typography>

            {message && (
              <Alert 
                severity={
                  message.includes('exitosa') ? 'success' : 
                  message.includes('Error') ? 'error' : 'info'
                } 
                sx={{ mb: 2 }}
              >
                {message}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <TextField
                label="Título de la canción"
                name="title"
                value={songData.title}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
                required
              />
              
              <TextField
                label="Álbum"
                name="album"
                value={songData.album}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
                required
              />
              
              <TextField
                label="Género"
                name="genre"
                value={songData.genre}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
                required
              />
              
              <TextField
                label="Duración (segundos)"
                name="duration"
                type="number"
                value={songData.duration}
                onChange={handleInputChange}
                fullWidth
                margin="normal"
                required
                inputProps={{ min: 1 }}
              />

              <Button
                type="submit"
                variant="contained"
                startIcon={<Add />}
                fullWidth
                sx={{ mt: 3 }}
                size="large"
                disabled={loading || !token}
              >
                {loading ? 'Agregando...' : 'Agregar Canción'}
              </Button>

              {!token && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  No hay token de autenticación disponible
                </Alert>
              )}
            </form>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" component="h2" gutterBottom>
              Tus Canciones ({songs.length})
            </Typography>
            
            {songs.length === 0 ? (
              <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                {token ? 'Aún no has agregado canciones' : 'Cargando...'}
              </Typography>
            ) : (
              <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                {songs.map((song) => (
                  <Card key={song.id} sx={{ mb: 2 }}>
                    <CardContent>
                      <Typography variant="h6" component="h3">
                        {song.title}
                      </Typography>
                      <Typography color="text.secondary">
                        Álbum: {song.album}
                      </Typography>
                      <Typography color="text.secondary">
                        Género: {song.genre}
                      </Typography>
                      <Typography color="text.secondary">
                        Duración: {song.duration} segundos
                      </Typography>
                      <Typography color="text.secondary" variant="caption">
                        Artista: {song.artist}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}