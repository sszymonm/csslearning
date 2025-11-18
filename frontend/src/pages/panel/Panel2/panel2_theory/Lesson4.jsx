import { useState, useEffect } from "react";
import MainLayout from "../../../../layout/MainLayout";
import { Link, useNavigate } from "react-router-dom";
import styles from "../../Lesson.module.css";
import axios from "axios";

function Lesson4() {
  const [htmlCode, setHtmlCode] = useState(`
<div class="flex-container">
  <div class="flex-item">Element 1</div>
  <div class="flex-item">Element 2</div>
  <div class="flex-item">Element 3</div>
</div>

<div class="grid-container">
  <div class="grid-item">1</div>
  <div class="grid-item">2</div>
  <div class="grid-item">3</div>
  <div class="grid-item">4</div>
  <div class="grid-item">5</div>
  <div class="grid-item">6</div>
</div>
`);

  const [cssCode, setCssCode] = useState(`
/* Styl dla kontenera Flexbox */
.flex-container {
  display: flex;              /* Ustawiamy tryb flex */
  justify-content: space-around; /* Rozkładamy elementy w poziomie */
  align-items: center;        /* Wyrównujemy elementy w pionie */
  background-color: #f0f0f0;  /* Kolor tła kontenera */
  height: 100px;              /* Wysokość kontenera */
  margin-bottom: 20px;        /* Odstęp pod kontenerem */
}

/* Styl dla elementów wewnątrz Flexboxa */
.flex-item {
  width: 60px;
  height: 60px;
  background-color: lightblue;
  text-align: center;
  line-height: 60px;          /* Vertical centrowanie tekstu */
  margin: 5px;
  border: 1px solid #ccc;
}

/* Styl dla kontenera Grid */
.grid-container {
  display: grid;             /* Ustawiamy tryb grid */
  grid-template-columns: repeat(3, 1fr); /* 3 kolumny o równej szerokości */
  gap: 10px;                 /* Odstęp między elementami */
  background-color: #f0f0f0; /* Kolor tła kontenera */
  padding: 10px;             /* Wewnętrzny odstęp kontenera */
}

/* Styl dla elementów wewnątrz Grida */
.grid-item {
  background-color: lightcoral;
  text-align: center;
  line-height: 50px;
  height: 50px;
  border: 1px solid #ccc;
}
`);

  const [isLessonCompleted, setIsLessonCompleted] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchLessonStatus = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/progress/status", {
          params: { activity_id: 15 }, 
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
            { activity_id: 15, status: "passed" },
            { activity_id: 16, status: "open" }, 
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
        <h1>Lesson 4: Display Flex i Grid</h1>
        <h3>
          <Link to="/lessons_panel/panel2/theory">Powrót do panelu lekcji</Link>
        </h3>

        {/* Sekcja teoretyczna */}
        <section className={styles.theorySection}>
          <h2>1. Flexbox</h2>
          <p>
            <strong>Flexbox</strong> (czyli <em>Flexible Box Layout</em>) to 
            jednowymiarowy model układu elementów, który ułatwia wyrównywanie i 
            rozmieszczanie bloków w poziomie lub pionie. Pozwala on na elastyczne 
            zachowanie się elementów względem siebie, automatyczne dostosowanie 
            do dostępnego miejsca w kontenerze i łatwiejsze centrujowanie. 
            Kluczowe właściwości w Flexboxie to między innymi:
          </p>
          <ul>
            <li>
              <strong>display: flex;</strong> – włącza tryb flex dla kontenera.
            </li>
            <li>
              <strong>justify-content</strong> – kontroluje rozmieszczenie elementów 
              w głównej osi (np. <code>center</code>, <code>space-between</code>, 
              <code>flex-end</code>, itd.).
            </li>
            <li>
              <strong>align-items</strong> – ustawia wyrównanie w osi poprzecznej 
              (np. <code>center</code>, <code>stretch</code> czy <code>flex-start</code>).
            </li>
          </ul>
          <p>
            W przykładzie poniżej możesz zauważyć, że .flex-container ma 
            właściwości <code>justify-content: space-around</code> i 
            <code>align-items: center</code>, co powoduje równomierne rozstawienie 
            elementów w poziomie i ich wyśrodkowanie w pionie.
          </p>

          <h2>2. Grid</h2>
          <p>
            <strong>CSS Grid</strong> to dwuwymiarowy system układu, który pozwala 
            na definiowanie wierszy i kolumn, w przeciwieństwie do Flexboxa, który 
            operuje głównie w jednym wymiarze. Właściwości warte uwagi:
          </p>
          <ul>
            <li>
              <strong>display: grid;</strong> – włącza tryb grid dla kontenera.
            </li>
            <li>
              <strong>grid-template-columns</strong> / <strong>grid-template-rows</strong> – 
              definiują schemat kolumn i wierszy, np. <code>repeat(3, 1fr)</code> 
              oznacza 3 kolumny o równej szerokości.
            </li>
            <li>
              <strong>gap</strong> – ustawia odstęp między elementami w siatce (zarówno pionowo, jak i poziomo).
            </li>
          </ul>
          <p>
            W naszym przykładzie .grid-container ma 3 kolumny tej samej szerokości i 
            każda jest rozdzielona od pozostałych odstępem (<code>gap: 10px</code>).
          </p>
        </section>

        <section className={styles.liveActionSection}>
          <h2>Przetestuj na żywo</h2>
          <p className={styles.instructions}>
            Zmień właściwości w kodzie CSS (np. <code>justify-content</code>, 
            <code>grid-template-columns</code>) i zobacz, jak elementy reagują 
            w podglądzie. Możesz też dodać więcej <code>.flex-item</code> lub{" "}
            <code>.grid-item</code> w kodzie HTML, aby zobaczyć, jak zachowa się 
            układ.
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

export default Lesson4;
