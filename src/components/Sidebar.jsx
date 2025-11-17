'use client';
import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '@/lib/slices/authSlice';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Box,
  Divider
} from '@mui/material';
import {
  Home as HomeIcon,
  Search as SearchIcon,
  LibraryMusic as LibraryIcon,
  Person as PersonIcon,
  AdminPanelSettings as AdminIcon,
  Logout as LogoutIcon,
  Favorite as FavoriteIcon,
  Add as AddIcon,
  Podcasts as PodcastsIcon
} from '@mui/icons-material';

const drawerWidth = 240;

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);

  // Menú base para todos los usuarios
  const baseMenuItems = [
    { text: 'Inicio', icon: <HomeIcon />, path: '/user' },
    { text: 'Buscar', icon: <SearchIcon />, path: '/search' },
    { text: 'Tu Biblioteca', icon: <LibraryIcon />, path: '/library' },
  ];

  // Menú adicional según el rol
  const roleMenuItems = [
    ...(user?.role === 'artist' || user?.role === 'ARTIST'
      ? [{ text: 'Panel Artista', icon: <PersonIcon />, path: '/artist' }] 
      : []),
    ...(user?.role === 'admin' || user?.role === 'ADMIN'
      ? [{ text: 'Panel Admin', icon: <AdminIcon />, path: '/admin' }] 
      : [])
  ];

  const menuItems = [...baseMenuItems, ...roleMenuItems];

  // Playlists estáticas estilo Spotify
  const playlists = [
    'Daily Drive',
    'Viral Hits', 
    'The Answer',
    'Liked Songs',
    'Your Episodes',
    'Recently played',
    'Discover Weekly',
    'Release Radar'
  ];

  const handleLogout = () => {
    dispatch(logout());
    router.push('/login');
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: '#000000',
          color: '#b3b3b3',
          border: 'none',
          display: 'flex',
          flexDirection: 'column'
        },
      }}
    >
      {/* Logo Section */}
      <Box sx={{ p: 2, pb: 1 }}>
        <Typography 
          variant="h6" 
          sx={{ 
            fontWeight: 'bold', 
            color: 'white',
            fontSize: '1.5rem',
            letterSpacing: -0.5
          }}
        >
          Musical
        </Typography>
      </Box>

      {/* Menú Principal */}
      <List sx={{ flex: 0 }}>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ display: 'block' }}>
            <ListItemButton
              onClick={() => router.push(item.path)}
              sx={{
                borderRadius: '4px',
                mx: 1,
                mb: 0.5,
                backgroundColor: pathname === item.path ? '#282828' : 'transparent',
                '&:hover': {
                  backgroundColor: pathname === item.path ? '#282828' : '#1a1a1a'
                }
              }}
            >
              <ListItemIcon 
                sx={{ 
                  color: pathname === item.path ? 'white' : '#b3b3b3', 
                  minWidth: 40 
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.text} 
                sx={{
                  '& .MuiListItemText-primary': {
                    fontWeight: pathname === item.path ? 'bold' : 'normal',
                    color: pathname === item.path ? 'white' : '#b3b3b3',
                    fontSize: '0.9rem'
                  }
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      {/* Playlists Section - Se expande */}
      <Box sx={{ flex: 1, overflow: 'auto', mt: 1 }}>
        {/* Create Playlist Button */}
        <List dense>
          <ListItem disablePadding sx={{ display: 'block' }}>
            <ListItemButton
              sx={{
                borderRadius: '4px',
                mx: 1,
                mb: 0.5,
                '&:hover': {
                  backgroundColor: '#282828'
                }
              }}
            >
              <ListItemIcon sx={{ color: '#b3b3b3', minWidth: 40 }}>
                <AddIcon />
              </ListItemIcon>
              <ListItemText 
                primary="Crear playlist" 
                sx={{
                  '& .MuiListItemText-primary': {
                    fontSize: '0.875rem',
                    color: '#b3b3b3'
                  }
                }}
              />
            </ListItemButton>
          </ListItem>

          {/* Liked Songs */}
          <ListItem disablePadding sx={{ display: 'block' }}>
            <ListItemButton
              onClick={() => router.push('/favorites')}
              sx={{
                borderRadius: '4px',
                mx: 1,
                mb: 0.5,
                backgroundColor: pathname === '/favorites' ? '#282828' : 'transparent',
                '&:hover': {
                  backgroundColor: pathname === '/favorites' ? '#282828' : '#1a1a1a'
                }
              }}
            >
              <ListItemIcon 
                sx={{ 
                  color: pathname === '/favorites' ? '#1DB954' : '#b3b3b3', 
                  minWidth: 40 
                }}
              >
                <FavoriteIcon />
              </ListItemIcon>
              <ListItemText 
                primary="Tus me gusta" 
                sx={{
                  '& .MuiListItemText-primary': {
                    fontSize: '0.875rem',
                    fontWeight: pathname === '/favorites' ? 'bold' : 'normal',
                    color: pathname === '/favorites' ? 'white' : '#b3b3b3'
                  }
                }}
              />
            </ListItemButton>
          </ListItem>
        </List>

        <Divider sx={{ backgroundColor: '#282828', mx: 2, my: 1 }} />

        {/* Lista de Playlists */}
        <List dense sx={{ px: 1 }}>
          {playlists.map((playlist, index) => (
            <ListItem key={index} disablePadding sx={{ display: 'block' }}>
              <ListItemButton
                sx={{
                  borderRadius: '4px',
                  px: 1,
                  mb: 0.5,
                  '&:hover': {
                    backgroundColor: '#282828'
                  }
                }}
              >
                <ListItemText 
                  primary={playlist} 
                  sx={{
                    '& .MuiListItemText-primary': {
                      fontSize: '0.8rem',
                      color: '#b3b3b3'
                    }
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

      {/* Logout Section */}
      <Box sx={{ p: 2, flex: 0 }}>
        <Divider sx={{ backgroundColor: '#404040', mb: 2 }} />
        <ListItem disablePadding sx={{ display: 'block' }}>
          <ListItemButton
            onClick={handleLogout}
            sx={{
              borderRadius: '4px',
              '&:hover': {
                backgroundColor: '#282828'
              }
            }}
          >
            <ListItemIcon sx={{ color: '#b3b3b3', minWidth: 40 }}>
              <LogoutIcon />
            </ListItemIcon>
            <ListItemText 
              primary="Cerrar Sesión" 
              sx={{
                '& .MuiListItemText-primary': {
                  fontSize: '0.9rem',
                  color: '#b3b3b3'
                }
              }}
            />
          </ListItemButton>
        </ListItem>
      </Box>
    </Drawer>
  );
}