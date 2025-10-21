import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GamePhase = "ready" | "playing" | "ended";

interface GameState {
  phase: GamePhase;
  score: number;
  highScore: number;
  
  // Actions
  start: () => void;
  restart: () => void;
  end: () => void;
  addScore: (points: number) => void;
}

export const useGameStore = create<GameState>()(
  subscribeWithSelector((set, get) => ({
    phase: "ready",
    score: 0,
    highScore: parseInt(localStorage.getItem('lightcycle-highscore') || '0'),
    
    start: () => {
      console.log('Starting game...');
      set((state) => {
        if (state.phase === "ready") {
          return { phase: "playing", score: 0 };
        }
        return {};
      });
    },
    
    restart: () => {
      console.log('Restarting game...');
      set(() => ({ phase: "ready", score: 0 }));
    },
    
    end: () => {
      console.log('Ending game...');
      set((state) => {
        if (state.phase === "playing") {
          const newHighScore = Math.max(state.score, state.highScore);
          if (newHighScore > state.highScore) {
            localStorage.setItem('lightcycle-highscore', newHighScore.toString());
          }
          return { phase: "ended", highScore: newHighScore };
        }
        return {};
      });
    },
    
    addScore: (points) => {
      set((state) => ({
        score: state.score + points
      }));
    }
  }))
);
