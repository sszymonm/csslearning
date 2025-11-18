import { useEffect, useRef } from "react";
import styles from "./DiagramAktywnosci.module.css";

function DiagramAktywnosci({ userProgress = [0, 0, 0], averageProgress = [0, 0, 0] }) {
  const canvasRef = useRef(null);

  console.log("Rysowanie trójkąta z wartościami:");
console.log("userProgress:", userProgress);
console.log("averageProgress:", averageProgress);


  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const width = canvas.width;
    const height = canvas.height;

    const centerX = width / 2;
    const centerY = height / 2;
    const triangleRadius = Math.min(width, height) * 0.45;

    const points = [
      { x: centerX, y: centerY - triangleRadius, label: "1" }, // Góra
      {
        x: centerX - triangleRadius * Math.cos(Math.PI / 6),
        y: centerY + triangleRadius * Math.sin(Math.PI / 6),
        label: "2", 
      },
      {
        x: centerX + triangleRadius * Math.cos(Math.PI / 6),
        y: centerY + triangleRadius * Math.sin(Math.PI / 6),
        label: "3", 
      },
    ];

    ctx.clearRect(0, 0, width, height);

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.closePath();
    ctx.strokeStyle = "black";
    ctx.lineWidth = 3; 
    ctx.stroke();

    const drawProgress = (progress, color, opacity) => {
      const scaledProgress = progress.map((value) =>
        Math.max(0.05, Math.min(value / 13, 1))
      );

      ctx.beginPath();
      ctx.moveTo(
        points[0].x,
        points[0].y + triangleRadius * (1 - scaledProgress[0])
      );
      ctx.lineTo(
        points[1].x +
          triangleRadius * Math.cos(Math.PI / 6) * (1 - scaledProgress[1]),
        points[1].y -
          triangleRadius * Math.sin(Math.PI / 6) * (1 - scaledProgress[1])
      );
      ctx.lineTo(
        points[2].x -
          triangleRadius * Math.cos(Math.PI / 6) * (1 - scaledProgress[2]),
        points[2].y -
          triangleRadius * Math.sin(Math.PI / 6) * (1 - scaledProgress[2])
      );
      ctx.closePath();
      ctx.fillStyle = `rgba(${color}, ${opacity})`;
      ctx.fill();
    };

    if (userProgress.some((val) => val > 0)) {
      drawProgress(userProgress, "0, 128, 0", 0.5);
    }

    if (averageProgress.some((val) => val > 0)) {
      drawProgress(averageProgress, "0, 0, 255", 0.5); 
    }

    points.forEach((point) => {
      ctx.font = "bold 14px Arial";
      ctx.fillStyle = "black";
      ctx.textAlign = "center";
      ctx.fillText(point.label, point.x, point.y - 10);
    });
  }, [userProgress, averageProgress]);

  return (
    <div className={styles.diagramContainer}>
      <h3>Twój postęp</h3>
      <canvas
        ref={canvasRef}
        width={300}
        height={300}
        className={styles.canvas}
      ></canvas>
      <div className={styles.legend}>
        <div>
          <span style={{ color: "green" }}>Twoje postępy</span> |{" "}
          <span style={{ color: "blue" }}>Średnia innych</span>
        </div>
        <ul>
          <li>
            <strong>1:</strong> Podstawy stylowania
          </li>
          <li>
            <strong>2:</strong> Pozycjonowanie elementów
          </li>
          <li>
            <strong>3:</strong> Animacje, cienie
          </li>
        </ul>
      </div>
    </div>
  );
}

export default DiagramAktywnosci;
