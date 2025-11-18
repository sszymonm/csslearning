import PropTypes from 'prop-types';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';
import { useEffect } from 'react';
import axios from 'axios';
import styles from "./MainLayout.module.css";

function MainLayout({ children }) {
  useEffect(() => {
    const checkExerciseCompletionBadges = async () => {
      try {
        const { data: user } = await axios.get("http://localhost:5000/session-user", {
          withCredentials: true,
        });
        if (!user) return;

        const { id_user } = user.user;

        await axios.post(
          "http://localhost:5000/api/update-user-exercise-badges",
          { userId: id_user },
          { withCredentials: true }
        );

        console.log(`Odznaki za wykonywanie ćwiczeń użytkownika ${id_user} zaktualizowane.`);
      } catch (error) {
        console.error("Błąd podczas aktualizacji odznak ćwiczeń:", error);
      }
    };

    const checkDailyExerciseBadges = async () => {
      try {
        const { data: user } = await axios.get('http://localhost:5000/session-user', { withCredentials: true });
        if (!user) return;

        const { id_user } = user.user;

        const dailyExerciseResponse = await axios.get(
          'http://localhost:5000/api/exercises-completed-today',
          { withCredentials: true }
        );
        const dailyCount = dailyExerciseResponse.data.todayCount;

        const exerciseBadgeUpdates = [];
        if (dailyCount >= 2) exerciseBadgeUpdates.push(5);
        if (dailyCount >= 5) exerciseBadgeUpdates.push(6);
        if (dailyCount >= 10) exerciseBadgeUpdates.push(7);

        if (exerciseBadgeUpdates.length > 0) {
          await axios.post(
            'http://localhost:5000/api/update-exercise-badges',
            {
              userId: id_user,
              badgeUpdates: exerciseBadgeUpdates,
            },
            { withCredentials: true }
          );

          console.log(`Odznaki ćwiczeń użytkownika ${id_user} zaktualizowane:`, exerciseBadgeUpdates);
        }
      } catch (error) {
        console.error('Błąd podczas aktualizacji odznak ćwiczeń:', error);
      }
    };

    checkExerciseCompletionBadges();
    checkDailyExerciseBadges();
  }, []);

  return (
    <div className={styles.wrapper}>
      <Navbar></Navbar>
      <main className={styles.main}>{children}</main>
      <Footer></Footer>
    </div>
  );
}

MainLayout.propTypes = {
  children: PropTypes.node.isRequired,
};

export default MainLayout;
