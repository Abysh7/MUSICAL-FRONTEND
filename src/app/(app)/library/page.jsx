'use client';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';
import { 
  Box, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  IconButton, 
  CircularProgress
} from '@mui/material';
import { 
  PlayArrow, 
  Favorite, 
  Album, 
  MusicNote 
} from '@mui/icons-material';
import { 
  fetchAllSongs, 
  setCurrentSong, 
  playSong 
} from '@/lib/slices/musicSlice';

// --- ESTILOS PREMIUM DE BIBLIOTECA (Estilo Spotify) ---

const PageContainer = styled(Box)`
  padding: 32px;
  color: white;
  min-height: 100vh;
  background-color: #120215ff;
`;

const HeaderTitle = styled(Typography)`
  font-weight: 700;
  font-size: 2rem;
  margin-bottom: 24px;
  color: white;
  letter-spacing: -0.5px;
`;

const TabsContainer = styled(Box)`
  display: flex;
  gap: 32px;
  margin-bottom: 32px;
  border-bottom: 1px solid #282828;
`;

const TabText = styled(Typography)`
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  padding-bottom: 12px;
  color: ${props => props.$active ? 'white' : '#b3b3b3'};
  position: relative;
  transition: color 0.2s ease;

  &:hover {
    color: white;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    width: 100%;
    height: 4px;
    background-color: #870f97ff;
    display: ${props => props.$active ? 'block' : 'none'};
    border-radius: 4px 4px 0 0;
  }
`;

const LibraryCard = styled(Card)`
  background-color: #181818;
  color: white;
  border-radius: 8px;
  border: none;
  padding: 16px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;

  &:hover {
    background-color: #282828;

    .play-btn {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const CardImageContainer = styled(Box)`
  width: 100%;
  aspect-ratio: 1/1;
  background: ${props => props.$gradient || '#333'};
  border-radius: 4px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 24px rgba(0,0,0,0.5);
  position: relative;
  color: white;
`;

const FloatingPlayButton = styled(IconButton)`
  position: absolute;
  bottom: 8px;
  right: 8px;
  background-color: #8e179dff;
  color: black;
  box-shadow: 0 4px 12px rgba(16, 16, 16, 1);
  width: 48px;
  height: 48px;
  opacity: 0;
  transform: translateY(8px);
  transition: all 0.3s ease;
  z-index: 2;

  &:hover {
    background-color: #f15cfcff;
    transform: scale(1.05);
  }
