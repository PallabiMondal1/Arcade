"use client";

import React, { useEffect, useRef, useState } from "react";
import { arcadeAudio } from "@/utils/sound";

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [muted, setMuted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const stateRef = useRef({
    snake: [
      { x: 9, y: 13 },
      { x: 8, y: 13 },
      { x: 7, y: 13 },
    ],
    dir: { x: 1, y: 0 },
    food: { x: 14, y: 15 },
    lastMoveTime: 0,
    currentScore: 0,
    isRunning: true,
    nextDir: { x: 1, y: 0 },
  });

  useEffect(() => {
    const saved = localStorage.getItem("snake_highscore");
    if (saved) setHighScore(Number(saved));
  }, []);

  const toggleMute = () => {
    arcadeAudio.muted = !muted;
    setMuted(!muted);
  };

  const resetGame = () => {
    arcadeAudio.playScore();
    stateRef.current = {
      snake: [
        { x: 9, y: 13 },
        { x: 8, y: 13 },
        { x: 7, y: 13 },
      ],
      dir: { x: 1, y: 0 },
      food: { x: 14, y: 15 },
      lastMoveTime: 0,
      currentScore: 0,
      isRunning: true,
      nextDir: { x: 1, y: 0 },
    };
    setScore(0);
    setGameOver(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = 360;
    const height = 540;
    let animationId: number;

    const handleKeyDown = (e: KeyboardEvent) => {
      const { dir } = stateRef.current;
      if ((e.key === "ArrowUp" || e.key === "w") && dir.y !== 1) {
        stateRef.current.nextDir = { x: 0, y: -1 };
      }
      if ((e.key === "ArrowDown" || e.key === "s") && dir.y !== -1) {
        stateRef.current.nextDir = { x: 0, y: 1 };
      }
      if ((e.key === "ArrowLeft" || e.key === "a") && dir.x !== 1) {
        stateRef.current.nextDir = { x: -1, y: 0 };
      }
      if ((e.key === "ArrowRight" || e.key === "d") && dir.x !== -1) {
        stateRef.current.nextDir = { x: 1, y: 0 };
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    const tile_size = 20;
    const cols = width / tile_size; //18
    const rows = height / tile_size; //27
    const move_interval = 120; //ms per step (lower to faster)

    const spawnFood = () => {
      let newfood = { x: 0, y: 0 };
      do {
        newfood = {
          x: Math.floor(Math.random() * cols),
          y: Math.floor(Math.random() * rows),
        };
      } while (
        stateRef.current.snake.some(
          (seg) => seg.x === newfood.x || seg.y === newfood.y,
        )
      );
      return newfood;
    };
    const draw = () => {
      const s = stateRef.current;
      // Clear background
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, width, height);

      // Draw food
      ctx.fillStyle = "#f43f5e";
      ctx.fillRect(
        s.food.x * tile_size + 2,
        s.food.y * tile_size + 2,
        tile_size - 4,
        tile_size - 4,
      );

      // Draw snake
      s.snake.forEach((seg, index) => {
        ctx.fillStyle = index === 0 ? "#34d399" : "#10b981"; // Brighter green head
        ctx.fillRect(
          seg.x * tile_size + 1,
          seg.y * tile_size + 1,
          tile_size - 2,
          tile_size - 2,
        );
      });
    };
    const update = (time: number) => {
      const s = stateRef.current;
      if (!s.isRunning) return;

      // Only move the snake when enough time has passed
      if (time - s.lastMoveTime >= move_interval) {
        s.lastMoveTime = time;
        s.dir = s.nextDir;

        // 1. Calculate new head
        const head = {
          x: s.snake[0].x + s.dir.x,
          y: s.snake[0].y + s.dir.y,
        };

        // 2. Check wall or self collision
        const hitWall =
          head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows;
        const hitSelf = s.snake.some(
          (seg) => seg.x === head.x && seg.y === head.y,
        );

        if (hitWall || hitSelf) {
          s.isRunning = false;
          arcadeAudio.playGameOver();
          setGameOver(true);
          setHighScore((prev) => {
            const best = Math.max(prev, s.currentScore);
            localStorage.setItem("snake_highscore", String(best));
            return best;
          });
          return;
        }

        // 3. Move snake forward
        s.snake.unshift(head);

        // 4. Check food collision
        if (head.x === s.food.x && head.y === s.food.y) {
          s.currentScore += 10;
          setScore(s.currentScore);
          arcadeAudio.playScore();
          s.food = spawnFood();
        } else {
          s.snake.pop(); // Remove tail only if no food was eaten
        }
      }

      draw();
      animationId = requestAnimationFrame(update);
    };

    animationId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [gameOver]);
  return (
    <div className="flex flex-col items-center justify-center select-none">
      {/* HUD */}
      <div className="flex justify-between items-center w-[360px] mb-2 text-sm font-mono text-slate-200 bg-slate-800 px-3 py-2 rounded-lg">
        <span>SCORE: {score}</span>
        <span>BEST: {highScore}</span>
        <button
          onClick={toggleMute}
          className="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 rounded text-xs"
        >
          {muted ? "🔇" : "🔊"}
        </button>
      </div>

      {/* Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={360}
          height={540}
          className="rounded-xl border-2 border-slate-700 shadow-lg touch-none"
        />

        {gameOver && (
          <div className="absolute inset-0 bg-slate-950/80 rounded-xl flex flex-col items-center justify-center text-white">
            <h2 className="text-3xl font-bold text-rose-500 mb-2">GAME OVER</h2>
            <p className="text-lg mb-6">Final Score: {score}</p>
            <button
              onClick={resetGame}
              className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg transition"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400 mt-3">
        Use <strong>Arrow Keys</strong> or <strong>WASD</strong> to steer
      </p>
    </div>
  );
}
