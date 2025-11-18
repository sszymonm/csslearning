import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import axios from "axios";
import styles from "./Profile.module.css";
import UserProgressChart from "./UserProgressChart";
import UserPersistenceLeague from "./UserPersistenceLeague";

import { convertToRomanNumerals } from "../utils/convertToRomanNumerals";
import { generateCertificate } from "../utils/generateCertificate";
import {renderCurrentBlockProgress} from "../utils/renderCurrentBlockProgress";
import { renderMinigameBadgeSection } from "../utils/renderMinigameBadgeSection";

import { badgesProgres } from "../constraints/badges";
import { leagues } from "../constraints/leagues"
import { rewards } from "../constraints/rewards";


function Profile() {
  const navigate = useNavigate();

  const [testCount, setTestCount] = useState(0);
  const [exerciseCount, setExerciseCount] = useState(0);
  const [quizCount, setQuizCount] = useState(0);
  const [totalActivities, setTotalActivities] = useState(0);
  const [dailyExerciseCount, setDailyExerciseCount] = useState(0);
  const [badges, setBadges] = useState([]);
  const [user, setUser] = useState(null);
  const [showEditSection, setShowEditSection] = useState(false);
  const [currentLeague, setCurrentLeague] = useState("");
  const [nextGoal, setNextGoal] = useState(0);
  const [progressBadges, setProgressBadges] = useState([]);
  const [minigameBadgeStatus, setMinigameBadgeStatus] = useState(false);

  const [editData, setEditData] = useState({ nazwa: "", email: "", haslo: "" });
  const [message, setMessage] = useState("");


  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const userResponse = await axios.get("http://localhost:5000/session-user", {
          withCredentials: true,
        });
        setUser(userResponse.data);

        if (userResponse.data?.user) {
          setEditData((prev) => ({
            ...prev,
            nazwa: userResponse.data.user.nazwa || "",
            email: userResponse.data.user.email || "",
          }));
        }

        const exercisesResponse = await axios.get("http://localhost:5000/api/exercises-completed", {
          withCredentials: true,
        });

        const tests = [1, 2, 14, 15, 27, 28];
        const exercises = [...Array(10).keys()].map(i => i + 3).concat([...Array(10).keys()].map(i => i + 16), [...Array(10).keys()].map(i => i + 29));
        const quizzes = [13, 26, 39];

        const completed = exercisesResponse.data.completed || [];
        const testCompleted = completed.filter((activity) => tests.includes(activity)).length;
        const exerciseCompleted = completed.filter((activity) => exercises.includes(activity)).length;
        const quizCompleted = completed.filter((activity) => quizzes.includes(activity)).length;

        const totalActivities = testCompleted + exerciseCompleted + quizCompleted;

        setTotalActivities(totalActivities)

        setTestCount(testCompleted);
        setExerciseCount(exerciseCompleted);
        setQuizCount(quizCompleted);

        const dailyExercisesResponse = await axios.get(
          "http://localhost:5000/api/exercises-completed-today",
          { withCredentials: true }
        );
        setDailyExerciseCount(dailyExercisesResponse.data.todayCount);

        const badgesResponse = await axios.get("http://localhost:5000/api/user-badges", {
          withCredentials: true,
        });
        setBadges(badgesResponse.data);

        let currentLeagueKey = 0;
        if (totalActivities === 0) {
          setCurrentLeague("Brak Ligi");
          setNextGoal(leagues[0].activities);
        }
        else{  
          Object.keys(leagues).forEach((key) => {
            if (totalActivities >= leagues[key].activities) {
              currentLeagueKey = parseInt(key, 10);
            }
          });

          setCurrentLeague(leagues[currentLeagueKey].name);
          setNextGoal(
            leagues[currentLeagueKey + 1]
              ? leagues[currentLeagueKey + 1].activities - totalActivities
              : 0
          );

        }
      const progressIds = Object.keys(leagues).map((key) => parseInt(key, 10));
      setProgressBadges(
        progressIds.map((id) => ({
          id,
          status: totalActivities >= leagues[id].activities,
        }))
      );

      const fetchRegularLearningDays = async (userId) => {
        try {
          const { data } = await axios.get(
            `http://localhost:5000/api/regular-learning-days?userId=${userId}`
          );
          setUser((prevUser) => ({
            ...prevUser,
            user: {
              ...prevUser.user,
              exerciseStreak : data.regularLearningDays,
            },
          }));
        } catch (error) {
          console.error("Błąd podczas pobierania dni regularnej nauki:", error);
        }
      };

      if (userResponse?.data?.user?.id_user) {
        await fetchRegularLearningDays(userResponse.data.user.id_user);
      }
  

    } catch (error) {
      console.error("Błąd podczas pobierania danych profilu:", error);
    }
  };

    fetchProfileData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async () => {
    try {
      const response = await axios.put("http://localhost:5000/update-user", editData, {
        withCredentials: true,
      });
      setMessage(response.data.message || "Dane zostały zaktualizowane.");

      if (response.data.updatedUser) {
        setUser((prev) => ({ ...prev, ...response.data.updatedUser }));
      }

      await axios.post("http://localhost:5000/logout", {}, { withCredentials: true });
      navigate("/login");
    } catch (error) {
      console.error("Błąd podczas aktualizacji danych użytkownika:", error);
      setMessage("Nie udało się zaktualizować danych. Sprawdź hasło i spróbuj ponownie.");
    }
  };

  const checkMinigameStatus = async () => {
    try {
      const response = await axios.get("http://localhost:5000/minigame-exercises", {
        withCredentials: true,
      });
      const allPassed = response.data.every((exercise) => exercise.status === "passed");
      setMinigameBadgeStatus(allPassed);
    } catch (error) {
      console.error("Błąd podczas sprawdzania statusu minigry:", error);
    }
  };

  checkMinigameStatus();

  const renderProgressBadgesSection = () => {
    return (
      <div className={styles.badgeSection}>
        <h3>Ukończenie bloków</h3>
        <p>Ukończ kolejne bloki, aby zdobywać więcej odznak!</p>
        <div className={styles.badgeGrid}>
          {Object.keys(badgesProgres).map((key, index) => {
            const badge = badgesProgres[key];
            const isObtained = exerciseCount >= badge.activities;
  
            return (
              <div
                key={key}
                className={`${styles.badgeInvertedRadiusContainer} ${
                  isObtained ? styles.badgeObtainedProgress : styles.badgeNotObtainedProgress
                }`}
              >
                <div
                  className={styles.invertedRadius}
                  style={{
                    backgroundColor: isObtained ? "#3FB8AF" : "#ccc",
                  }}
                ></div>
                <span className={styles.badgeName}>{badge.name}</span>
                <span className={styles.badgeBlock}>Ukończenie bloku {index + 1}</span>
              </div>
            );
          })}
        </div>
        <hr className={styles.sectionDivider} />
      </div>
    );
  };

  const renderProgressSection = () => {
    const currentLeagueKey = Object.keys(leagues).find(
      (key) => leagues[key].name === currentLeague
    );
  
    return (
      <div className={styles.progressSection}>
        <div className={styles.leagueInfo}>
          <h3 style={{ color: '#007bff' }}>Twoja Liga:</h3>
          <div
            className={styles.leagueProgressMainItem}
            style={{
              backgroundColor: leagues[currentLeagueKey]?.color || "gray",
            }}
          >
            <div className={styles.leagueProgressMainName}>{currentLeague}</div>
            <div className={styles.leagueProgressMainLevel}>
              {convertToRomanNumerals(parseInt(currentLeagueKey, 10) + 1)}
            </div>
          </div>
          <p>
            Aktywności do następnej ligi:{" "}
            {nextGoal > 0 ? (
              <span className={styles.nextGoalPositive}>{nextGoal}</span>
            ) : (
              <span className={styles.nextGoalNegative}>Już w najwyższej lidze!</span>
            )}
          </p>
        </div>
        <div className={styles.badgeGrid}>
          {Object.keys(leagues)
            .filter((key) => {
              const leagueKey = parseInt(key, 10);
              return (
                leagueKey !== parseInt(currentLeagueKey, 10) && leagueKey !== 0
              );
            })
            .sort((a, b) => parseInt(a) - parseInt(b))
            .map((key) => {
              const badge = progressBadges.find((b) => parseInt(key, 10) === b.id);
              return (
                <div
                  key={key}
                  className={`${styles.leagueProgressItem} ${
                    badge && badge.status
                      ? styles.leagueProgressObtained
                      : styles.leagueProgressNotObtained
                  }`}
                  style={{
                    backgroundColor: badge && badge.status ? leagues[key].color : "#f0f0f0",
                    borderColor: badge && badge.status ? "green" : "gray",
                  }}
                >
                  <div className={styles.leagueName}>{leagues[key].name}</div>
                  <div className={styles.leagueLevel}>
                    {convertToRomanNumerals(parseInt(key, 10) + 1)}
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    );
  };

  const renderBadgesSection = (title, badgeIds) => {
    const filteredBadges = badges.filter((badge) => badgeIds.includes(badge.id));
    return (
      <div className={styles.badgeSection}>
        <h3>{title}</h3>
        <p>Loguj się regularnie do aplikacji i wykonuj przynajmniej jedno ćwiczenie aby zyskać nagrody za regularność!</p>
        <div className={styles.badgeGrid}>
          {filteredBadges.map((badge) => (
            <div
              key={badge.id}
              className={`${styles.badgeItem} ${
                badge.status ? styles.badgeObtained : styles.badgeNotObtained
              }`}
            >
              <div
                className={styles.star}
                style={{
                  backgroundColor: badge.status ? "#F8CA00" : "#ccc",
                }}
              ></div>
              <span>{badge.name}</span>
              <br />
              <span className={styles.badgeStatus}>
                {badge.status ? "Zdobyta" : "Nie zdobyta"}
              </span>
            </div>
          ))}
        </div>
        <hr className={styles.sectionDivider} />
      </div>
    );
  };

  return (
    <MainLayout>
      <div className={styles.profileContainer}>
        <div className={styles.leftSection}>
        {user && (
      <>
        <img
          src={user.user.avatar ? `http://localhost:5000/${user.user.avatar}` : "/profile.jpg"}
          alt="Avatar"
          className={styles.profileImage}
        />
        <h2>{user.user.nazwa}</h2>
      </>
    )}

    <Link to={`/profile/upload-avatar`} className={styles.uploadAvatarButton}>
      Zmień avatar
    </Link>
    <br></br>
          <button
            onClick={() => setShowEditSection(!showEditSection)}
            className={styles.updateButton}
          >
            {showEditSection ? "Ukryj zmianę danych" : "Edytuj dane"}
          </button>
  
          {showEditSection && (
            <section className={styles.statsSection}>
              <h3>Zmień dane</h3>
              <label>
                Nazwa:
              <input
                type="text"
                name="nazwa"
                placeholder="Nowa nazwa"
                value={editData.nazwa}
                onChange={handleInputChange}
                className={styles.inputField}
              />
              </label>
              <label>
                E-mail:
              <input
                type="email"
                name="email"
                placeholder="Nowy email"
                value={editData.email}
                onChange={handleInputChange}
                className={styles.inputField}
              />
              </label>
              <label>
                Potwierdź hasło:
              <input
                type="password"
                name="haslo"
                placeholder="Podaj hasło"
                value={editData.haslo}
                onChange={handleInputChange}
                className={styles.inputField}
              />
              </label>
              Zmiana danych będzie skutkowała wylogowaniem
              <button onClick={handleUpdate} className={styles.updateButton}>
                Zmień dane
              </button>
              {message && <p className={styles.message}>{message}</p>}
            </section>
          )}
  
          <section className={styles.statsSection}>
            <h3>Statystyki</h3>
            <p>Liczba wykonanych lekcji teoretycznych: {testCount}</p>
            <p>Liczba wykonanych ćwiczeń: {exerciseCount}</p>
            <p>Liczba wykonanych testów: {quizCount}</p>
            <hr />
            <p>Ćwiczenia ukończone dzisiaj: {dailyExerciseCount}</p>
            {user && <p>Aktualna liczba dni regularnej nauki (przynajmniej jedno ćwiczenie): {user.user.exerciseStreak  || 0}</p>}
            {/* informacja o tym czy dzisiaj wykonano ćwiczenie, czy też nie */}
          </section>

          {renderCurrentBlockProgress(totalActivities)}
  
          <section className={styles.rewardsSection}>
          <h3>Twoje nagrody</h3>
          <div className={styles.rewardGrid}>
            {rewards.map((reward) => (
              exerciseCount >= reward.required ? (
                <>
                <Link
                  key={reward.id}
                  to={`/profile/${reward.id === 1 ? "spotkanie" : reward.id === 2 ? "zmiana" : "panel"}`}
                  className={`${styles.rewardItem} ${styles.rewardAvailable}`}
                >
                  <div className={styles.rewardName}>{reward.name}</div>
                  <div className={styles.rewardRequirement}>({reward.required} aktywności)</div>
                </Link>
              </>
              ) : (
                <>
                <div
                  key={reward.id}
                  className={`${styles.rewardItem} ${styles.rewardUnavailable}`}
                >
                  <div className={styles.rewardName}>{reward.name}</div>
                  <div className={styles.rewardRequirement}>({reward.required} aktywności)</div>
                </div>
              </>
              )
            ))}
          </div>

          </section>
          <section className={styles.progressChartSection}>
            <UserProgressChart userId={user?.user.id_user} />
          </section>
        </div>
        <div className={styles.rightSection}>
          <section className={styles.leaguesSection}>
            <h3>Liga postępu</h3>
            {renderProgressSection()}
          </section>

          <section className={styles.leaguesSection}>
            <h3>Liga wytrwałości</h3>
            <UserPersistenceLeague />
          </section>
  
          <section className={styles.badgesSection}>
            <h3>Odznaki</h3>
            {renderBadgesSection("Regularność", [1, 2, 3, 4])}
            {renderProgressBadgesSection()}
            {renderMinigameBadgeSection(styles, minigameBadgeStatus)}
            {/* <renderBadgesSection styles={styles} minigameBadgeStatus={minigameBadgeStatus}></renderBadgesSection> */}
          </section>

          <section className={styles.statsSection}>
          <button
            onClick={() =>
              generateCertificate({
                user: user?.user,
                exerciseCount,
                testCount,
                quizCount,
                badgesProgres,
                userDays: user?.user.exerciseStreak,
              })
            }
            className={styles.updateButton}
          >
              Pobierz certyfikat
            </button>
          </section>
  
          <Link to="/leagues" className={styles.linkToLeagues}>
            Szczegółowe informacje o ligach
          </Link>
        </div>
      </div>
    </MainLayout>
  );
}

export default Profile;