`;

export default function LibraryPage() {
  const dispatch = useDispatch();
  const { songs, albums, userFavorites, loading } = useSelector(state => state.music);
  const { token } = useSelector(state => state.auth);
  const [activeTab, setActiveTab] = useState('playlists'); 

  // Datos simulados para playlists
  const dummyPlaylists = [
    { 
      id: 'p1', 
      title: 'Mis Favoritos', 
      subtitle: 'De Ti', 
      gradient: 'linear-gradient(135deg, #a12092ff, #50cfe5ff)', 
      icon: <Favorite /> 
    },
    { 
      id: 'p2', 
      title: 'Para Programar', 
      subtitle: 'Playlist', 
      gradient: 'linear-gradient(135deg, #b725bcff, #47e2edff)',
      icon: <MusicNote />
    },
    { 
      id: 'p3', 
      title: 'Éxitos Globales', 
      subtitle: 'Playlist', 
      gradient: 'linear-gradient(135deg, #a5278aff, #2a73afff)',
      icon: <MusicNote />
    },
    { 
      id: 'p4', 
      title: 'Gym Motivation', 
      subtitle: 'Playlist', 
      gradient: 'linear-gradient(135deg, #a927c9ff, #8fd3f4)',
      icon: <MusicNote />
    },
    { 
      id: 'p5', 
      title: 'Sintes 80s', 
      subtitle: 'Playlist', 
      gradient: 'linear-gradient(135deg, #e0c3fc, #8ec5fc)',
      icon: <MusicNote />
    },
    { 
      id: 'p6', 
      title: 'Cumbia Mix', 
      subtitle: 'Playlist', 
      gradient: 'linear-gradient(135deg, #f093fb, #3f94dfff)',
      icon: <MusicNote />
    },
  ];

  // Datos simulados para podcasts
  const dummyPodcasts = [
    { 
      id: 'pod1', 
      title: 'Tech Talk Daily', 
      subtitle: 'Podcast', 
      gradient: 'linear-gradient(135deg, #c256daff, #2b94b7ff)'
    },
    { 
      id: 'pod2', 
      title: 'Historias Nocturnas', 
      subtitle: 'Podcast', 
      gradient: 'linear-gradient(135deg, #e729fcff, #31e5c1ff)'
    },
    { 
      id: 'pod3', 
      title: 'Ciencia Express', 
      subtitle: 'Podcast', 
      gradient: 'linear-gradient(135deg, #d22ad0ff, #00f2fe)'
    },
    { 
      id: 'pod4', 
      title: 'Comedia Random', 
      subtitle: 'Podcast', 
      gradient: 'linear-gradient(135deg, #43e97b, #38f9d7)'
    },
  ];

  useEffect(() => {
    if (token) {
      dispatch(fetchAllSongs(token));
    }
  }, [token, dispatch]);

  const handlePlay = (e, item) => {
    e.stopPropagation();
    
    // Solo reproducir si es una canción real (no playlist/podcast dummy)
    if (item.id.toString().startsWith('p') || item.id.toString().startsWith('pod')) {
      // Aquí podrías implementar la reproducción de playlists/podcasts
      console.log(`Reproduciendo: ${item.title}`);
      return;
    }
    
    // Es una canción real
    dispatch(setCurrentSong(item));
    dispatch(playSong());
  };

  // Generador de colores para ítems sin imagen
  const getGradient = (index) => {
    const gradients = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%)',
      'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)',
      'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)',
      'linear-gradient(135deg, #a6c0fe 0%, #f68084 100%)',
      'linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)',
    ];
    return gradients[index % gradients.length];
  };

  const renderContent = () => {
    let dataToShow = [];
    let typeLabel = "Canción";
    let IconFallback = MusicNote;

    // Lógica de pestañas
    switch (activeTab) {
      case 'playlists':
        dataToShow = dummyPlaylists;
        typeLabel = "Playlist";
        break;
      case 'songs':
        dataToShow = songs;
        typeLabel = "Canción";
        break;
      case 'albums':
        dataToShow = albums;
        typeLabel = "Álbum";
        IconFallback = Album;
        break;
      case 'favorites':
        dataToShow = userFavorites;
        typeLabel = "Canción";
        IconFallback = Favorite;
        break;
      case 'podcasts':
        dataToShow = dummyPodcasts;
        typeLabel = "Podcast";
        break;
      default:
        dataToShow = [];
    }

    // Loading state (excepto para pestañas con datos dummy)
    if (loading && !['playlists', 'podcasts'].includes(activeTab)) {
      return (
        <Box display="flex" justifyContent="center" py={10}>
          <CircularProgress sx={{ color: '#1DB954' }} />
        </Box>
      );
    }

    // Empty state
    if (dataToShow.length === 0) {
      return (
        <Box textAlign="center" py={10}>
          <Typography variant="h6" color="text.secondary">
            {activeTab === 'favorites' 
              ? 'Aún no tienes canciones favoritas' 
              : `No hay ${typeLabel.toLowerCase()}s disponibles`
            }
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {activeTab === 'favorites' 
              ? 'Agrega algunas canciones desde la pestaña "Canciones"' 
              : 'Explora y descubre nuevo contenido'
            }
          </Typography>
        </Box>
      );
    }

    return (
      <Grid container spacing={3}>
        {dataToShow.map((item, index) => (
          <Grid item xs={6} sm={4} md={3} lg={2.4} key={item.id}>
            <LibraryCard>
              <CardImageContainer $gradient={item.gradient || getGradient(index)}>
                {item.icon ? (
                  <Box sx={{ transform: 'scale(2)' }}>{item.icon}</Box>
                ) : (
                  activeTab === 'albums' ? 
                    <Album sx={{ fontSize: 60 }} /> : 
                    <IconFallback sx={{ fontSize: 60 }} />
                )}
                <FloatingPlayButton 
                  className="play-btn" 
                  onClick={(e) => handlePlay(e, item)}
                >
                  <PlayArrow sx={{ fontSize: 30 }} />
                </FloatingPlayButton>
              </CardImageContainer>

              <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    fontWeight: '700', 
                    fontSize: '1rem', 
                    whiteSpace: 'nowrap', 
                    overflow: 'hidden', 
                    textOverflow: 'ellipsis', 
                    mb: 0.5 
                  }}
                >
                  {item.title || item.name}
                </Typography>
                <Typography 
                  variant="caption" 
                  sx={{ 
                    color: '#b3b3b3', 
                    fontSize: '0.85rem',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: 'block'
                  }}
                >
                  {item.subtitle || item.artist || typeLabel}
                </Typography>
              </CardContent>
            </LibraryCard>
          </Grid>
        ))}
      </Grid>
    );
  };

  return (
    <PageContainer>
      <HeaderTitle variant="h1">Tu Biblioteca</HeaderTitle>

      <TabsContainer>
        <TabText 
          $active={activeTab === 'playlists'} 
          onClick={() => setActiveTab('playlists')}
        >
          Playlists
        </TabText>
        <TabText 
          $active={activeTab === 'albums'} 
          onClick={() => setActiveTab('albums')}
        >
          Álbumes
        </TabText>
        <TabText 
          $active={activeTab === 'songs'} 
          onClick={() => setActiveTab('songs')}
        >
          Canciones
        </TabText>
        <TabText 
          $active={activeTab === 'favorites'} 
          onClick={() => setActiveTab('favorites')}
        >
          Tus me gusta
        </TabText>
        <TabText 
          $active={activeTab === 'podcasts'} 
          onClick={() => setActiveTab('podcasts')}
        >
          Podcasts
        </TabText>
      </TabsContainer>

      {renderContent()}
    </PageContainer>
  );
}