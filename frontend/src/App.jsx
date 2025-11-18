import MainLayout from "./layout/MainLayout.jsx";
import styles from "./App.module.css";

function App() {
  return (
    <MainLayout>
      <div className={styles.container}>
        <h1 className={styles.title}>Nauka CSS – Twój klucz do pięknych stron!</h1>

        <div className={styles.ribbon}>CSS is cool</div>

        <p className={styles.description}>
          Odkryj nieskończone możliwości, jakie daje CSS! W tej aplikacji nauczysz się tworzyć
          stylowe i responsywne strony internetowe zgodne z profesjonalnymi standardami.
        </p>

        <section className={styles.educationalBlocks}>
          <h2 className={styles.subTitle}>Edukacja w naszej aplikacji</h2>
          <div className={styles.blocks}>
            <div className={styles.block}>
              <h3>Podstawy CSS</h3>
              <p>Style, kolory, marginesy i padding – to wszystko tutaj!</p>
            </div>
            <div className={styles.block}>
              <h3>Animacje CSS</h3>
              <p>Poznaj kluczowe klatki i twórz płynne przejścia!</p>
            </div>
            <div className={styles.block}>
              <h3>Responsywność</h3>
              <p>Dostosuj strony do każdego urządzenia i ekranu.</p>
            </div>
            <div className={styles.block}>
              <h3>Sprawdzone metody nauki</h3>
              <p>
                Interaktywne zadania, teorie w małych dawkach i natychmiastowa weryfikacja postępów.
              </p>
            </div>
            <div className={styles.block}>
              <h3>Praktyka projektowania</h3>
              <p>Twórz własne komponenty i zdobywaj doświadczenie projektowe.</p>
            </div>
            <div className={styles.block}>
              <h3>Narzędzia CSS</h3>
              <p>Poznawaj narzędzia, które przyspieszają pracę z CSS.</p>
            </div>
          </div>
        </section>

        <section className={styles.developmentSection}>
          <h2 className={styles.subTitle}>Zrównoważony rozwój</h2>
          <p className={styles.description}>
            Nasza aplikacja zawiera zrównoważony system nauki, który dostosowuje zadania do aktualnego
            poziomu wiedzy użytkownika. Każde ćwiczenie rozwija różne umiejętności, takie jak
            kreatywność, analityczne myślenie i dbałość o detale – wszystko, czego potrzebujesz w pracy
            programisty!
          </p>
          <div className={styles.signal}></div>
        </section>

        <section className={styles.gamificationSection}>
          <h2 className={styles.subTitle}>Nowoczesna grywalizacja</h2>
          <p className={styles.description}>
            Grywalizacja w naszej aplikacji opiera się na ligach, które motywują użytkowników do
            systematycznego rozwoju. Awansuj w systemie ligowym za wykonywanie codziennych ćwiczeń. Takie ligi jak 
            <strong> Żelazna</strong>, czy <strong>Diamentowa</strong> czekają na Ciebie!
            Awansuj w ligach postępu i zobacz jak daleko możesz dojść!
            Rywalizuj z innymi użytkownikami patrząc jak im idzie w rankingu! 
            Zbieraj odznaki za ukończone zadania, odblokowuj nagrody, takie jak minigra o budowie domu, 
            lub umów spotkanie z programistą!
          </p>
          <div className={styles.hexagons}>
            <div className={`${styles.hexagon}`} style={{ backgroundColor: "#8B4513" }}></div>
            <div className={`${styles.hexagon}`} style={{ backgroundColor: "#B0C4DE" }}></div>
            <div className={`${styles.hexagon}`} style={{ backgroundColor: "#FFD700" }}></div>
            <div className={`${styles.hexagon}`} style={{ backgroundColor: "#00fff2" }}></div>
            <div className={`${styles.hexagon}`} style={{ backgroundColor: "#50C878" }}></div>
          </div>
        </section>

        <section className={styles.learningMode}>
          <h2 className={styles.subTitle}>Tryb nauki</h2>
          <div className={styles.learningBlocks}>
            <div className={styles.learningBlock}>
              <h3>Lekcje teoretyczne</h3>
              <p>Dają solidne fundamenty i podstawową wiedzę.</p>
            </div>
            <div className={styles.learningBlock}>
              <h3>Ćwiczenia</h3>
              <p>Dostosowane do Twojej ścieżki edukacyjnej, pozwalają na stopniowe poszerzanie umiejętności.</p>
            </div>
            <div className={styles.learningBlock}>
              <h3>Testy</h3>
              <p>Sprawdzają Twoją wiedzę, kończą blok edukacyjnych i pozwalają awansować do kolejnej ligi postępu dając Ci certyfikację wiedzy.</p>
            </div>
          </div>
        </section>
        <section className={styles.exampleCode}>
          <h2 className={styles.subTitle}>Przykładowy kod CSS</h2>
          <pre className={styles.codeBlock}>
{`/* Tworzenie gradientu tła */
body {
  background: linear-gradient(45deg, #6b8efd, #f56991);
  font-family: Arial, sans-serif;
  color: #333;
}

/* Stylowanie przycisków */
button {
  background-color: #4caf50;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}`}
          </pre>
        </section>
        <section className={styles.cssImportance}>
          <h2 className={styles.subTitle}>Dlaczego CSS jest ważny?</h2>
          <p className={styles.description}>
            CSS to język stylów, który pozwala nadać życie i piękno stronom internetowym. To dzięki
            niemu Twoje aplikacje będą wyglądały nowocześnie, a ich obsługa stanie się przyjemna.
            Nauka CSS to inwestycja w Twoją przyszłość jako front-end developera!
          </p>
          <div className={styles.thunder}></div>
        </section>
      </div>
    </MainLayout>
  );
}

export default App;
