import { useEffect, useRef } from "react";

interface PixelCanvasProps {
  className?: string;
}

export function PixelCanvas({ className = "" }: PixelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const pixels: { x: number; y: number; size: number; opacity: number; speed: number }[] = [];
    const pixelCount = 50;

    for (let i = 0; i < pixelCount; i++) {
      pixels.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 4 + 2,
        opacity: Math.random() * 0.5 + 0.1,
        speed: Math.random() * 0.5 + 0.2,
      });
    }

    let animationId: number;
    const animate = () => {
      ctx.fillStyle = "rgba(10, 10, 10, 0.1)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      pixels.forEach((pixel) => {
        const gradient = ctx.createRadialGradient(
          pixel.x,
          pixel.y,
          0,
          pixel.x,
          pixel.y,
          pixel.size * 2
        );
        gradient.addColorStop(0, `rgba(139, 92, 246, ${pixel.opacity})`);
        gradient.addColorStop(0.5, `rgba(68, 97, 242, ${pixel.opacity * 0.5})`);
        gradient.addColorStop(1, "rgba(139, 92, 246, 0)");

        ctx.fillStyle = gradient;
        ctx.fillRect(
          pixel.x - pixel.size,
          pixel.y - pixel.size,
          pixel.size * 2,
          pixel.size * 2
        );

        pixel.y -= pixel.speed;
        pixel.opacity = Math.sin(Date.now() * 0.001 + pixel.x) * 0.3 + 0.3;

        if (pixel.y < -pixel.size) {
          pixel.y = canvas.height + pixel.size;
          pixel.x = Math.random() * canvas.width;
        }
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 ${className}`}
      style={{ imageRendering: "pixelated" }}
      data-testid="canvas-pixel-background"
    />
  );
}
