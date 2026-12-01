import { useEffect, useState } from 'react';
import { audioService } from '../services/audioService';
import type { PlayerState } from '../types/player';

export function usePlayer(): PlayerState {
  const [state, setState] = useState<PlayerState>(() => audioService.getState());

  useEffect(() => {
    return audioService.subscribe(setState);
  }, []);

  return state;
}
