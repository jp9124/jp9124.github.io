import { useEffect, useRef } from "react";

export function isWinterSeason(date = new Date()) {
  const month = date.getMonth();
  return month === 11 || month === 0 || month === 1;
}

function createFlake(width, height, randomY = true) {
  const depth = Math.random();
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -10 - Math.random() * 20,
    depth,
    radius: 1.1 + depth * 2.5,
    speedY: 18 + depth * 42,
    driftX: -4 + Math.random() * 14,
    swayAmp: 6 + depth * 18,
    swaySpeed: 0.45 + Math.random() * 0.95,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.3 + depth * 0.6,
  };
}

function getFlakeCount(width, height) {
  return Math.min(140, Math.max(45, Math.floor((width * height) / 14000)));
}

export default function Snowfall({ theme }) {
  const canvasRef = useRef(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reducedMotionQuery = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    );

    let width = window.innerWidth;
    let height = window.innerHeight;
    let flakes = [];
    let animationId = null;
    let lastTime = 0;
    let elapsed = 0;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = getFlakeCount(width, height);
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () =>
          createFlake(width, height, true),
        );
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) {
          flakes.push(createFlake(width, height, true));
        }
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    };

    const drawFrame = (timestamp) => {
      if (!lastTime) lastTime = timestamp;
      const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
      lastTime = timestamp;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      const isDark = themeRef.current === "dark";
      const breeze = Math.sin(elapsed * 0.25) * 10;

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];
        flake.y += flake.speedY * dt;
        const swayVelocity =
          Math.cos(elapsed * flake.swaySpeed + flake.phase) * flake.swayAmp;
        flake.x += (flake.driftX + breeze + swayVelocity) * dt;

        if (flake.y - flake.radius > height) {
          flakes[i] = createFlake(width, height, false);
          continue;
        }
        if (flake.x - flake.radius > width) {
          flake.x = -flake.radius;
        } else if (flake.x + flake.radius < 0) {
          flake.x = width + flake.radius;
        }

        if (isDark) {
          if (flake.depth > 0.55) {
            ctx.beginPath();
            ctx.arc(flake.x, flake.y, flake.radius * 2.1, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(180, 245, 200, ${flake.opacity * 0.16})`;
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(235, 248, 238, ${flake.opacity})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.radius + 0.9, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(82, 108, 96, ${flake.opacity * 0.34})`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, flake.opacity + 0.15)})`;
          ctx.fill();
        }
      }

      animationId = window.requestAnimationFrame(drawFrame);
    };

    const start = () => {
      if (animationId !== null || document.hidden || reducedMotionQuery?.matches) {
        return;
      }
      lastTime = 0;
      animationId = window.requestAnimationFrame(drawFrame);
    };

    const pause = () => {
      if (animationId !== null) {
        window.cancelAnimationFrame(animationId);
        animationId = null;
      }
    };

    const stop = () => {
      pause();
      ctx.clearRect(0, 0, width, height);
    };

    const handleMotionChange = (event) => {
      if (event.matches) {
        stop();
      } else {
        syncSize();
        start();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pause();
      } else {
        start();
      }
    };

    syncSize();
    start();

    window.addEventListener("resize", syncSize);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    reducedMotionQuery?.addEventListener?.("change", handleMotionChange);

    return () => {
      stop();
      window.removeEventListener("resize", syncSize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedMotionQuery?.removeEventListener?.("change", handleMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="snowfall-canvas" aria-hidden="true" />;
}
