import { useEffect, useState } from "react";
import styles from "./UserProgressChart.module.css";
import axios from "axios";

// eslint-disable-next-line react/prop-types
function UserProgressChart({ userId }) {
  const [progressData, setProgressData] = useState([0, 0, 0, 0, 0, 0, 0, 0]); // Dane dla wykresu
  const [achievementPercentage, setAchievementPercentage] = useState(0); // Procent użytkowników, którzy osiągnęli ten etap

  useEffect(() => {
    const fetchProgressData = async () => {
      try {
        // Pobierz dane postępu użytkownika
        const response = await axios.get("http://localhost:5000/api/user-progress", {
          params: { userId },
        });
        setProgressData(response.data.progress);

        // Pobierz procent użytkowników
        const achievementResponse = await axios.get(
          "http://localhost:5000/api/progress-percentage",
          { params: { userId } }
        );
        setAchievementPercentage(achievementResponse.data.percentage);
      } catch (error) {
        console.error("Błąd podczas pobierania danych postępu:", error);
      }
    };

    fetchProgressData();
  }, [userId]);

  const formatPercentage = (value) => {
    const numericValue = Number(value);
    if (isNaN(numericValue)) {
      return "0.00";
    }
    return numericValue.toFixed(2);
  };

  const sections = [
    "Fundamenty stylowania",
    "Pozycjonowanie elementów",
    "Animacje i cieniowanie",
    "Zaawansowany layout",
    "Responsywność i media queries",
    "Zaawansowana typografia i efekty",
    "Preprocesory i metodologia",
    "Optymalizacja i dobre praktyki",
  ];

  return (
    <div className={styles.chartContainer}>
      <h3>Twój postęp w zagadnieniach</h3>
      <div className={styles.chart}>
        {sections.map((section, index) => (
          <div key={section}>
            <span className={styles.label}>{section}</span>
            <div className={styles.bar}>
              <div
                className={styles.progress}
                style={{ width: `${progressData[index]}%` }}
              ></div>
              <span className={styles.percentage}>
                {formatPercentage(progressData[index])}%
              </span>
            </div>
          </div>
        ))}
      </div>
      <p className={styles.achievement}>
        Twój etap został osiągnięty przez {formatPercentage(achievementPercentage)}% użytkowników.
      </p>
    </div>
  );
}

export default UserProgressChart;
