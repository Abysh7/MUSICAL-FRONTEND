'use client';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Box,
  Typography,
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Alert,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress
} from '@mui/material';
import { Delete, Warning } from '@mui/icons-material';

export default function AdminPage() {
  const { user, token } = useSelector(state => state.auth);
  const router = useRouter();
  
  const [songs, setSongs] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, song: null });

  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (!isAuthenticated || !isAdmin) {
      router.push('/');
    }
  }, [isAuthenticated, isAdmin, router]);

  const fetchSongs = async () => {
    if (!token) {
      console.log('No hay token disponible');
      return;
    }

    try {
      const response = await axios.get('http://localhost:8000/api/songs', {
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
    if (token && isAdmin) {
      fetchSongs();
    }
  }, [token, isAdmin]);

  const handleDeleteSong = async (songId) => {
    if (!token) {
      setMessage('Error: No hay token de autenticación');
      return;
    }

    setLoading(true);
    try {
      await axios.delete(`http://localhost:8000/api/songs/${songId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      setMessage('✅ Canción eliminada exitosamente');
      fetchSongs(); // Recargar la lista
      setDeleteDialog({ open: false, song: null });

    } catch (error) {
      console.error('Error eliminando canción:', error);
      let errorMessage = 'Error al eliminar la canción';
      
      if (error.response?.status === 401) {
        errorMessage = 'Error de autenticación. Por favor, vuelve a iniciar sesión.';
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

  const openDeleteDialog = (song) => {
    setDeleteDialog({ open: true, song });
  };

  const closeDeleteDialog = () => {
    setDeleteDialog({ open: false, song: null });
  };

  if (!isAuthenticated || !isAdmin) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <Typography>Redirigiendo...</Typography>
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h3" component="h1" gutterBottom>
            Panel de Administración
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Bienvenido, Administrador {user?.name}!
          </Typography>
          <Chip 
            label={`${songs.length} canciones en el sistema`} 
            color="primary" 
            variant="outlined"
            sx={{ mt: 1 }}
          />
        </Box>
      </Box>

      {message && (
        <Alert 
          severity={String(message).includes('✅') ? 'success' : 'error'}
          sx={{ mb: 3 }}
        >
          {String(message)}
        </Alert>
      )}

      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h5" component="h2" gutterBottom>
          Gestión de Canciones
        </Typography>

        {songs.length === 0 ? (
          <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
            {loading ? 'Cargando canciones...' : 'No hay canciones en el sistema'}
          </Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Título</strong></TableCell>
                  <TableCell><strong>Artista</strong></TableCell>
                  <TableCell><strong>Álbum</strong></TableCell>
                  <TableCell><strong>Género</strong></TableCell>
                  <TableCell><strong>Duración</strong></TableCell>
                  <TableCell><strong>Acciones</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {songs.map((song) => (
                  <TableRow key={song.id} hover>
                    <TableCell>{song.title}</TableCell>
                    <TableCell>{song.artist}</TableCell>
                    <TableCell>{song.album}</TableCell>
                    <TableCell>
                      <Chip label={song.genre} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>{song.duration} segundos</TableCell>
                    <TableCell>
                      <IconButton 
                        color="error" 
                        onClick={() => openDeleteDialog(song)}
                        disabled={loading}
                      >
                        <Delete />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Diálogo de Confirmación para Eliminar */}
      <Dialog open={deleteDialog.open} onClose={closeDeleteDialog}>
        <DialogTitle>
          <Warning color="warning" sx={{ mr: 1, verticalAlign: 'middle' }} />
          Confirmar Eliminación
        </DialogTitle>
        <DialogContent>
          <Typography>
            ¿Estás seguro de que quieres eliminar la canción:
          </Typography>
          <Typography variant="h6" color="primary" sx={{ mt: 1 }}>
            "{deleteDialog.song?.title}" de {deleteDialog.song?.artist}?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Esta acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog} disabled={loading}>
            Cancelar
          </Button>
          <Button 
            onClick={() => handleDeleteSong(deleteDialog.song?.id)}
            color="error" 
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <Delete />}
          >
            {loading ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}