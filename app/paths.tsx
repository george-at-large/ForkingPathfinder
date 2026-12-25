"use client";
import { useRef, useEffect } from "react";

// A fixed seed keeps each path stable across renders and display densities.
export function Paths() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!;
    canvas.width = 1440;
    canvas.height = 960;
    ctx.scale(2, 2);
    let seed = 547;
    function noise() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296 - 0.5;
    }
    const main = [
      [244, 240, 214, 220, 181, 146, 153, 129, 94, 105, 73, 71, 41],
      [244, 240, 214, 220, 181, 186, 202, 199, 168, 173, 146, 172, 140],
      [244, 240, 250, 242, 262, 234, 242, 253, 228, 250, 258, 228, 232],
      [244, 240, 250, 242, 262, 283, 310, 318, 315, 345, 322, 350, 330],
      [244, 240, 250, 242, 262, 283, 310, 345, 338, 376, 392, 381, 420],
    ];
    const colors = ["#65ffcb", "#36eabc", "#3cdfe9", "#419aff", "#5976ff"];
    const start = 42,
      dx = 52;
    for (let i = 0; i < 5; i++) {
      const x = start + i * dx * 3;
      ctx.strokeStyle = "#c6f3ff22";
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(x, 18);
      ctx.lineTo(x, 438);
      ctx.stroke();
      ctx.fillStyle = "#a1b6c1";
      ctx.font = "15px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(["NOW", "Q1", "Q2", "Q3", "Q4"][i], x, 468);
    }
    ctx.setLineDash([]);
    for (let j = 0; j < 20; j++)
      for (let k = 0; k < 31; k++) {
        ctx.fillStyle = "#a9c7d52e";
        ctx.fillRect(42 + 20.8 * k, 36 + j * 20.8, 1.4, 1.4);
      }
    for (let line = 0; line < 185; line++) {
      const m = line % 5,
        focus = line >= 180,
        ys = main[m],
        col = colors[m];
      ctx.globalAlpha = focus ? 0.95 : 0.075 + (noise() + 0.5) * 0.24;
      ctx.strokeStyle = col;
      ctx.lineWidth = focus ? 2.2 : 0.88;
      ctx.shadowColor = col;
      ctx.shadowBlur = focus ? 12 : 0;
      const delta = noise() * 110;
      let fuzz = 0;
      ctx.beginPath();
      ctx.moveTo(start, 244);
      for (let j = 1; j <= 192; j++) {
        const a = j / 16,
          t = a % 1,
          k = Math.floor(a);
        const mid = ys[k] * (1 - t) + (ys[k + 1] ?? ys[k]) * t;
        fuzz = fuzz * 0.91 + noise() * 11;
        const y =
          mid +
          (focus
            ? Math.sin(a * Math.PI) * fuzz * 0.48
            : fuzz * Math.min(2, a * 0.8) + delta * (a / 12) ** 0.65);
        ctx.lineTo(start + a * dx, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    function dot(x: number, y: number, c: string, r: number) {
      ctx.shadowColor = c;
      ctx.shadowBlur = 21;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = c + "75";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, r + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    main.forEach((ys, i) => dot(start + 12 * dx, ys[12], colors[i], 4.7));
    dot(start, 244, "#aeffdf", 6);
  }, []);
  return <canvas aria-hidden ref={ref} width="720" height="480" />;
}
