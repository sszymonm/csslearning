import { useState, useEffect } from "react";
import axios from "axios";
import styles from "./UserPersistenceLeague.module.css";
import { leagueRequirements } from "../constraints/leagueRequirements";

function UserPersistenceLeague() {
  const [leagueInfo, setLeagueInfo] = useState(null);
  const [nextUpdateDate, setNextUpdateDate] = useState(null);
  const [currentWeekExercises, setCurrentWeekExercises] = useState(0);

  useEffect(() => {
    const fetchLeagueInfo = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/persistence-league", {
          withCredentials: true,
        });

        const data = response.data || {};
        if (!data.currentLeague) {
          data.currentLeague = "Brązowa";
          data.avgExercisesPerDay = 0;
        }
        setLeagueInfo(data);

        const today = new Date();
        const nextMonday = new Date(today);
        const day = today.getDay();
        const daysUntilNextMonday = (8 - day) % 7 || 7;
        nextMonday.setDate(today.getDate() + daysUntilNextMonday);
        nextMonday.setHours(0, 0, 0, 0); 

        setNextUpdateDate(nextMonday);
      } catch (error) {
        console.error("Błąd podczas pobierania danych ligi:", error);
      }
    };

    const fetchCurrentWeekExercises = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/current-week-exercises", {
          withCredentials: true,
        });
        console.log("dane: ", response.data.average)
        setCurrentWeekExercises(response.data.average || 0);
      } catch (error) {
        console.error("Błąd podczas pobierania danych o ćwiczeniach:", error);
      }
    };

    fetchLeagueInfo();
    fetchCurrentWeekExercises();
  }, []);

  if (!leagueInfo) return <p>Ładowanie danych ligi...</p>;

  const avgExercisesPerDay = parseFloat(leagueInfo.avgExercisesPerDay) || 0;

  const currentLeagueMinExercises = leagueRequirements[leagueInfo.currentLeague]?.min || 0;

  const currentLeagueColor = leagueRequirements[leagueInfo.currentLeague]?.color || "#ccc";

  return (
    <div className={styles.container}>
      <h3>Twoja liga:</h3>
      <div className={styles.hexagonContainer}>
        <div
          className={styles.hexagon}
          style={{ backgroundColor: currentLeagueColor }}
        >
          <span className={styles.hexagonText}>{leagueInfo.currentLeague}</span>
        </div>
      </div>
      <p>Wynik z zeszłego tygodnia liczby ćwiczeń dziennie: <strong>{avgExercisesPerDay.toFixed(2)}</strong></p>
      <p>Aktualna liczba wykonywanych ćwiczeń dziennie w bieżącym tygodniu: <strong>{currentWeekExercises}</strong></p>
      {leagueInfo.nextLeague && (
        <p>
          Do awansu do ligi {leagueInfo.nextLeague} musisz zwiększyć ilość wykonywanych dziennie ćwiczeń o{" "}
          <strong>{leagueInfo.exercisesNeeded}</strong> względem poprzedniego tygodnia.
        </p>
      )}
      <p>
        Aby pozostać w lidze <strong>{leagueInfo.currentLeague}</strong>, musisz wykonywać przynajmniej:{" "}
        <strong>{currentLeagueMinExercises}</strong> ćwiczeń dziennie.
      </p>
      {nextUpdateDate && (
        <p>
          Następna aktualizacja lig odbędzie się:{" "}
          <strong>{nextUpdateDate.toLocaleString("pl-PL", { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}</strong>
        </p>
      )}
    </div>
  );
}

export default UserPersistenceLeague;
