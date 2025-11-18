import { useEffect, useState } from "react";
import axios from "axios";
import MainLayout from "../layout/MainLayout";
import styles from "./Ranking.module.css";
import { Link } from "react-router-dom";

function Ranking() {
  const [rankingData, setRankingData] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const leagues = {
    0: { name: "Brak ligi", color: "lightblue", activities: 0 },
    1: { name: "Początkujący", color: "lightblue", activities: 26 },
    2: { name: "Średniozaawansowany", color: "lightgreen", activities: 65 },
    3: { name: "Mistrz", color: "orange", activities: 104 },
  };

  const persistenceLeagueColors = {
    Brązowa: "#8B4513",
    Żelazna: "#B0C4DE",
    Złota: "#FFD700",
    Diamentowa: "#00fff2",
    Szmaragdowa: "#50C878",
  };

  const romanize = (num) => {
    const romanMap = ["", "I", "II", "III"];
    return romanMap[num - 1] || "";
  };

  const determineLeague = (activityCount) => {
    let leagueIndex = 0;
    Object.keys(leagues).forEach((key) => {
      if (activityCount >= leagues[key].activities) {
        leagueIndex = parseInt(key);
      }
    });
    return { name: leagues[leagueIndex].name, roman: romanize(leagueIndex + 1) };
  };

  const fetchRanking = async () => {
    try {
      const [userResponse, rankingResponse, persistenceResponse] = await Promise.all([
        axios.get("http://localhost:5000/session-user", { withCredentials: true }),
        axios.get("http://localhost:5000/ranking"),
        axios.get("http://localhost:5000/api/persistence-league-ranking"),
      ]);

      const currentUser = userResponse.data.user;
      setCurrentUser(currentUser);

      const persistenceMap = {};
      persistenceResponse.data.forEach((entry) => {
        persistenceMap[entry.user_id] = entry.league || "Brązowa";
      });

      const updatedRankingData = rankingResponse.data.map((user) => ({
        ...user,
        progressLeague: determineLeague(user.passed_count || 0),
        activity_count: user.passed_count,
        persistenceLeague: persistenceMap[user.id_user] || "Brązowa",
      }));

      setRankingData(updatedRankingData);
    } catch (error) {
      console.error("Błąd podczas pobierania danych rankingu:", error);
    }
  };

  useEffect(() => {
    fetchRanking();
  }, []);

  return (
    <MainLayout>
      <div style={{ textAlign: "center", padding: "20px" }}>
        <h1>Ranking użytkowników</h1>
        <p>
          Nie wiesz co oznaczają poszczególne ligi? <br></br>
          <Link to="/leagues"> Kliknij aby dowiedzieć się więcej informacji o ligach </Link>
        </p>
        <table className={styles.rankingTable}>
          <thead>
            <tr>
              <th>#</th>
              <th>Użytkownik</th>
              <th>Liga Wiedzy</th>
              <th>Liga Wytrwałości</th>
              <th>Aktywności</th>
            </tr>
          </thead>
          <tbody>
            {rankingData.map((user, index) => (
              <tr
                key={user.id_user}
                className={
                  currentUser && user.id_user === currentUser.id_user
                    ? styles.highlightRow
                    : ""
                }
              >
                <td>{index + 1}</td>
                <td>{user.nazwa}</td>
                <td>
                  <div className={styles.progressCircle}>
                    <div className={styles.circle} title={user.progressLeague.name}>
                      {user.progressLeague.roman}
                    </div>
                  </div>
                </td>
                <td>
                  <div
                    className={styles.hexagon}
                    style={{ backgroundColor: persistenceLeagueColors[user.persistenceLeague] }}
                    title={user.persistenceLeague}
                  ></div>
                </td>
                <td>{user.activity_count || "Brak danych"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </MainLayout>
  );
}

export default Ranking;
