import MainLayout from "../../../../layout/MainLayout";
import { Link, useNavigate } from "react-router-dom";
import styles from "../../Exercises.module.css";
import { useEffect, useState } from "react";
import axios from "axios";

function Exercises2() {
  const [statuses, setStatuses] = useState({}); 
  const navigate = useNavigate();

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

        if (statusMap[14] !== "open" && statusMap[14] !== "passed") {
          navigate("/panel1/brak-zasobu");
        }
      } catch (error) {
        console.error("Błąd podczas pobierania statusów aktywności:", error);
        navigate("/panel1/brak-zasobu"); 
      }
    };

    fetchStatuses();
  }, [navigate]);

  const getClassNameForStatus = (activityId) => {
    const status = statuses[activityId];
    if (status === "passed") return styles.passed;
    if (status === "closed") return styles.closed;
    return styles.open; 
  };

  return (
    <MainLayout>
      <h1>Ćwiczenia - Blok 2</h1>
      <h3 className={styles.backLink}>
        <Link to="/lessons_panel/panel2">Powrót do strony wyboru aktywności w bloku 2</Link>
      </h3>
      <div className={styles.gridContainer}>
        {[...Array(10)].map((_, index) => {
          const activityId = index + 16; 
          return (
            <div
              key={index}
              className={`${styles.gridItem} ${getClassNameForStatus(activityId)}`}
            >
              <Link to={`/lessons_panel/panel2/exercise_panel/ex${index + 1}`}>
                {index + 1}
              </Link>
            </div>
          );
        })}
      </div>
    </MainLayout>
  );
}

export default Exercises2;
