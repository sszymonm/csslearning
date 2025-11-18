import { useEffect, useState } from "react";
import MainLayout from "../../../../layout/MainLayout";
import { Link, useNavigate } from "react-router-dom";
import styles from '../../Theory.module.css';
import axios from "axios";

function Theory2() {
  const [statuses, setStatuses] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const response = await axios.get("http://localhost:5000/progress/all", { withCredentials: true });
        const statusMap = response.data.reduce((acc, { activity_id, status }) => {
          acc[activity_id] = status;
          return acc;
        }, {});
        setStatuses(statusMap);

        if (!["open", "passed"].includes(statusMap[14])) {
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
      <h1>Theory 2</h1>
      <h3><Link to="/lessons_panel/panel2">Widok panelu</Link></h3>
      <ul className={styles.theoryList}>
        <li>
          <Link 
            to="/lessons_panel/panel2/theory/Lesson3" 
            className={`${styles.theoryItem} ${getClassNameForStatus(14)}`} 
          >
            3
          </Link>
        </li>
        <li>
          <Link 
            to="/lessons_panel/panel2/theory/Lesson4" 
            className={`${styles.theoryItem} ${getClassNameForStatus(15)}`} 
          >
            4
          </Link>
        </li>
      </ul>
    </MainLayout>
  );
}

export default Theory2;
