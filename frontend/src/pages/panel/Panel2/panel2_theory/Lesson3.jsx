import { useState, useEffect } from "react";
import MainLayout from "../../../../layout/MainLayout";
import { Link, useNavigate } from "react-router-dom";
import styles from "../../Lesson.module.css";
import axios from "axios";

function Lesson3() {
  const [htmlCode, setHtmlCode] = useState(`
    <div class='float-left'>Left</div>
    <div class='float-right'>Right</div>
    <div class='clearfix'>Ten element jest poniżej elementów pływających.</div>
  `);

  const [cssCode, setCssCode] = useState(`
    .float-left {
      float: left;
      width: 45%;
      background-color: lightblue;
      text-align: center;
      margin: 10px;
    }

    .float-right {
      float: right;
      width: 45%;
      background-color: lightcoral;
      text-align: center;
      margin: 10px;
    }

    /* Element, który wyczyści floaty, aby kolejne elementy zaczynały się pod nimi */
    .clearfix {
      clear: both;
      background-color: lightgreen;
      text-align: center;
      padding: 10px;
      margin: 10px 0;
    }
  `);


  const [isLessonCompleted, setIsLessonCompleted] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchLessonStatus = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/progress/status", {
          params: { activity_id: 14 }, 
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

  const handleHtmlChange = (e) => {
    setHtmlCode(e.target.value);
  };

  const handleCssChange = (e) => {
    setCssCode(e.target.value);
  };

  const markLessonAsCompleted = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/progress",
        {
          updates: [
            { activity_id: 14, status: "passed" },
            { activity_id: 15, status: "open" }, 
          ],
        },
        { withCredentials: true }
      );

      if (response.status === 200) {
        setIsLessonCompleted(true);
        alert("Lekcja została zakończona, a kolejna została odblokowana!");
      } else {
        alert("Wystąpił problem z zakończeniem lekcji.");
      }
    } catch (error) {
      console.error("Błąd podczas kończenia lekcji:", error);
      alert("Nie można połączyć się z serwerem.");
    }
  };

  return (
    <MainLayout>
      <div className={styles.lessonContainer}>
        <h1>Lesson 3: Pozycjonowanie za pomocą Float</h1>
        <h3><Link to="/lessons_panel/panel2/theory">Powrót do panelu lekcji</Link></h3>

        <section className={styles.theorySection}>
          <h2>Mechanizm Float</h2>
          <p>
            Właściwość <code>float</code> w CSS pozwala na ustawienie elementów
            w taki sposób, aby przepływały do lewej (<code>float: left</code>)
            lub prawej strony (<code>float: right</code>) w dokumencie. Pozostała
            treść, taka jak tekst lub elementy <code>inline</code>, może się
            wtedy owijać (wrapować) wokół tych pływających elementów. Jest to
            jedna ze starszych metod tworzenia układów stron, jednak wciąż bywa
            stosowana w określonych sytuacjach, np. do umieszczania obok siebie
            małych grafik w tekście.
          </p>
          <p>
            Dla przykładu, gdy ustawisz <code>float: left</code> na elemencie,
            spowodujesz, że element ten przylegnie do lewej krawędzi kontenera,
            a pozostała zawartość zacznie się owijać wokół niego z prawej strony.
            Analogicznie z <code>float: right</code>, ale z odwrotnym kierunkiem.
          </p>
          <p>
            Wadą stosowania <code>float</code> może być to, że kolejny element
            w dokumencie może <em>próbować</em> również owijać się wokół tego
            elementu. Aby temu zapobiec, stosujemy właściwość <code>clear</code>.
            <code>clear: both</code> powoduje „wyzerowanie” floatów, dzięki
            czemu element rozpoczyna się <strong>pod</strong> pływającymi
            kontenerami. Jest to bardzo pomocne np. wtedy, gdy chcesz, aby nowa
            sekcja zaczynała się niezależnie od poprzednich elementów pływających.
          </p>
          <p>
            Podsumowując:
          </p>
          <ul>
            <li><code>float: left</code> – przenosi element do lewej strony kontenera.</li>
            <li><code>float: right</code> – przenosi element do prawej strony kontenera.</li>
            <li><code>clear: both</code> – kończy „pływanie” elementów; nowy element zaczyna się poniżej floatów.</li>
          </ul>
        </section>

        <section className={styles.liveActionSection}>
          <h2>Przykład w praktyce (Edytuj na żywo)</h2>
          <p className={styles.instructions}>
            Poniżej możesz zobaczyć elementy z zastosowanym mechanizmem float z lewej
            i prawej strony, a następnie klasę z <code>clear: both</code>, która
            wymusza rozpoczęcie nowego bloku poniżej elementów pływających.
            <br />
            Spróbuj zmienić szerokość (<code>width</code>), kolor tła
            (<code>background-color</code>) albo nawet usuń regułę <code>clear</code>,
            żeby zobaczyć, jak treść zacznie się nakładać.
          </p>
          <div className={styles.liveActionContainer}>
            <div className={styles.editor}>
              <h3>HTML Code</h3>
              <textarea
                value={htmlCode}
                onChange={handleHtmlChange}
                className={styles.textarea}
              ></textarea>

              <h3>CSS Code</h3>
              <textarea
                value={cssCode}
                onChange={handleCssChange}
                className={styles.textarea}
              ></textarea>
            </div>

            <div className={styles.preview}>
              <h3>Podgląd</h3>
              <iframe
                srcDoc={`<style>${cssCode}</style>${htmlCode}`}
                className={styles.iframe}
                title="Live Preview"
              />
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

export default Lesson3;
