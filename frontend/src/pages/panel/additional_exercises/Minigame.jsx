import { useEffect, useState } from "react";
import axios from "axios";
import MainLayout from "../../../layout/MainLayout";
import styles from "./Minigame.module.css";
import { Link } from "react-router-dom";

function Minigame() {
  const [userExercises, setUserExercises] = useState([]);
  const [allPassed, setAllPassed] = useState(false);
  const [badgeAwarded, setBadgeAwarded] = useState(false); 

  const fetchMinigameData = async () => {
    try {
      const response = await axios.get("http://localhost:5000/minigame-exercises", {
        withCredentials: true,
      });
      setUserExercises(response.data);

      const allExercisesPassed = response.data.every((exercise) => exercise.status === "passed");
      setAllPassed(allExercisesPassed);

      if (allExercisesPassed) {
        await checkAndAwardBadge();
      }
    } catch (error) {
      console.error("Błąd podczas pobierania danych minigry:", error);
    }
  };

  const checkAndAwardBadge = async () => {
    try {
      const sessionResponse = await axios.get("http://localhost:5000/session-user", {
        withCredentials: true,
      });
  
      const user = sessionResponse.data.user;
      if (!user) {
        console.error("Nie zalogowano użytkownika.");
        return; 
      }
      const userId = user.id_user; 
      const badgeCheckResponse = await axios.get("http://localhost:5000/user-badges", {
        withCredentials: true,
      });
  
      const hasBadge = badgeCheckResponse.data.some((badge) => badge.id === 17 && badge.status);
  
      if (!hasBadge) {
        await axios.post(
          "http://localhost:5000/award-badge",
          { badgeId: 17, userId }, 
          { withCredentials: true }
        );
        setBadgeAwarded(true); 
      } else {
        setBadgeAwarded(true); 
      }
    } catch (error) {
      console.error("Błąd podczas sprawdzania/przyznawania odznaki:", error);
    }
  };
  

  useEffect(() => {
    fetchMinigameData();
  }, []);

  return (
    <MainLayout>
      <div className={styles.minigameContainer}>
        <Link to="/profile"> Powrót do profilu użytkownika </Link>
        <h1>Minigra: Budowa domku</h1>
        <p>
          Ukończ wszystkie 7 ćwiczeń, aby zbudować pełny domek! Fragmenty, które jeszcze nie zostały
          ukończone, są wyblakłe i mają czarne obramowanie.
        </p>

        <p>
          Za wykonanie zadania otrzymasz odznakę Budowniczy domku
        </p>

        <div className={styles.house}>
          <div className={styles.roofContainer}>
            <div
              className={`${styles.triangle} ${styles.left} ${
                userExercises[0]?.status === "passed" ? styles.passed : styles.notPassed
              }`}
              onClick={() =>
                userExercises[0]?.status === "notpassed" &&
                (window.location.href = "/profile/panel/Ex1")
              }
            ></div>
            <div
              className={`${styles.triangle} ${styles.right} ${
                userExercises[1]?.status === "passed" ? styles.passed : styles.notPassed
              }`}
              onClick={() =>
                userExercises[1]?.status === "notpassed" &&
                (window.location.href = "/profile/panel/Ex2")
              }
            ></div>
          </div>
          <div
            className={`${styles.window} ${
              userExercises[2]?.status === "passed" ? styles.passed : styles.notPassed
            }`}
            onClick={() =>
              userExercises[2]?.status === "notpassed" &&
              (window.location.href = "/profile/panel/Ex3")
            }
          ></div>
          <div className={styles.wallsContainer}>
            <div
              className={`${styles.wall} ${
                userExercises[3]?.status === "passed" ? styles.passed : styles.notPassed
              }`}
              onClick={() =>
                userExercises[3]?.status === "notpassed" &&
                (window.location.href = "/profile/panel/Ex4")
              }
            ></div>
            <div
              className={`${styles.wall} ${
                userExercises[4]?.status === "passed" ? styles.passed : styles.notPassed
              }`}
              onClick={() =>
                userExercises[4]?.status === "notpassed" &&
                (window.location.href = "/profile/panel/Ex5")
              }
            >
                        <div
                className={`${styles.door} ${
                  userExercises[6]?.status === "passed" ? styles.passed : styles.notPassed
                }`}
                onClick={(e) => {
                  e.stopPropagation(); 
                  if (userExercises[6]?.status === "notpassed") {
                    window.location.href = "/profile/panel/Ex7";
                  }
                }}
              ></div>

            </div>
            <div
              className={`${styles.wall} ${
                userExercises[5]?.status === "passed" ? styles.passed : styles.notPassed
              }`}
              onClick={() =>
                userExercises[5]?.status === "notpassed" &&
                (window.location.href = "/profile/panel/Ex6")
              }
            ></div>
          </div>
        </div>

        {allPassed && (
          <div className={styles.successMessage}>
            Gratulacje! Ukończyłeś minigrę i zbudowałeś pełny domek!
          </div>
        )}
        {badgeAwarded && (
          <div className={styles.successMessage}>
            Odznaka Budowniczy domku została przyznana!
          </div>
        )}
      </div>
    </MainLayout>
  );
}

export default Minigame;
