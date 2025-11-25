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
  IconButton
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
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

// 🎨 STYLED COMPONENTS MEJORADOS - ESTILO SPOTIFY
const PageContainer = styled(Box)`
  padding: 24px;
  color: white;
  min-height: 100vh;
  background: linear-gradient(180deg, #3d0f36ff 0%, #121212 50%, #000000 100%);
`;

const SectionTitle = styled(Typography)`
  font-weight: bold;
  margin-bottom: 16px;
  color: white;
  font-size: 1.5rem;
`;

const GreetingTitle = styled(Typography)`
  font-weight: bold;
  color: white;
  font-size: 2rem;
  margin-bottom: 8px;
`;

// ✅ Tarjetas cuadradas estilo Spotify
const SquareCard = styled(Card)`
  background: #181818;
  color: white;
  transition: all 0.3s ease;
  border-radius: 8px;
  border: none;
  overflow: hidden;
  padding: 16px;
  cursor: pointer;
  position: relative;
  height: 100%;

  &:hover {
    background: #282828;
    transform: translateY(-5px);
    
    .play-button {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

// ✅ Tarjetas de la sección "Buenos días"
const QuickAccessCard = styled(Card)`
  background: linear-gradient(135deg, #15f7fbff 0%, #923fbcff 50%, #f135b2ff 100%);
  color: white;
  transition: all 0.3s ease;
  border-radius: 8px;
  border: none;
  overflow: hidden;
  cursor: pointer;
  height: 80px;
  position: relative;

  &:hover {
    transform: scale(1.02);
    box-shadow: 0 8px 20px rgba(255, 255, 255, 0.1);
  }
`;

const AlbumImage = styled(Box)`
  width: 100%;
  height: 160px;
  background: linear-gradient(135deg, #11cde1ff 0%, #ef3fcfff 100%);
  border-radius: 4px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  color: white;
`;

const PlayButton = styled(IconButton)`
  background-color: #1DB954;
  color: black;
  position: absolute;
  bottom: 16px;
  right: 16px;
  opacity: 0;
  transform: translateY(8px);
  transition: all 0.3s ease;

  &:hover {
    background-color: #1ed760;
    transform: scale(1.05);
  }
`;

const FavoriteButton = styled(IconButton)`
  color: ${props => props.$isfavorite ? '#1DB954' : '#b3b3b3'};
  transition: all 0.3s ease;
  position: absolute;
  top: 16px;
  right: 16px;

  &:hover {
    color: #1DB954;
    transform: scale(1.1);
  }
`;

export default function UserPage() {
  const dispatch = useDispatch();
  const { user, token } = useSelector(state => state.auth);
  const { songs, albums, userFavorites, loading } = useSelector(state => state.music);
  
  const [featuredArtists, setFeaturedArtists] = useState([]);
  const [popularSongs, setPopularSongs] = useState([]);

  // ✅ CORREGIDO: Función para formatear tiempo
  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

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
      const uniqueArtists = albums.reduce((acc, album) => {
        if (album.artist && !acc.find(artist => artist.name === album.artist)) {
          acc.push({
            id: album.id || Math.random(), // ✅ CORREGIDO: ID seguro
            name: album.artist,
            plays: '1.0M', // Placeholder
            type: 'Artista'
          });
        }
        return acc;
      }, []);
      
      setFeaturedArtists(uniqueArtists.slice(0, 6));
    }

    if (songs.length > 0) {
      const sortedSongs = [...songs]
        .sort((a, b) => (b.duration || 0) - (a.duration || 0))
        .slice(0, 6);
      
      setPopularSongs(sortedSongs);
    }
  }, [albums, songs]);

  const handleToggleFavorite = async (song) => {
    if (!token) return;
    
    try {
      const isFav = userFavorites.some(fav => fav.id === song.id);
      if (isFav) {
        dispatch(removeFavorite(song.id)); // ✅ CORREGIDO: Sin token en el payload
      } else {
        dispatch(addFavorite(song)); // ✅ CORREGIDO: Sin token en el payload
      }
    } catch (e) {
      console.error("Error al cambiar favorito:", e);
    }
  };

  const handlePlay = (song) => {
    dispatch(setCurrentSong(song));
    dispatch(playSong());
  };

  const isFavorite = (songId) => {
    return userFavorites.some(fav => fav.id === songId);
  };

  // Datos para la sección "Buenos días"
  const quickAccessItems = [
    { id: 1, title: 'Liked Songs', color: 'linear-gradient(135deg, #405DE6, #833AB4)' },
    { id: 2, title: 'Daily Mix 1', color: 'linear-gradient(135deg, #FFD700, #FF8C00)' },
    { id: 3, title: 'Release Radar', color: 'linear-gradient(135deg, #00B4DB, #0083B0)' },
    { id: 4, title: 'Chill Hits', color: 'linear-gradient(135deg, #667eea, #764ba2)' },
    { id: 5, title: 'Rock Classics', color: 'linear-gradient(135deg, #FF416C, #FF4B2B)' },
    { id: 6, title: 'Podcasts', color: 'linear-gradient(135deg, #11998e, #38ef7d)' }
  ];

  if (!user) {
    return (
      <Box sx={{ p: 3, color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Typography>Redirigiendo...</Typography>
      </Box>
    );
  }

  return (
    <PageContainer>
      {/* ✅ Sección "Buenos días" con Grid de tarjetas */}
      <Box sx={{ mb: 6 }}>
        <GreetingTitle variant="h4">
          ¡Buenas tardes, {user?.name || user?.username}!
        </GreetingTitle>
        
        <Grid container spacing={2} sx={{ mt: 2 }}>
          {quickAccessItems.map((item) => (
            <Grid item xs={12} sm={6} md={4} key={item.id}>
              <QuickAccessCard 
                sx={{ 
                  background: item.color
                }}
              >
                <CardContent sx={{ height: '100%', display: 'flex', alignItems: 'center', p: 2 }}>
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      fontWeight: 'bold',
                      fontSize: '1.1rem',
                      textShadow: '1px 1px 2px rgba(9, 42, 36, 0.5)'
                    }}
                  >
                    {item.title}
                  </Typography>
                </CardContent>
              </QuickAccessCard>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* ✅ Sección "Made For You" - Tarjetas cuadradas */}
      <Box sx={{ mb: 6 }}>
        <SectionTitle variant="h5">
          Hecho para {user?.name || user?.username}
        </SectionTitle>
        
        <Grid container spacing={3}>
          {popularSongs.length > 0 ? (
            popularSongs.map((song) => (
              <Grid item xs={6} sm={4} md={2} key={song.id}>
                <SquareCard>
                  <AlbumImage>
                    {song.title?.charAt(0) || '🎵'}
                  </AlbumImage>
                  
                  <FavoriteButton 
                    $isfavorite={isFavorite(song.id)}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleFavorite(song);
                    }}
                    size="small"
                  >
                    {isFavorite(song.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                  </FavoriteButton>
                  
                  <CardContent sx={{ p: 0 }}>
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        fontWeight: 'bold',
                        fontSize: '0.9rem',
                        lineHeight: 1.2,
                        mb: 0.5,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {song.title}
                    </Typography>
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        color: '#b3b3b3',
                        fontSize: '0.8rem',
                        lineHeight: 1.2,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        display: 'block'
                      }}
                    >
                      {song.artist}
                    </Typography>
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        color: '#b3b3b3',
                        fontSize: '0.7rem',
                        display: 'block',
                        mt: 0.5
                      }}
                    >
                      {formatTime(song.duration)}
                    </Typography>
                  </CardContent>

                  <PlayButton 
                    className="play-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlay(song);
                    }}
                    size="small"
                  >
                    <PlayIcon fontSize="small" />
                  </PlayButton>
                </SquareCard>
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Typography sx={{ color: '#b3b3b3', textAlign: 'center' }}>
                {loading ? 'Cargando canciones...' : 'No hay canciones disponibles'}
              </Typography>
            </Grid>
          )}
        </Grid>
      </Box>

      {/* ✅ Sección "Tu música" - Favoritas */}
      <Box sx={{ mb: 6 }}>
        <SectionTitle variant="h5">
          Tu música ({userFavorites.length})
        </SectionTitle>
        
        <Grid container spacing={3}>
          {userFavorites.length > 0 ? (
            userFavorites.slice(0, 6).map((song) => (
              <Grid item xs={6} sm={4} md={2} key={song.id}>
                <SquareCard>
                  <AlbumImage sx={{ background: 'linear-gradient(135deg, #FF416C, #FF4B2B)' }}>
                    ♥️
                  </AlbumImage>
                  
                  <CardContent sx={{ p: 0 }}>
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        fontWeight: 'bold',
                        fontSize: '0.9rem',
                        lineHeight: 1.2,
                        mb: 0.5,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {song.title}
                    </Typography>
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        color: '#b3b3b3',
                        fontSize: '0.8rem',
                        lineHeight: 1.2,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        display: 'block'
                      }}
                    >
                      {song.artist}
                    </Typography>
                  </CardContent>

                  <PlayButton 
                    className="play-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlay(song);
                    }}
                    size="small"
                  >
                    <PlayIcon fontSize="small" />
                  </PlayButton>
                </SquareCard>
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Typography sx={{ color: '#b3b3b3', textAlign: 'center' }}>
                Aún no tienes canciones favoritas
              </Typography>
            </Grid>
          )}
        </Grid>
      </Box>

      {/* ✅ Sección "Artistas populares" */}
      <Box sx={{ mb: 4 }}>
        <SectionTitle variant="h5">
          Artistas populares
        </SectionTitle>
        
        <Grid container spacing={3}>
          {featuredArtists.length > 0 ? (
            featuredArtists.map((artist) => (
              <Grid item xs={6} sm={4} md={2} key={artist.id}>
                <SquareCard>
                  <AlbumImage sx={{ borderRadius: '50%', background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
                    {artist.name?.charAt(0) || 'A'}
                  </AlbumImage>
                  
                  <CardContent sx={{ p: 0, textAlign: 'center' }}>
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        fontWeight: 'bold',
                        fontSize: '0.9rem',
                        lineHeight: 1.2,
                        mb: 0.5,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {artist.name}
                    </Typography>
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        color: '#b3b3b3',
                        fontSize: '0.7rem',
                        lineHeight: 1.2
                      }}
                    >
                      Artista
                    </Typography>
                  </CardContent>

                  <PlayButton 
                    className="play-button"
                    size="small"
                  >
                    <PlayIcon fontSize="small" />
                  </PlayButton>
                </SquareCard>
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
    </PageContainer>
  );
}