import { useEffect, useRef, useState, useImperativeHandle, forwardRef } from "react";
import { Lot } from "@tapx/shared";
import { assignLotColors } from "../store/wheel";

export interface WheelCanvasHandle {
  /** Lance l'animation et retourne l'index du lot gagnant */
  spin: (winnerIndex: number) => void;
}

interface Props {
  lots: Lot[];
  primaryColor: string;
  bgColor: string;
  /** Appelé à la fin de l'animation */
  onSpinEnd?: () => void;
}

const RADIUS = 160;
const CENTER = 180;
const CANVAS_SIZE = 360;

/** Roue de la fortune dessinée sur un <canvas> avec animation CSS */
const WheelCanvas = forwardRef<WheelCanvasHandle, Props>(function WheelCanvas(
  { lots, primaryColor, bgColor, onSpinEnd },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const coloredLots = assignLotColors(lots);

  // Dessin initial et à chaque changement de lots
  useEffect(() => {
    drawWheel(rotation);
  }, [lots, primaryColor, bgColor]);

  function drawWheel(currentRotation: number) {
    const canvas = canvasRef.current;
    if (!canvas || !lots.length) return;
    const ctx = canvas.getContext("2d")!;
    const total = lots.reduce((s, l) => s + l.chance, 0) || 100;

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    let startAngle = (currentRotation * Math.PI) / 180;

    coloredLots.forEach((lot) => {
      const slice = (lot.chance / total) * 2 * Math.PI;
      const endAngle = startAngle + slice;

      // Secteur
      ctx.beginPath();
      ctx.moveTo(CENTER, CENTER);
      ctx.arc(CENTER, CENTER, RADIUS, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = lot.color || primaryColor;
      ctx.fill();
      ctx.strokeStyle = bgColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Texte du lot
      ctx.save();
      ctx.translate(CENTER, CENTER);
      ctx.rotate(startAngle + slice / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12px Inter, sans-serif";
      ctx.shadowColor = "rgba(0,0,0,0.3)";
      ctx.shadowBlur = 3;
      const maxLen = 18;
      const label = lot.name.length > maxLen ? lot.name.slice(0, maxLen) + "…" : lot.name;
      ctx.fillText(label, RADIUS - 12, 4);
      ctx.restore();

      startAngle = endAngle;
    });

    // Centre
    ctx.beginPath();
    ctx.arc(CENTER, CENTER, 16, 0, 2 * Math.PI);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  useImperativeHandle(ref, () => ({
    spin: (winnerIndex: number) => {
      if (spinning) return;
      setSpinning(true);

      const total = lots.reduce((s, l) => s + l.chance, 0) || 100;
      // Calculer l'angle du milieu du lot gagnant
      let cumAngle = 0;
      for (let i = 0; i < winnerIndex; i++) {
        cumAngle += (coloredLots[i].chance / total) * 360;
      }
      const midAngle = cumAngle + (coloredLots[winnerIndex].chance / total) * 360 / 2;

      // La flèche est en haut (270°). On veut que midAngle pointe vers le haut.
      const targetAngle = 270 - midAngle;
      // Ajouter des tours complets pour l'animation
      const fullSpins = 5 * 360;
      const finalRotation = fullSpins + targetAngle;

      // Animation frame par frame
      const duration = 4000;
      const start = performance.now();
      const startRot = 0;

      function easeOut(t: number) {
        return 1 - Math.pow(1 - t, 4);
      }

      function frame(now: number) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const current = startRot + easeOut(progress) * finalRotation;
        drawWheel(current);
        if (progress < 1) {
          requestAnimationFrame(frame);
        } else {
          setSpinning(false);
          setRotation(current % 360);
          onSpinEnd?.();
        }
      }

      requestAnimationFrame(frame);
    },
  }));

  if (!lots.length) {
    return (
      <div
        className="flex items-center justify-center rounded-full bg-gray-100 border-4 border-dashed border-gray-300"
        style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}
      >
        <p className="text-gray-400 text-center px-8 text-sm">
          Ajoutez des lots pour voir la roue
        </p>
      </div>
    );
  }

  return (
    <div className="relative inline-block">
      {/* Flèche indicatrice en haut */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10">
        <div
          className="w-0 h-0"
          style={{
            borderLeft: "12px solid transparent",
            borderRight: "12px solid transparent",
            borderTop: `24px solid ${primaryColor}`,
          }}
        />
      </div>
      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        className="rounded-full shadow-2xl"
        style={{ background: bgColor }}
      />
    </div>
  );
});

export default WheelCanvas;
