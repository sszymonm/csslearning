import MainLayout from "../../layout/MainLayout";
import { Link } from "react-router-dom";
import styles from "./LessonsPanel.module.css"; 

function Lessons_panel() {
  return (
    <MainLayout>
      <header>
        <h1 className={styles.header}>Bloki edukacyjne</h1> 
      </header>
      <nav>
        <ul className={styles.lessonList}>
          <li className={styles.lessonItem}>
            <Link to="/lessons_panel/panel1">Blok 1 <br/> Fundamenty stylizacji</Link>
          </li>
          <li className={styles.lessonItem}>
            <Link to="/lessons_panel/panel2">Blok 2 <br/> Pozycjonowanie </Link>
          </li>
          <li className={styles.lessonItem}>
            <Link to="/lessons_panel/panel3">Blok 3 <br/> Animacja i cieniowanie </Link>
          </li>
          <li className={styles.lessonItem}>
            <Link to="/lessons_panel/panel4">
              Blok 4 <br />
              Zaawansowany layout
            </Link>
          </li>
          <li className={styles.lessonItem}>
            <Link to="/lessons_panel/panel5">
              Blok 5 <br />
              Responsywność i media queries
            </Link>
          </li>
          <li className={styles.lessonItem}>
            <Link to="/lessons_panel/panel6">
              Blok 6 <br />
              Zaawansowana typografia i efekty
            </Link>
          </li>
          <li className={styles.lessonItem}>
            <Link to="/lessons_panel/panel7">
              Blok 7 <br />
              Preprocesory i metodologia
            </Link>
          </li>
          <li className={styles.lessonItem}>
            <Link to="/lessons_panel/panel8">
              Blok 8 <br />
              Optymalizacja i dobre praktyki
            </Link>
          </li>
        </ul>
      </nav>
    </MainLayout>
  );
}

export default Lessons_panel;