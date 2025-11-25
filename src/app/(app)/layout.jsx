'use client';
import { Box } from '@mui/material';
import Sidebar from '@/components/Sidebar';
import PlaybackBar from '@/components/PlaybackBar';
import { useEffect, useState } from 'react'; // ← Import agregado

export default function AppLayout({ children }) {
  const [mounted, setMounted] = useState(false); // ← Estado agregado

  useEffect(() => {
    setMounted(true); // ← Efecto agregado
  }, []);

  // ← Esto es crucial para evitar el error de hidratación
  if (!mounted) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          background: 'linear-gradient(135deg, #0F031A 0%, #1A092A 50%, #2A1A3A 100%)',
          color: 'white'
        }}
      >
        Cargando aplicación musical...
      </Box>
    );
  }

  // Tu layout original aquí debajo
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