import { useState, useEffect } from "react";
import MainLayout from "../../../../layout/MainLayout";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import styles from "../../Lesson.module.css";

function Lesson2() {
  const [isLessonCompleted, setIsLessonCompleted] = useState(false);

  const navigate = useNavigate();

  const [cssCode2, setCssCode2] = useState(`.box {
  border: 2px solid blue;
  background-color: lightblue;
  color: #333;
  width: 200px;
  height: 100px;
  cursor: pointer;
  margin: 20px;
  padding: 10px;
  display: inline-block;
}

.menu {
  list-style: none; /* usuwamy domyślny styl listy */
  margin: 0;        /* resetujemy marginesy */
  padding: 0;       /* resetujemy wcięcie listy */
}

.menu li {
  margin: 5px 0;
  padding: 5px;
  background-color: #ccc;
}`);

  const [htmlCode2] = useState(`
<div class="box">Jestem boxem!</div>
<div class="box">Kliknij mnie!</div>

<ul class="menu">
  <li>Element listy 1</li>
  <li>Element listy 2</li>
  <li>Element listy 3</li>
</ul>
`);

  const handleCssChange2 = (e) => {
    setCssCode2(e.target.value);
  };

  useEffect(() => {
    const fetchLessonStatus = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/progress/status", {
          params: { activity_id: 2 },
          withCredentials: true,
        });

        const lessonStatus = response.data.status;

        if (lessonStatus === "closed") {
          navigate("/panel1/brak-zasobu");
        } else if (lessonStatus === "passed") {
          setIsLessonCompleted(true); 
        }
      } catch (error) {
        console.error("Błąd podczas pobierania statusu lekcji:", error);
        alert("Nie udało się sprawdzić dostępu do zasobu.");
      }
    };

    fetchLessonStatus();
  }, [navigate]);

  const markLessonAsCompleted = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/progress",
        {
          updates: [
            { activity_id: 2, status: "passed" },
            { activity_id: 3, status: "open" },
          ],
        },
        { withCredentials: true } 
      );

      if (response.status === 200) {
        setIsLessonCompleted(true);
        alert(
          "Lekcja została oznaczona jako zakończona, a następna została odblokowana!"
        );
      } else {
        alert("Wystąpił problem z aktualizacją statusu lekcji.");
      }
    } catch (error) {
      console.error("Błąd podczas oznaczania lekcji:", error);
      alert("Nie można połączyć się z serwerem.");
    }
  };

  return (
    <MainLayout>
      <div className={styles.lessonContainer}>
        <h1>Lesson 2: Advanced CSS</h1>

        <h3>
          <Link to="/lessons_panel/panel1/theory">Powrót do panelu lekcji</Link>
        </h3>

        <section className={styles.theorySection}>
          <h2>Zaawansowane techniki CSS</h2>
          <p>
            W tej lekcji dowiesz się, jak stosować style dla granic elementów (<code>border</code>),
            tła (<code>background-color</code>), koloru czcionki (<code>color</code>), szerokości i
            wysokości (<code>width</code>, <code>height</code>), dodasz efekty kursora
            (<code>cursor: pointer</code>), poprawisz wygląd list
            (<code>list-style</code>), a także poznasz właściwości
            <code>margin</code>, <code>padding</code> oraz <code>display</code>.
            Te wszystkie elementy pomogą Ci tworzyć atrakcyjniejsze i bardziej
            przejrzyste układy stron.
          </p>
        </section>

        <section className={styles.codeExplanation}>
          <h2>Przykładowe użycie</h2>
          <div className={styles.codeBlock}>
            <pre>
              <code>
{`/* Przykładowy kod CSS */
.box {
  border: 2px solid blue;
  background-color: lightblue;
  color: #333;
  width: 200px;
  height: 100px;
  cursor: pointer;
  margin: 20px;
  padding: 10px;
  display: inline-block;
}

.menu {
  list-style: none; /* usuwamy domyślny styl listy */
  margin: 0;        /* resetujemy marginesy */
  padding: 0;       /* resetujemy wcięcie listy */
}

.menu li {
  margin: 5px 0;
  padding: 5px;
  background-color: #ccc;
}`}
              </code>
            </pre>
          </div>
          <p>
            Powyższy kod prezentuje różne właściwości CSS, między innymi:{" "}
            <strong>border</strong>, <strong>background-color</strong>,{" "}
            <strong>width</strong>, <strong>height</strong>, <strong>margin</strong>,{" "}
            <strong>padding</strong> oraz <strong>display</strong>.
          </p>

          <div style={{ marginTop: "1rem" }}>
          <p>
            <strong>border</strong> – Służy do tworzenia obramowania elementu. 
            Może definiować jego <em>rodzaj</em> (np. solid, dashed), 
            <em>szerokość</em> (np. 2px) oraz <em>kolor</em>.
          </p>
          <p>
            <strong>background-color</strong> – Ustawia kolor tła dla elementu. 
            Może to być nazwa koloru (np. red, blue, lightblue) lub wartość 
            zapisana w notacji heksadecymalnej czy RGB.
          </p>
          <p>
            <strong>width</strong> – Kontroluje szerokość elementu. 
            Może być wyrażona w pikselach (px), procentach (%), jednostkach em, rem lub innych.
          </p>
          <p>
            <strong>height</strong> – Określa wysokość elementu. Podobnie jak width może być 
            zdefiniowana w różnych jednostkach, np. px, %, em, rem.
          </p>
          <p>
            <strong>margin</strong> – Ustawia zewnętrzne odstępy wokół elementu. 
            Można go ustawić dla wszystkich stron naraz (margin: 20px) 
            lub indywidualnie dla każdej krawędzi (np. margin-top, margin-right itd.).
          </p>
          <p>
            <strong>padding</strong> – Definiuje wewnętrzne odstępy <em>w środku</em> elementu, 
            czyli przestrzeń pomiędzy jego zawartością a krawędzią (np. tekstem a ramką).
          </p>
          <p>
            <strong>display</strong> – Określa sposób, w jaki element jest wyświetlany w dokumencie. 
            Najpopularniejsze wartości to: <code>block</code> (wyświetla element jako blok), 
            <code>inline</code> (wyświetla element w linii, obok innych), 
            <code>inline-block</code> (połączenie cech block i inline), 
            czy <code>none</code> (ukrywa element).
          </p>
  </div>


        </section>

        <section className={styles.liveActionSection}>
          <h2>Edytuj styl na żywo</h2>
          <p className={styles.instructions}>
            Wypróbuj zmieniać wartości w kodzie CSS: kolor tła, kolor tekstu,
            grubość obramowania, czy nawet typ wyświetlania (<code>display</code>
            ), aby przekonać się, jak wpływa to na wygląd elementów.
          </p>

          <div className={styles.preview}>
            <h3>Podgląd</h3>
            <div
              style={{
                border: "1px solid black",
                padding: "10px",
                minHeight: "150px",
                marginBottom: "20px",
              }}
              dangerouslySetInnerHTML={{
                __html: `<style>${cssCode2}</style>${htmlCode2}`,
              }}
            ></div>
          </div>

          <div className={styles.editor}>
            <h3>CSS Code</h3>
            <textarea
              value={cssCode2}
              onChange={handleCssChange2}
              className={styles.textarea}
            ></textarea>
          </div>
        </section>

        <section className={styles.completeSection}>
          <button
            onClick={markLessonAsCompleted}
            className={styles.completeButton}
            disabled={isLessonCompleted}
          >
            {isLessonCompleted ? "Lekcja zakończona" : "Zakończ lekcję"}
          </button>
        </section>
      </div>
    </MainLayout>
  );
}

export default Lesson2;
