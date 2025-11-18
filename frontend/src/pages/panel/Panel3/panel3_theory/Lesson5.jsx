import { useState, useEffect } from "react";
import MainLayout from "../../../../layout/MainLayout";
import { Link, useNavigate } from "react-router-dom";
import styles from '../../Lesson.module.css'; 
import axios from "axios";

function Lesson5() {
  const [htmlCode, setHtmlCode] = useState(`
    <div class='container'>
      <div class='box'>Box 1</div>
      <div class='box'>Box 2</div>
      <div class='box'>Box 3</div>
    </div>
  `);
  const [cssCode, setCssCode] = useState(`
    .container {
      display: flex;
      justify-content: space-around;
      align-items: center;
      height: 200px;
      background-color: lightgray;
    }
    .box {
      width: 80px;
      height: 80px;
      background-color: lightcoral;
      text-align: center;
      line-height: 80px;
      color: white;
    }
  `);
  const [isLessonCompleted, setIsLessonCompleted] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchLessonStatus = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/progress/status", {
          params: { activity_id: 27 },
          withCredentials: true,
        });

        const lessonStatus = response.data.status;

        if (lessonStatus === "closed") {
          navigate("/panel2/brak-zasobu");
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
            { activity_id: 27, status: "passed" },
            { activity_id: 28, status: "open" }, 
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
        <h1>Lesson 5: Flexbox Basics</h1>
        <h3><Link to="/lessons_panel/panel3/theory">Powrót do panelu lekcji</Link></h3>

        <section className={styles.theorySection}>
          <h2>Flexbox Basics</h2>
          <p>
            Flexbox to zaawansowany model układu w CSS, który ułatwia wyrównywanie i rozmieszczanie elementów w kontenerze,
            nawet jeśli ich rozmiar jest dynamiczny lub nieznany. 
            Możesz łatwo kontrolować osiowanie (przekładanie wierszy i kolumn) oraz rozmieszczanie elementów na osi głównej lub poprzecznej.
          </p>
          <ul>
            <li><strong>display: flex;</strong> - aktywuje Flexbox dla danego kontenera.</li>
            <li><strong>justify-content</strong> - kontroluje rozmieszczenie elementów na osi głównej.</li>
            <li><strong>align-items</strong> - kontroluje wyrównanie elementów na osi poprzecznej.</li>
          </ul>
        </section>

        <section className={styles.liveActionSection}>
          <h2>Live Action Example</h2>
          <div className={styles.liveActionContainer}>
            <div className={styles.editor}>
              <h3>HTML Code</h3>
              <textarea value={htmlCode} onChange={handleHtmlChange} className={styles.textarea}></textarea>

              <h3>CSS Code</h3>
              <textarea value={cssCode} onChange={handleCssChange} className={styles.textarea}></textarea>
            </div>

            <div className={styles.preview}>
              <h3>Preview</h3>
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

export default Lesson5;
