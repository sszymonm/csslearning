import MainLayout from "../layout/MainLayout";
import styles from "./LeagueInformation.module.css";
import { Link } from "react-router-dom";

function LeagueInformation() {
  const convertToRoman = (num) => {
    const romanMap = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
    return romanMap[num - 1] || "";
  };

  const progressLeagues = [
    {
      name: "Początkujący",
      description: "Ukończ w całości bloki pierwszy i blok drugi",
      color: "lightblue",
      block: [
        "Fundamenty stylowania",
        "Pozycjonowanie elementów",
      ],
    },
    {
      name: "Średniozaawansowany",
      description: "Ukończ w całości bloki trzeci, czwarty i piąty ",
      color: "lightgreen",
      block: [
        "Animacje i cieniowanie",
        "Zaawansowany layout",
        "Responsywność i media queries",
      ],
    },
    {
      name: "Mistrz",
      description: "Ukończ w całości bloki szósty, siódmy i ósmy",
      color: "orange",
      block: [
        "Zaawansowana typografia i efekty",
        "Preprocesory i metodologia",
        "Optymalizacja i dobre praktyki",
      ],
    },
  ];

  const persistenceLeagues = [
    { name: "Brązowa", description: "Brak wymagań, początkowa liga.", minExercises: 0, color: "#8B4513" },
    { name: "Żelazna", description: "Wymaga średnio 2 ćwiczeń dziennie.", minExercises: 2, color: "#B0C4DE" },
    { name: "Złota", description: "Wymaga średnio 5 ćwiczeń dziennie.", minExercises: 5, color: "#FFD700" },
    { name: "Diamentowa", description: "Wymaga średnio 10 ćwiczeń dziennie.", minExercises: 10, color: "#00fff2" },
    { name: "Szmaragdowa", description: "Wymaga średnio 15 ćwiczeń dziennie.", minExercises: 15, color: "#50C878" },
  ];

  return (
    <MainLayout>
      <div className={styles.leagueContainer}>
        <Link to="/profile" className={styles.backLink}>Powrót do strony profilu</Link>
        <h1>Informacje o Ligach</h1>
        <section>
          <h2>Ligi Progresu</h2>
          <div className={styles.leagueGridProgress}>
            {progressLeagues.map((league, index) => (
              <div
                key={index}
                className={styles.leagueCard}
                style={{ backgroundColor: league.color }}
              >
                <div className={styles.leagueNumber}>{convertToRoman(index + 1)}</div>
                <h3>{league.name}</h3>
                <p>{league.description}</p>
                {league.block && (
                  <p>
                    <strong>Wymagane bloki:</strong>
                    {league.block.map((block, i) => (
                      <div key={i}>{block}</div>
                    ))}
                  </p>
                )}
              </div>
            ))}
          </div>
          <p className={styles.infoText}>
            Ligi postępu są aktualizowane na bieżąco, gdy użytkownik ukończy określony etap edukacyjny.
          </p>
        </section>
        <section>
          <h2>Ligi Wytrwałości</h2>
          <div className={styles.leagueGridExercises}>
            {persistenceLeagues.map((league, index) => (
              <div key={index} className={styles.leagueCard}>
                <div
                  className={styles.hexagon}
                  style={{
                    backgroundColor: league.color,
                    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.3)",
                  }}
                ></div>
                <h3>{league.name}</h3>
                <p>{league.description}</p>
              </div>
            ))}
          </div>
          <p className={styles.infoText}>
            Ligi wytrwałości są aktualizowane regularnie co tydzień, licząc aktywność użytkownika w danym tygodniu.
            Każdy użytkownik może spaść, jeśli zniży swoje tempo, bądź awansować wyżej.
          </p>
        </section>
      </div>
    </MainLayout>
  );
}

export default LeagueInformation;
