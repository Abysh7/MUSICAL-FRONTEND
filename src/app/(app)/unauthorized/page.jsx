'use client';

import { Box, Typography, Button } from '@mui/material';
import { useRouter } from 'next/navigation';

export default function UnauthorizedPage() {
  const router = useRouter();

  return (
    <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="100vh">
      <Typography variant="h4" gutterBottom>
        ⚠️ Acceso No Autorizado
      </Typography>
      <Typography variant="body1" gutterBottom>
        No tienes permisos para acceder a esta página.
      </Typography>
      <Button 
        variant="contained" 
        onClick={() => router.push('/')}
        sx={{ mt: 2 }}
      >
        Volver al Inicio
      </Button>
    </Box>
  );
}