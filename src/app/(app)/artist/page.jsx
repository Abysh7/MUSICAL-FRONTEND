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
  Alert,
  Chip,
  Stack
} from '@mui/material';
import { Add, Logout, AccessTime } from '@mui/icons-material';

export default function ArtistDashboard() {
  const { user, token } = useSelector(state => state.auth); // ← Para MOSTRAR datos (user.name)
  const dispatch = useDispatch();
  const router = useRouter();
  
  const [songData, setSongData] = useState({
    title: '',
    album: '',
    genre: '',
    minutes: '',
    seconds: ''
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

  // ✅ HÍBRIDO SEGURO: localStorage para PETICIONES HTTP
  const fetchSongs = async () => {
    try {
      // SEGURO: localStorage es INSTANTÁNEO aunque Redux tarde
      const localToken = localStorage.getItem('token'); 

      if (!localToken) {
        console.log('No hay token en localStorage');
        return;
      }

      const response = await axios.get('http://localhost:8000/api/songs', {
        headers: {
          Authorization: `Bearer ${localToken}` // ← LOCALSTORAGE para peticiones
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
    fetchSongs();
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    router.push('/');
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const totalDuration = (parseInt(songData.minutes || 0) * 60) + parseInt(songData.seconds || 0);

    if (!songData.title || !songData.album || !songData.genre || totalDuration <= 0) {
      setMessage('Por favor completa todos los campos y verifica la duración');
      setLoading(false);
      return;
    }

    // ✅ HÍBRIDO SEGURO: localStorage para PETICIONES HTTP
    const localToken = localStorage.getItem('token');

    if (!localToken) {
      setMessage('Error: Sesión expirada. Recarga la página.');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('http://localhost:8000/api/songs', 
        {
          title: songData.title,
          artist: user?.name, // ← REDUX para mostrar datos
          genre: songData.genre,
          duration: totalDuration,
          album: songData.album
        }, 
        {
          headers: {
            'Authorization': `Bearer ${localToken}`, // ← LOCALSTORAGE para peticiones
            'Content-Type': 'application/json'
          }
        }
      );

      setMessage('¡Canción agregada exitosamente!');
      
      fetchSongs();
      
      setSongData({
        title: '',
        album: '',
        genre: '',
        minutes: '',
        seconds: ''
      });

    } catch (error) {
      console.error('Error agregando canción:', error);
      let errorMessage = 'Error al agregar la canción';
      
      if (error.response?.status === 401) {
        errorMessage = 'Error de autenticación. Por favor, vuelve a iniciar sesión.';
      } else if (error.response?.status === 403) {
        errorMessage = 'No tienes permisos para agregar canciones. Verifica que seas artista.';
      } else if (error.response?.data?.message) {
        errorMessage = String(error.response.data.message);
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
            Bienvenido, {user?.name}! {/* ← REDUX para mostrar datos */}
          </Typography>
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
                  String(message).includes('exitosa') ? 'success' : 
                  String(message).includes('Error') ? 'error' : 'info'
                } 
                sx={{ mb: 2 }}
              >
                {String(message)}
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
              
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2, mb: 1 }}>
                Duración:
              </Typography>
              <Stack direction="row" spacing={2}>
                <TextField
                  label="Minutos"
                  name="minutes"
                  type="number"
                  value={songData.minutes}
                  onChange={handleInputChange}
                  fullWidth
                  required
                  inputProps={{ min: 0 }}
                />
                <TextField
                  label="Segundos"
                  name="seconds"
                  type="number"
                  value={songData.seconds}
                  onChange={handleInputChange}
                  fullWidth
                  required
                  inputProps={{ min: 0, max: 59 }}
                />
              </Stack>

              <Button
                type="submit"
                variant="contained"
                startIcon={<Add />}
                fullWidth
                sx={{ mt: 3 }}
                size="large"
                disabled={loading}
              >
                {loading ? 'Agregando...' : 'Agregar Canción'}
              </Button>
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
                Aún no has agregado canciones
              </Typography>
            ) : (
              <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                {songs.map((song) => (
                  <Card key={song.id} sx={{ mb: 2 }}>
                    <CardContent>
                      <Typography variant="h6" component="h3">
                        {song.title}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Typography color="text.secondary">
                          Álbum: {song.album}
                        </Typography>
                        <Chip 
                          label={song.genre} 
                          size="small" 
                          variant="outlined" 
                          color="primary"
                        />
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AccessTime fontSize="small" color="action" />
                        <Typography color="text.secondary">
                          Duración: {formatTime(song.duration)}
                        </Typography>
                      </Box>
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