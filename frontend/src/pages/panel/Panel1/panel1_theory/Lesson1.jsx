import { useState, useEffect } from "react";
import MainLayout from "../../../../layout/MainLayout";
import { Link } from "react-router-dom";
import styles from "../../Lesson.module.css"; 
import axios from "axios";

function Lesson1() {
  const [cssCode, setCssCode] = useState(`p {
  text-align: center;
  color: red;
}`);
  const [htmlCode] = useState(`<p>Przykładowy paragraf do edycji CSS</p>`);
  const [isLessonCompleted, setIsLessonCompleted] = useState(false);

  useEffect(() => {
    const fetchLessonStatus = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/progress/status",
          {
            params: { activity_id: 1 }, 
            withCredentials: true,
          }
        );

        if (response.data.status === "passed") {
          setIsLessonCompleted(true);
        }
      } catch (error) {
        console.error("Error fetching lesson status:", error);
      }
    };

    fetchLessonStatus();
  }, []);

  const handleCssChange = (e) => {
    setCssCode(e.target.value);
  };

  const markLessonAsCompleted = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/progress",
        {
          updates: [
            { activity_id: 1, status: "passed" },
            { activity_id: 2, status: "open" },
          ],
        },
        { withCredentials: true }
      );

      if (response.status === 200) {
        setIsLessonCompleted(true);
        alert(
          "Lekcja została oznaczona jako zakończona, a kolejna została odblokowana!"
        );
      } else {
        alert("Wystąpił problem z aktualizacją statusu lekcji.");
      }
    } catch (error) {
      console.error("Error marking lesson as completed:", error);
      alert("Cannot connect to the server.");
    }
  };

  return (
    <MainLayout>
      <div className={styles.lessonContainer}>
        <h1>Wprowadzenie do CSS</h1>

        <h3>
          <Link to="/lessons_panel/panel1/theory">Powrót do panelu lekcji</Link>
        </h3>

        <section className={styles.theorySection}>
          <h2>Podstawy CSS</h2>
          <p>
            CSS (Cascading Style Sheets) to język, który służy stylizowaniu
            elementów HTML. Jest on konieczny aby strony wyglądały estetycznie i były dostosowane pod różne urządzenia.
          </p>
        </section>

        <section className={styles.codeExplanation}>
          <h2>Co to jest selektor, właściwość i wartość?</h2>
          <div className={styles.codeBlock}>
            <pre>
              <code>
                selektor {'{'}
                {"\n  "}właściwość: wartość;
                {"\n}"}
              </code>
            </pre>
          </div>
          <p>
            W CSS używamy selektorów, aby wybrać element HTML, który chcemy
            stylizować. Właściwość określa, co chcemy zmienić (np. kolor
            tekstu), a wartość określa, jak ta zmiana ma wyglądać (np. kolor
            czerwony).
          </p>

          <h3>Przykład:</h3>
          <div className={styles.codeBlock}>
            <pre>
              <code>
                p {'{'}
                {"\n  "}text-align: center;
                {"\n  "}color: red;
                {"\n}"}
              </code>
            </pre>
          </div>
          <p>
            Ten przykład zmienia tekst w paragrafie, ustawiając go na środek i
            zmieniając jego kolor na czerwony.
          </p>

          <div className={styles.previewExample}>
            <p style={{ textAlign: "center", color: "red" }}>
              Przykładowy tekst, który został ostylizowany.
            </p>
          </div>
        </section>

        <section className={styles.liveActionSection}>
          <h2>Sprawdź na żywo! Edytuj kod CSS dla paragrafu</h2>
          <p className={styles.instructions}>
            Wprowadź kod CSS w poniższym edytorze. Zmiany zostaną odzwierciedlone na
            podglądzie powyżej. <br></br>
            Możesz spróbować zmienić kolor na inny: taki jak green, blue. text-align może mieć wartości takie jak left, right, justify i center.
          </p>
          <div className={styles.liveActionContainer}>
            <div className={styles.preview}>
              <h3>Podgląd</h3>
              <div
                style={{
                  border: "1px solid black",
                  padding: "10px",
                  minHeight: "100px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                dangerouslySetInnerHTML={{
                  __html: `<style>${cssCode}</style>${htmlCode}`,
                }}
              ></div>
            </div>

            <div className={styles.editor}>
              <h3>CSS Code</h3>
              <textarea
                value={cssCode}
                onChange={handleCssChange}
                className={styles.textarea}
              ></textarea>
            </div>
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

export default Lesson1;
