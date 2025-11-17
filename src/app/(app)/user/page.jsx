'use client';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import styled from 'styled-components';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  IconButton,
  Chip,
  Avatar
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  MoreHoriz as MoreIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon
} from '@mui/icons-material';
import { 
  fetchAlbums, 
  fetchFavoritesFromBackend, 
  searchSongs, 
  addFavorite, 
  removeFavorite, 
  setCurrentSong,
  playSong 
} from '@/lib/slices/musicSlice';

// 🎨 STYLED COMPONENTS 
const PageContainer = styled(Box)`
  padding: 24px;
  color: white;
  min-height: 100vh;
  background: linear-gradient(135deg, #0F031A 0%, #1A092A 50%, #2A1A3A 100%);
`;

const SectionTitle = styled(Typography)`
  font-weight: bold;
  margin-bottom: 16px;
  color: white;
  font-size: 1.5rem;
  background: linear-gradient(45deg, #F900FF 0%, #A400F9 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const StyledCard = styled(Card)`
  background: linear-gradient(135deg, #2A1A3A 0%, #1A092A 100%);
  color: white;
  transition: all 0.3s ease;
  border-radius: 12px;
  border: 1px solid #301934;
  overflow: hidden;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 25px rgba(249, 0, 255, 0.2);
    border-color: #F900FF;
  }
