import { useEffect, useRef } from "react";
import styles from "./DiagramPostepow.module.css";

function DiagramPostepow({ userProgress, averageProgress }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;

    const barWidth = 40;
    const barSpacing = 50;
    const maxBarHeight = height * 0.7; 
    const categories = ["Podstawy stylowania", "Pozycjonowanie elementów", "Animacje, cienie"];

    ctx.clearRect(0, 0, width, height);

    userProgress.forEach((progress, index) => {
      const x = (index + 1) * barSpacing + index * barWidth;
      const userBarHeight = (progress / 13) * maxBarHeight; 
      const avgBarHeight = (averageProgress[index] / 13) * maxBarHeight; 

      ctx.fillStyle = "rgba(0, 128, 0, 0.6)";
      ctx.fillRect(x, height - userBarHeight, barWidth, userBarHeight);

      ctx.fillStyle = "rgba(0, 0, 255, 0.6)";
      ctx.fillRect(x + barWidth + 10, height - avgBarHeight, barWidth, avgBarHeight);

      ctx.font = "12px Arial";
      ctx.fillStyle = "black";
      ctx.textAlign = "center";
      ctx.fillText(categories[index], x + barWidth / 2, height - 5);
    });

    ctx.font = "14px Arial";
    ctx.fillStyle = "black";
    ctx.fillText("Twoje postępy", 10, 20);
    ctx.fillStyle = "green";
    ctx.fillRect(100, 10, 20, 20);

    ctx.fillStyle = "black";
    ctx.fillText("Średnia innych", 150, 20);
    ctx.fillStyle = "blue";
    ctx.fillRect(250, 10, 20, 20);
  }, [userProgress, averageProgress]);

  return (
    <div className={styles.diagramContainer}>
      <h3>Twój postęp</h3>
      <canvas
        ref={canvasRef}
        width={500}
        height={300}
        className={styles.canvas}
      ></canvas>
      <div className={styles.legend}>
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

export default DiagramPostepow;
