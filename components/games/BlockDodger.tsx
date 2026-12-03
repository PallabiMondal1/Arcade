"use client";

import React, { useEffect, useRef, useState } from "react";
import { arcadeAudio } from "@/utils/sound";

const LEVEL_COLORS = [
  "#f43f5e", // Level 1: Rose
  "#f97316", // Level 2: Orange
  "#eab308", // Level 3: Yellow
  "#a855f7", // Level 4: Purple
  "#ec4899", // Level 5+: Hot Pink
];

export default function BlockDodger() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [muted, setMuted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const stateRef = useRef({
    playerX: 160,
    playerWidth: 40,
    playerHeight: 40,
    obstacles: [] as { x: number; y: number; size: number; speed: number }[],
    frameCount: 0,
    currentScore: 0,
    currentLevel: 1,
    isRunning: true,
    keys: { left: false, right: false },
  });

  useEffect(() => {
    const saved = localStorage.getItem("dodger_highscore");
    if (saved) setHighScore(Number(saved));
  }, []);

  const toggleMute = () => {
    arcadeAudio.muted = !muted;
    setMuted(!muted);
  };

  const resetGame = () => {
    arcadeAudio.playScore();
    stateRef.current = {
      playerX: 160,
      playerWidth: 40,
      playerHeight: 40,
      obstacles: [],
      frameCount: 0,
      currentScore: 0,
      currentLevel: 1,
      isRunning: true,
      keys: { left: false, right: false },
    };
    setScore(0);
    setLevel(1);
    setGameOver(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const WIDTH = 360;
    const HEIGHT = 540;
    let animationId: number;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") stateRef.current.keys.left = true;
      if (e.key === "ArrowRight" || e.key === "d") stateRef.current.keys.right = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") stateRef.current.keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d") stateRef.current.keys.right = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    const update = () => {
      const s = stateRef.current;
      if (!s.isRunning) return;

      s.frameCount++;

      // Player speed scales slightly with level so higher levels stay fair
      const moveSpeed = 6 + (s.currentLevel - 1) * 0.4;
      if (s.keys.left && s.playerX > 0) s.playerX -= moveSpeed;
      if (s.keys.right && s.playerX < WIDTH - s.playerWidth) s.playerX += moveSpeed;

      // Spawn rate tightens per level (minimum 14 frames between spawns)
      const spawnRate = Math.max(14, 42 - s.currentLevel * 4);
      if (s.frameCount % spawnRate === 0) {
        const size = 28 + Math.random() * 22;
        const baseSpeed = 3.5 + (s.currentLevel - 1) * 0.9;
        s.obstacles.push({
          x: Math.random() * (WIDTH - size),
          y: -size,
          size,
          speed: baseSpeed + Math.random() * 1.2,
        });
      }

      // Draw Background
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Draw Player
      const playerY = HEIGHT - s.playerHeight - 20;
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(s.playerX, playerY, s.playerWidth, s.playerHeight);

      // Draw Obstacles (color matches current level)
      const colorIndex = Math.min(s.currentLevel - 1, LEVEL_COLORS.length - 1);
      ctx.fillStyle = LEVEL_COLORS[colorIndex];

      for (let i = s.obstacles.length - 1; i >= 0; i--) {
        const obs = s.obstacles[i];
        obs.y += obs.speed;
        ctx.fillRect(obs.x, obs.y, obs.size, obs.size);

        // Collision Check
        if (
          s.playerX < obs.x + obs.size &&
          s.playerX + s.playerWidth > obs.x &&
          playerY < obs.y + obs.size &&
          playerY + s.playerHeight > obs.y
        ) {
          s.isRunning = false;
          arcadeAudio.playGameOver();
          setGameOver(true);
          setHighScore((prev) => {
            const best = Math.max(prev, s.currentScore);
            localStorage.setItem("dodger_highscore", String(best));
            return best;
          });
          return;
        }

        // Dodged block -> Score & Level Check
        if (obs.y > HEIGHT) {
          s.obstacles.splice(i, 1);
          s.currentScore += 1;
          setScore(s.currentScore);

          const newLevel = Math.floor(s.currentScore / 15) + 1;
          if (newLevel > s.currentLevel) {
            s.currentLevel = newLevel;
            setLevel(newLevel);
            arcadeAudio.playLevelUp();
          } else {
            arcadeAudio.playScore();
          }
        }
      }

      animationId = requestAnimationFrame(update);
    };

    animationId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [gameOver]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    if (clickX < rect.width / 2) {
      stateRef.current.keys.left = true;
    } else {
      stateRef.current.keys.right = true;
    }
  };

  const handlePointerUp = () => {
    stateRef.current.keys.left = false;
    stateRef.current.keys.right = false;
  };

  return (
    <div className="flex flex-col items-center justify-center select-none">
      {/* HUD with Level & Mute Toggle */}
      <div className="flex justify-between items-center w-[360px] mb-2 text-xs sm:text-sm font-mono text-slate-200 bg-slate-800 px-3 py-2 rounded-lg">
        <span>LVL: {level}</span>
        <span>SCORE: {score}</span>
        <span>BEST: {highScore}</span>
        <button
          onClick={toggleMute}
          className="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 rounded text-xs"
          aria-label="Toggle Sound"
        >
          {muted ? "🔇" : "🔊"}
        </button>
      </div>

      {/* Game Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={360}
          height={540}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="rounded-xl border-2 border-slate-700 shadow-lg touch-none cursor-pointer"
        />

        {gameOver && (
          <div className="absolute inset-0 bg-slate-950/80 rounded-xl flex flex-col items-center justify-center text-white">
            <h2 className="text-3xl font-bold text-rose-500 mb-1">GAME OVER</h2>
            <p className="text-sm text-slate-300 mb-1">Reached Level {level}</p>
            <p className="text-lg mb-6">Final Score: {score}</p>
            <button
              onClick={resetGame}
              className="px-6 py-3 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-lg transition"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400 mt-3">
        Use <strong>Left / Right Arrow keys</strong> or <strong>Tap & Hold left/right</strong> of the screen
      </p>
    </div>
  );
}
