import MainLayout from "../../../../layout/MainLayout";
import { Link } from "react-router-dom";
import styles from "../../Exercises.module.css";
import { useEffect, useState } from "react";
import axios from "axios";

function Exercises() {
  const [statuses, setStatuses] = useState({}); 

  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const response = await axios.get("http://localhost:5000/progress/all", {
          withCredentials: true,
        });
        const statusMap = response.data.reduce((acc, { activity_id, status }) => {
          acc[activity_id] = status;
          return acc;
        }, {});
        setStatuses(statusMap);
      } catch (error) {
        console.error("Błąd podczas pobierania statusów aktywności:", error);
      }
    };

    fetchStatuses();
  }, []);

  const getClassNameForStatus = (activityId) => {
    const status = statuses[activityId];
    if (status === "passed") return styles.passed;
    if (status === "closed") return styles.closed;
    return styles.open; 
  };

  return (
    <MainLayout>
    <h1 style={{ textAlign: "center" }}>Ćwiczenia - blok 1</h1>
    <h3 className={styles.backLink}>
        <Link to="/lessons_panel/panel1">Powrót do strony wyboru aktywności w bloku 1</Link>
      </h3>
      <div className={styles.gridContainer}>
        {[...Array(10)].map((_, index) => {
          const activityId = index + 3; 
          return (
            <div
              key={index}
              className={`${styles.gridItem} ${getClassNameForStatus(activityId)}`}
            >
              <Link to={`/lessons_panel/panel1/exercise_panel/ex${index + 1}`}>
                {index + 1}
              </Link>
            </div>
          );
        })}
      </div>
    </MainLayout>
  );
}

export default Exercises;
