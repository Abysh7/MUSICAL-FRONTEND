'use client';
import { Box, Typography, Slider, IconButton } from '@mui/material';
import {
  Shuffle as ShuffleIcon,
  SkipPrevious as SkipPreviousIcon,
  PlayCircleFilled as PlayIcon,
  PauseCircleFilled as PauseIcon,
  SkipNext as SkipNextIcon,
  Repeat as RepeatIcon,
  VolumeUp as VolumeIcon
} from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import { togglePlay } from '@/lib/slices/musicSlice';
import styled from 'styled-components';

// Styled Components
const PlayerContainer = styled(Box)`
  height: 90px;
  background-color: #0F031A;
  border-top: 1px solid #301934;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  color: white;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 1300;
`;

const SongInfoContainer = styled(Box)`
  display: flex;
  align-items: center;
  width: 30%;
`;

const AlbumArt = styled(Box)`
  min-width: 56px;
  height: 56px;
  background: linear-gradient(45deg, #F900FF 0%, #A400F9 100%);
  border-radius: 4px;
`;

const ControlsContainer = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 40%;
`;

const ControlButtons = styled(Box)`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const ProgressContainer = styled(Box)`
  display: flex;
  align-items: center;
  width: 100%;
  gap: 8px;
  margin-top: 8px;
`;

const VolumeContainer = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 30%;
  gap: 8px;
`;

const StyledIconButton = styled(IconButton)`
  color: #b3b3b3;
  transition: color 0.3s ease;

  &:hover {
    color: #F900FF;
  }
`;

const PlayPauseButton = styled(IconButton)`
  color: #F900FF;
  transition: all 0.3s ease;

  &:hover {
    color: #F900FF;
    transform: scale(1.1);
  }
`;

const StyledSlider = styled(Slider)`
  color: #b3b3b3;

  & .MuiSlider-thumb {
    background-color: #F900FF;
    transition: background-color 0.3s ease;

    &:hover {
      background-color: #FF00FF;
    }
  }

  &:hover .MuiSlider-track {
    background-color: #F900FF;
  }

  & .MuiSlider-track {
    background-color: #b3b3b3;
    transition: background-color 0.3s ease;
  }
`;

const VolumeSlider = styled(Slider)`
  width: 100px;
  color: #b3b3b3;

  & .MuiSlider-thumb {
    background-color: #F900FF;
    transition: background-color 0.3s ease;

    &:hover {
      background-color: #FF00FF;
    }
  }

  & .MuiSlider-rail {
    background-color: #535353;
  }

  &:hover .MuiSlider-track {
    background-color: #F900FF;
  }
`;

const TimeText = styled(Typography)`
  color: #b3b3b3;
  min-width: 40px;
`;

const SongTitle = styled(Typography)`
  font-weight: bold;
  color: white;
`;

const ArtistText = styled(Typography)`
  color: #b3b3b3;
`;

// Función auxiliar
function formatTime(seconds) {
  if (isNaN(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// Componente principal
export default function PlaybackBar() {
  const { isPlaying, currentSong } = useSelector(state => state.music);
  const dispatch = useDispatch();

  if (!currentSong) {
    return null;
  }

  return (
    <PlayerContainer>
      {/* Canción actual */}
      <SongInfoContainer>
        <AlbumArt />
        <Box sx={{ ml: 2 }}>
          <SongTitle variant="body2">
            {currentSong?.title || 'Canción Actual'}
          </SongTitle>
          <ArtistText variant="caption">
            {currentSong?.artist || 'Artista'}
          </ArtistText>
        </Box>
      </SongInfoContainer>

      {/* Controles de reproducción */}
      <ControlsContainer>
        <ControlButtons>
          <StyledIconButton>
            <ShuffleIcon fontSize="small" />
          </StyledIconButton>
          <StyledIconButton>
            <SkipPreviousIcon fontSize="small" />
          </StyledIconButton>
          
          <PlayPauseButton onClick={() => dispatch(togglePlay())}>
            {isPlaying ? <PauseIcon fontSize="large" /> : <PlayIcon fontSize="large" />}
          </PlayPauseButton>
          
          <StyledIconButton>
            <SkipNextIcon fontSize="small" />
          </StyledIconButton>
          <StyledIconButton>
            <RepeatIcon fontSize="small" />
          </StyledIconButton>
        </ControlButtons>

        {/* Barra de progreso */}
        <ProgressContainer>
          <TimeText variant="caption">0:00</TimeText>
          <StyledSlider size="small" defaultValue={0} />
          <TimeText variant="caption">
            {formatTime(currentSong?.duration)}
          </TimeText>
        </ProgressContainer>
      </ControlsContainer>

      {/* Control de volumen */}
      <VolumeContainer>
        <StyledIconButton>
          <VolumeIcon fontSize="small" />
        </StyledIconButton>
        <VolumeSlider size="small" defaultValue={70} />
      </VolumeContainer>
    </PlayerContainer>
  );
}