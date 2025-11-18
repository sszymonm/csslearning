import { useEffect, useState } from "react";
import MainLayout from "../../../../layout/MainLayout";
import { Link } from "react-router-dom";
import styles from '../../Theory.module.css'; 
import axios from "axios";

function Theory() {
  const [statuses, setStatuses] = useState({}); 

  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const response = await axios.get("http://localhost:5000/progress/all", { withCredentials: true });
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
      <h1 style={{ textAlign: "center" }}>Lekcje teoretyczne - blok 1</h1>
      <h3 style={{ textAlign: "center"}}><Link style={{color:"lightblue"}} to="/lessons_panel/panel1">Powrót do strony wyboru aktywności w bloku 1</Link></h3>
      <br></br>
      <ul className={styles.theoryList}>
        <li>
          <Link 
            to="/lessons_panel/panel1/theory/Lesson1" 
            className={`${styles.theoryItem} ${getClassNameForStatus(1)}`}
          >
            Lekcja<br/>1
          </Link>
        </li>
        <li>
          <Link 
            to="/lessons_panel/panel1/theory/Lesson2" 
            className={`${styles.theoryItem} ${getClassNameForStatus(2)}`}
          >
            Lekcja<br/>2
          </Link>
        </li>
      </ul>
    </MainLayout>
  );
}

export default Theory;