`;

const StyledAvatar = styled(Avatar)`
  background: linear-gradient(45deg, #F900FF 0%, #A400F9 100%);
  box-shadow: 0 4px 15px rgba(249, 0, 255, 0.3);
`;

const PlayButton = styled(IconButton)`
  color: #F900FF;
  background-color: rgba(249, 0, 255, 0.1);

  &:hover {
    background-color: rgba(249, 0, 255, 0.2);
    transform: scale(1.1);
  }
`;

const FavoriteButton = styled(IconButton)`
  color: ${props => props.$isfavorite ? '#F900FF' : '#b3b3b3'};
  transition: all 0.3s ease;

  &:hover {
    color: #F900FF;
    transform: scale(1.1);
  }
`;

const ActionButton = styled(Button)`
  color: #F900FF;
  border-radius: 20px;
  text-transform: none;
  font-weight: bold;

  &:hover {
    background-color: rgba(249, 0, 255, 0.1);
  }
`;

export default function UserPage() {
  const dispatch = useDispatch();
  const { user, token } = useSelector(state => state.auth);
  const { songs, albums, userFavorites, loading } = useSelector(state => state.music);
  
  const [featuredArtists, setFeaturedArtists] = useState([]);
  const [popularSongs, setPopularSongs] = useState([]);

  // Carga inicial de datos reales
  useEffect(() => {
    if (token) {
      dispatch(fetchFavoritesFromBackend(token));
      dispatch(fetchAlbums(token));
      dispatch(searchSongs({ search: '', token }));
    }
  }, [token, dispatch]);

  // Procesar datos reales
  useEffect(() => {
    if (albums.length > 0) {
      // Crear artistas únicos desde los álbumes
      const uniqueArtists = albums.reduce((acc, album) => {
        if (album.artist && !acc.find(artist => artist.name === album.artist)) {
          acc.push({
            id: album.id,
            name: album.artist,
            plays: album.streams ? `${(album.streams / 1000000).toFixed(1)}M` : '1.0M',
            type: 'Artista'
          });
        }
        return acc;
      }, []);
      
      setFeaturedArtists(uniqueArtists.slice(0, 4));
    }

    if (songs.length > 0) {
      // Ordenar canciones por popularidad
      const sortedSongs = [...songs]
        .sort((a, b) => (b.streams || b.duration) - (a.streams || a.duration))
        .slice(0, 6);
      
      setPopularSongs(sortedSongs);
    }
  }, [albums, songs]);

  const handleToggleFavorite = async (song) => {
    if (!token) return;
    const isFav = userFavorites.some(fav => fav.id === song.id);
    
    try {
      if (isFav) {
        dispatch(removeFavorite({ songId: song.id, token })); // ✅ CORREGIDO
      } else {
        dispatch(addFavorite({ song, token })); // ✅ CORREGIDO
      }
    } catch (e) {
      console.error("Error al cambiar favorito:", e);
    }
  };

  const handlePlay = (song) => {
    dispatch(setCurrentSong(song));
    dispatch(playSong(song));
  };

  const isFavorite = (songId) => {
    return userFavorites.some(fav => fav.id === songId);
  };

  // Obtener el top result (primera canción popular o primer álbum)
  const topResult = popularSongs[0] || albums[0] || {
    title: 'Música Destacada',
    artist: 'Variados Artistas',
    description: 'Descubre lo mejor de nuestra colección'
  };

  // Crear lista de artistas populares para la sección Artists
  const popularArtistsList = featuredArtists.slice(0, 4);

  if (!user) {
    return <Box sx={{ p: 3, color: 'white' }}>Redirigiendo...</Box>;
  }

  return (
    <PageContainer>
      {/* Header con saludo personalizado */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ 
          fontWeight: 'bold', 
          mb: 1,
          background: 'linear-gradient(45deg, #F900FF 0%, #A400F9 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          ¡Buenas tardes, {user?.name || user?.username}!
        </Typography>
        <Typography variant="h6" sx={{ color: '#b3b3b3' }}>
          {userFavorites.length > 0 
            ? `Tienes ${userFavorites.length} canciones favoritas` 
            : 'Descubre nueva música hoy'
          }
        </Typography>
      </Box>

      {/* Top Result Section - Con datos reales */}
      <Box sx={{ mb: 4 }}>
        <SectionTitle variant="h5">
          Resultado principal
        </SectionTitle>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <StyledCard>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <StyledAvatar sx={{ width: 80, height: 80, mr: 2 }}>
                    {topResult.title?.charAt(0) || 'M'}
                  </StyledAvatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {topResult.title || 'Música Destacada'}
                    </Typography>
                    <Chip 
                      label={topResult.artist ? 'ARTISTA' : 'COLECCIÓN'} 
                      size="small" 
                      sx={{ 
                        backgroundColor: '#301934', 
                        color: '#F900FF', 
                        mt: 1,
                        fontWeight: 'bold'
                      }} 
                    />
                  </Box>
                </Box>
                <Typography variant="body2" sx={{ color: '#b3b3b3' }}>
                  {topResult.artist || 'Variados Artistas'}
                </Typography>
                <Typography variant="body2" sx={{ color: '#b3b3b3' }}>
                  {topResult.description || 'Lo mejor de nuestra colección musical'}
                </Typography>
                {topResult.streams && (
                  <Typography variant="body2" sx={{ color: '#F900FF', mt: 1 }}>
                    {topResult.streams.toLocaleString()} streams
                  </Typography>
                )}
              </CardContent>
              <CardActions>
                <PlayButton onClick={() => topResult.id && handlePlay(topResult)}>
                  <PlayIcon />
                </PlayButton>
                <FavoriteButton 
                  $isfavorite={topResult.id && isFavorite(topResult.id)}
                  onClick={() => topResult.id && handleToggleFavorite(topResult)}
                >
                  {topResult.id && isFavorite(topResult.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                </FavoriteButton>
              </CardActions>
            </StyledCard>
          </Grid>
        </Grid>
      </Box>

      {/* Artists Section - Con datos reales */}
      <Box sx={{ mb: 4 }}>
        <SectionTitle variant="h5">
          Artistas
        </SectionTitle>
        <Grid container spacing={2}>
          {popularArtistsList.length > 0 ? (
            popularArtistsList.map((artist) => (
              <Grid item xs={12} sm={6} md={3} key={artist.id}>
                <StyledCard>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <StyledAvatar sx={{ width: 40, height: 40, mr: 2 }}>
                        {artist.name?.charAt(0) || 'A'}
                      </StyledAvatar>
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                          {artist.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#b3b3b3' }}>
                          Artista
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </StyledCard>
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Typography sx={{ color: '#b3b3b3', textAlign: 'center' }}>
                {loading ? 'Cargando artistas...' : 'No hay artistas disponibles'}
              </Typography>
            </Grid>
          )}
        </Grid>
      </Box>

      {/* Popular Artists Section - Con datos reales */}
      <Box sx={{ mb: 4 }}>
        <SectionTitle variant="h5">
          Artistas populares
        </SectionTitle>
        <Grid container spacing={3}>
          {featuredArtists.length > 0 ? (
            featuredArtists.map((artist) => (
              <Grid item xs={12} sm={6} md={3} key={artist.id}>
                <StyledCard>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <StyledAvatar sx={{ width: 60, height: 60, mr: 2 }}>
                        {artist.name?.charAt(0) || 'A'}
                      </StyledAvatar>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                          {artist.name}
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#b3b3b3' }}>
                          {artist.plays} reproducciones
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                  <CardActions>
                    <ActionButton 
                      size="small" 
                      startIcon={<PlayIcon />}
                    >
                      Reproducir
                    </ActionButton>
                    <FavoriteButton 
                      size="small" 
                      $isfavorite={false}
                    >
                      <FavoriteBorderIcon />
                    </FavoriteButton>
                  </CardActions>
                </StyledCard>
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Typography sx={{ color: '#b3b3b3', textAlign: 'center' }}>
                {loading ? 'Cargando artistas...' : 'No hay artistas populares'}
              </Typography>
            </Grid>
          )}
        </Grid>
      </Box>

      {/* New Releases Section - Con datos reales */}
      <Box sx={{ mb: 4 }}>
        <SectionTitle variant="h5">
          Novedades populares
        </SectionTitle>
        <Grid container spacing={3}>
          {popularSongs.length > 0 ? (
            popularSongs.slice(0, 3).map((song) => (
              <Grid item xs={12} sm={6} md={4} key={song.id}>
                <StyledCard>
                  <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {song.title}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#b3b3b3', mb: 1 }}>
                      {song.artist}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#F900FF' }}>
                      {song.streams ? `${(song.streams / 1000000).toFixed(1)}M` : '1.0M'} streams
                    </Typography>
                    {song.duration && (
                      <Typography variant="caption" sx={{ color: '#b3b3b3', display: 'block' }}>
                        {formatTime(song.duration)}
                      </Typography>
                    )}
                  </CardContent>
                  <CardActions>
                    <ActionButton 
                      size="small"
                      onClick={() => handlePlay(song)}
                    >
                      Escuchar
                    </ActionButton>
                    <FavoriteButton 
                      size="small"
                      onClick={() => handleToggleFavorite(song)}
                      $isfavorite={isFavorite(song.id)}
                    >
                      {isFavorite(song.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                    </FavoriteButton>
                  </CardActions>
                </StyledCard>
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Typography sx={{ color: '#b3b3b3', textAlign: 'center' }}>
                {loading ? 'Cargando novedades...' : 'No hay novedades disponibles'}
              </Typography>
            </Grid>
          )}
        </Grid>
      </Box>
    </PageContainer>
  );
}

// Función auxiliar para formatear tiempo
function formatTime(seconds) {
  if (isNaN(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}