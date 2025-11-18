import { useEffect, useState } from "react";
import MainLayout from "../../../../layout/MainLayout";
import { Link, useNavigate } from "react-router-dom";
import styles from '../../Theory.module.css'; // Załadowanie modułu CSS
import axios from "axios";

function Theory3() {
  const [statuses, setStatuses] = useState({}); // Przechowywanie statusów aktywności
  const navigate = useNavigate();

  useEffect(() => {
    // Pobierz statusy aktywności z API
    const fetchStatuses = async () => {
      try {
        const response = await axios.get("http://localhost:5000/progress/all", { withCredentials: true });
        const statusMap = response.data.reduce((acc, { activity_id, status }) => {
          acc[activity_id] = status;
          return acc;
        }, {});
        setStatuses(statusMap);

        // Sprawdź dostęp na podstawie activity_id = 26
        if (statusMap[26] !== "passed") {
          navigate("/panel2/brak-zasobu"); // Przekierowanie, jeśli brak dostępu
        }
      } catch (error) {
        console.error("Błąd podczas pobierania statusów aktywności:", error);
        navigate("/panel2/brak-zasobu"); // Przekierowanie w razie błędu
      }
    };

    fetchStatuses();
  }, [navigate]);

  // Funkcja do ustawiania klasy na podstawie statusu
  const getClassNameForStatus = (activityId) => {
    const status = statuses[activityId];
    if (status === "passed") return styles.passed;
    if (status === "closed") return styles.closed;
    return styles.open; // Domyślny styl to `open`
  };

  return (
    <MainLayout>
      <h1>Theory 3</h1>
      <h3><Link to="/lessons_panel/panel3">Widok panelu</Link></h3>
      <ul className={styles.theoryList}>
        <li>
          <Link 
            to="/lessons_panel/panel3/theory/Lesson5" 
            className={`${styles.theoryItem} ${getClassNameForStatus(27)}`} // activity_id = 27
          >
            5
          </Link>
        </li>
        <li>
          <Link 
            to="/lessons_panel/panel3/theory/Lesson6" 
            className={`${styles.theoryItem} ${getClassNameForStatus(28)}`} // activity_id = 28
          >
            6
          </Link>
        </li>
      </ul>
    </MainLayout>
  );
}

export default Theory3;
