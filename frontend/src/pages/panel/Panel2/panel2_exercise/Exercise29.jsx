import MainLayout from "../../../../layout/MainLayout";
import style from "../../Exercise.module.css";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

function Exercise29() {
  const [taskStyle, setTaskStyle] = useState({});
  const [feedback, setFeedback] = useState("");
  const [isExerciseCompleted, setIsExerciseCompleted] = useState(false);
  const navigate = useNavigate();

  const correctAnswers = [
    "display:grid;",
    "grid-template-rows:repeat(2,1fr);",
    "grid-template-columns:repeat(3,1fr);",
  ];

  useEffect(() => {
    const fetchExerciseStatus = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/progress/status", {
          params: { activity_id: 24 }, 
          withCredentials: true,
        });

        const exerciseStatus = response.data.status;

        if (exerciseStatus === "closed") {
          navigate("/panel1/brak-zasobu"); 
        } else if (exerciseStatus === "passed") {
          setIsExerciseCompleted(true); 
        }
      } catch (error) {
        console.error("Błąd podczas pobierania statusu ćwiczenia:", error);
        alert("Nie udało się sprawdzić dostępu do zasobu.");
      }
    };

    fetchExerciseStatus();
  }, [navigate]);

  const convertToStyleObject = (styleString) => {
    return styleString.split(";").reduce((acc, rule) => {
      const [property, value] = rule.split(":").map((item) => item.trim());
      if (property && value) {
        const camelCasedProperty = property.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
        acc[camelCasedProperty] = value;
      }
      return acc;
    }, {});
  };

  const stylize = () => {
    const styleString = document.getElementById("test1").value;
    setTaskStyle(convertToStyleObject(styleString));
  };

  const checkAnswer = async () => {
    const userInput = document.getElementById("test1").value.replace(/\s/g, "");
  
    const isCorrect = correctAnswers.every((answer) =>
      userInput.includes(answer.replace(/\s/g, ""))
    );
  
    if (isCorrect) {
      setFeedback("Poprawna odpowiedź!");
      try {
        const { data: sessionData } = await axios.get(
          "http://localhost:5000/session-user",
          { withCredentials: true }
        );
  
        const userId = sessionData.user?.id_user; 
        if (!userId) {
          throw new Error("Brak userId w sesji.");
        }

        const response = await axios.post(
          "http://localhost:5000/api/progress",
          {
            updates: [
              { activity_id: 24, status: "passed" }, 
              { activity_id: 25, status: "open" }, 
            ],
          },
          { withCredentials: true }
        );
  
        if (response.status === 200) {
          setIsExerciseCompleted(true);

          const logResponse = await axios.post(
            "http://localhost:5000/api/exercise-logs",
            {
              userId: userId,
              activityId: 24, 
              dateCompleted: new Date().toISOString().split("T")[0], 
            },
            { withCredentials: true }
          );
  
          if (logResponse.status === 200) {
            console.log("Wpis dodany do `exercise_logs`.");
          } else {
            console.error("Wystąpił problem z dodaniem wpisu do `exercise_logs`.");
          }
  
          alert("Ćwiczenie zakończone pomyślnie, a następne zostało odblokowane!");
        } else {
          alert("Wystąpił problem z aktualizacją statusu ćwiczenia.");
        }
      } catch (error) {
        console.error(
          "Błąd podczas aktualizacji statusu ćwiczenia lub dodawania wpisu do `exercise_logs`:",
          error
        );
        alert(
          "Nie udało się zaktualizować statusu ćwiczenia ani dodać wpisu do `exercise_logs`."
        );
      }
    } else {
      setFeedback("Niepoprawna odpowiedź. Spróbuj ponownie.");
    }
  };
  

  const clearStyles = () => {
    setTaskStyle({});
    document.getElementById("test1").value = ""; 
    setFeedback("");
  };

  return (
    <MainLayout>
      <div className={style.exerciseContainer}>
        <h1>Ćwiczenie 9 - Blok 2</h1>
        <h3>
          <Link to="/lessons_panel/panel2/exercise_panel" className={style.backLink}>
            Panel ćwiczeń
          </Link>
        </h3>
        <div className={style.taskDescription}>
          <p>
            Użyj <code>grid</code>, aby podzielić kontener na dwa rzędy i trzy kolumny.
          </p>
        </div>
        <div className={style.visualization}>
          <div style={{ ...taskStyle, height: "150px" }} className={style.gridContainer}>
            <div className={style.gridItem}>1</div>
            <div className={style.gridItem}>2</div>
            <div className={style.gridItem}>3</div>
            <div className={style.gridItem}>4</div>
            <div className={style.gridItem}>5</div>
            <div className={style.gridItem}>6</div>
          </div>
        </div>
        <div className={style.codeEditor}>
          <span className={style.staticText}>.container &#123;</span>
          <textarea
            id="test1"
            className={style.codeArea}
            placeholder=""
            onChange={stylize}
            disabled={isExerciseCompleted}
          ></textarea>
          <span className={style.staticText}>&#125;</span>
        </div>
        <br />
        <button
          onClick={checkAnswer}
          className={style.button}
          disabled={isExerciseCompleted}
        >
          {isExerciseCompleted ? "Ćwiczenie ukończone" : "Sprawdź rozwiązanie"}
        </button>
        <button onClick={clearStyles} className={style.button} disabled={isExerciseCompleted}>
          Wyczyść style
        </button>
        <br />
        <p className={style.feedback}>{feedback}</p>
      </div>
    </MainLayout>
  );
}

export default Exercise29;
