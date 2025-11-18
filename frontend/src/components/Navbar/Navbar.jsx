import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import styles from "./Navbar.module.css";

function Navbar() {
  const [user, setUser] = useState(null);
  const [progressLeague, setProgressLeague] = useState({ name: "0", color: "#ccc" });
  const [persistenceLeague, setPersistenceLeague] = useState({ name: "Brązowa", color: "#8B4513" });
  const navigate = useNavigate();

  const progressLeagueColors = {
    0: { name: "0", color: "lightblue", activities: 0 },
    1: { name: "I", color: "lightblue", activities: 26 },
    2: { name: "II", color: "green", activities: 65 },
    3: { name: "III", color: "orange", activities: 104 },
  };

  const persistenceLeagueColors = {
    Brązowa: "#8B4513",
    Żelazna: "#B0C4DE",
    Złota: "#FFD700",
    Diamentowa: "#00fff2",
    Szmaragdowa: "#50C878",
  };





  useEffect(() => {
    const fetchUserFromSession = async () => {
      try {
        const response = await axios.get("http://localhost:5000/session-user", {
          withCredentials: true,
        });

        if (response.data.user) {
          setUser(response.data.user);
        }
      } catch (error) {
        console.error("Nie udało się pobrać użytkownika z sesji:", error);
      }
    };

    const fetchLeagueData = async () => {
      try {
        const exercisesResponse = await axios.get(
          "http://localhost:5000/api/exercises-completed",
          {
            withCredentials: true,
          }
        );

        const completedActivities = exercisesResponse.data.completed || [];
        console.log("completed:", completedActivities)
        const totalActivities = completedActivities.length;
        console.log("total:", totalActivities)

        let currentLeagueKey = 0;

        if (totalActivities === 0) {
          setProgressLeague({ name: "0", color: "#ccc" });
        } else {
          Object.keys(progressLeagueColors).forEach((key) => {
            const keyInt = parseInt(key, 10); 
            if (totalActivities >= (progressLeagueColors[keyInt]?.activities || 0)) {
              currentLeagueKey = keyInt; 
            }
          });

          const league = progressLeagueColors[currentLeagueKey];
          setProgressLeague({
            name: league?.name || "Brak ligi",
            color: league?.color || "#ccc",
          });
        }

        const persistenceResponse = await axios.get(
          "http://localhost:5000/api/persistence-league",
          {
            withCredentials: true,
          }
        );

        setPersistenceLeague({
          name: persistenceResponse.data.currentLeague || "Brązowa",
          color:
            persistenceLeagueColors[persistenceResponse.data.currentLeague] ||
            "#8B4513",
        });
      } catch (error) {
        console.error("Nie udało się pobrać danych lig:", error);
      }
    };

    const applySavedColors = () => {
      const savedNavbarColor = localStorage.getItem("navbarColor");
      const savedTextColor = localStorage.getItem("textColor");

      if (savedNavbarColor) {
        document.documentElement.style.setProperty(
          "--navbar-color",
          savedNavbarColor
        );
      }
      if (savedTextColor) {
        document.documentElement.style.setProperty(
          "--navbar-text-color",
          savedTextColor
        );
      }
    };

    fetchUserFromSession();
    fetchLeagueData();
    applySavedColors();
  }, []);

  
  

  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:5000/logout", {}, { withCredentials: true });
      setUser(null);
      navigate("/logout-success");
    } catch (error) {
      console.error("Błąd podczas wylogowania:", error);
    }
  };

  return (
    <>
      <nav
        className={styles.mainNavbar}
        style={{
          backgroundColor: `var(--navbar-color, salmon)`,
          color: `var(--navbar-text-color, #ffffff)`,
        }}
      >
        <div className={styles.firstNav}>
          <div className={styles.navbarLogo}>
            <Link style={{ color: "var(--navbar-text-color, #ffffff)" }} to="/">
              Nauka CSS
            </Link>
          </div>
          {user && (
            <Link to="/profile">
              <div className={styles.userInfo}>
                <img
                  src={user.avatar ? `http://localhost:5000/${user.avatar}` : "/profile.jpg"}
                  alt="Avatar"
                  className={styles.userAvatar}
                />
                <span className={styles.userName} style={{ color: "var(--navbar-text-color, #ffffff)" }}>
                  {user.nazwa}
                </span>
              </div>
            </Link>
          )}
        </div>

        <ul>
          <li>
            <Link style={{ color: "var(--navbar-text-color, #ffffff)" }} to="/">
              strona główna
            </Link>
          </li>
          {!user ? (
            <>
              <li>
                <Link style={{ color: "var(--navbar-text-color, #ffffff)" }} to="/register">
                  zarejestruj
                </Link>
              </li>
              <li>
                <Link style={{ color: "var(--navbar-text-color, #ffffff)" }} to="/login">
                  zaloguj
                </Link>
              </li>
            </>
          ) : (
            <>
              <li onClick={handleLogout}>
                <Link style={{ color: "var(--navbar-text-color, #ffffff)" }} to="#">
                  wyloguj
                </Link>
              </li>
              <li>
                <Link style={{ color: "var(--navbar-text-color, #ffffff)" }} to="/ranking">
                  ranking
                </Link>
              </li>
              <li>
                <Link style={{ color: "var(--navbar-text-color, #ffffff)" }} to="/profile">
                  profil
                </Link>
              </li>
              <li>
                <Link style={{ color: "var(--navbar-text-color, #ffffff)" }} to="/lessons_panel">
                  panel lekcji
                </Link>
              </li>
            </>
          )}
        </ul>
      </nav>
      <div>
{user && (
  <div
    className={styles.userWelcome}
    style={{ color: "var(--navbar-text-color, rgb(3, 3, 3))" }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
      <span>Witaj, {user.nazwa}!</span>

      <div
        className={styles.circle}
        style={{
          backgroundColor: progressLeague.color,
        }}
        title={
          progressLeague.name === "0"
            ? "Brak ligi"
            : `Liga Postępu: ${progressLeague.name}`
        }
      >
        {progressLeague.name !== "0" ? (
          <span style={{ color: "#black", fontWeight: "bold" }}>
            {progressLeague.name}
          </span>
        ) : (
          <span style={{ color: "black", fontWeight: "bold" }}>0</span>
        )}
      </div>

      <div
        className={styles.hexagon}
        style={{
          backgroundColor: persistenceLeague.color,
        }}
        title={`Liga Wytrwałości: ${persistenceLeague.name}`}
      ></div>
    </div>
  </div>
)}

</div>
    </>
  );
}

export default Navbar;
