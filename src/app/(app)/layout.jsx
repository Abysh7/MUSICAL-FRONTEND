'use client';
import { Box } from '@mui/material';
import Sidebar from '@/components/Sidebar';
import PlaybackBar from '@/components/PlaybackBar';

export default function AppLayout({ children }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Contenedor principal: Sidebar + Contenido */}
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Barra lateral */}
        <Sidebar />
        
        {/* Contenido de la página */}
        <Box component="main" sx={{ 
          flex: 1, 
          overflow: 'auto', 
          background: 'linear-gradient(135deg, #0F031A 0%, #1A092A 50%, #2A1A3A 100%)'
        }}>
          {children}
        </Box>
      </Box>
      
      {/* Barra de reproducción (abajo) */}
      <PlaybackBar />
    </Box>
  );
}