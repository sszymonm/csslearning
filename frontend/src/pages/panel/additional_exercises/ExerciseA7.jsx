import MainLayout from "../../../layout/MainLayout";
import style from "../Exercise.module.css";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

function ExerciseA7() {
  const [taskStyle, setTaskStyle] = useState({});
  const [feedback, setFeedback] = useState("");
  const [isExerciseCompleted, setIsExerciseCompleted] = useState(false);

  const correctAnswers = [
    "width:150px;height:150px;border:4pxdashedblue;",
    "height:150px;width:150px;border:4pxdashedblue;",
    "border:4pxdashedblue;width:150px;height:150px;",
  ];

  useEffect(() => {
    const fetchSessionAndExerciseStatus = async () => {
      try {
        const sessionResponse = await axios.get("http://localhost:5000/session-user", {
          withCredentials: true,
        });

        if (!sessionResponse.data.user) {
          console.error("Nie zalogowano użytkownika.");
          return; 
        }
        const response = await axios.get("http://localhost:5000/api/minigame-exercise-status", {
          params: { id_exercise: 7 }, 
          withCredentials: true,
        });

        const exerciseStatus = response.data.status;

        if (exerciseStatus === "passed") {
          setIsExerciseCompleted(true); 
        }
      } catch (error) {
        console.error("Błąd podczas sprawdzania sesji lub statusu ćwiczenia:", error);
      }
    };

    fetchSessionAndExerciseStatus();
  }, []);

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
    const styleString = document.getElementById("test7").value;
    setTaskStyle(convertToStyleObject(styleString));
  };

  const checkAnswer = async () => {
    const userInput = document.getElementById("test7").value.replace(/\s/g, "");

    const isCorrect = correctAnswers.some(
      (answer) => userInput === answer.replace(/\s/g, "")
    );

    if (isCorrect) {
      setFeedback("Poprawna odpowiedź!");
      try {
        // Pobierz id_user z sesji
        const { data: sessionData } = await axios.get(
          "http://localhost:5000/session-user",
          { withCredentials: true }
        );

        const userId = sessionData.user?.id_user;
        if (!userId) {
          throw new Error("Brak id_user w sesji.");
        }
        const response = await axios.post(
          "http://localhost:5000/api/minigame-progress",
          {
            id_exercise: 7,
            status: "passed",
          },
          { withCredentials: true }
        );

        if (response.status === 200) {
          setIsExerciseCompleted(true);
          alert("Ćwiczenie zakończone pomyślnie!");
        } else {
          alert("Wystąpił problem z aktualizacją statusu ćwiczenia.");
        }
      } catch (error) {
        console.error("Błąd podczas aktualizacji statusu ćwiczenia:", error);
        alert("Nie udało się zaktualizować statusu ćwiczenia.");
      }
    } else {
      setFeedback("Niepoprawna odpowiedź. Spróbuj ponownie.");
    }
  };

  const clearStyles = () => {
    setTaskStyle({});
    document.getElementById("test7").value = ""; 
    setFeedback("");
  };

  return (
    <MainLayout>
      <div className={style.exerciseContainer}>
        <h1>Minigra: Ćwiczenie 7</h1>
        <h3>
          <Link to="/profile/panel" className={style.backLink}>
            Powrót do Minigry
          </Link>
        </h3>
        <div className={style.taskDescription}>
          <p>
            Ustaw szerokość elementu na `150px`, wysokość na `150px`, oraz obramowanie na `4px dashed blue`.
          </p>
        </div>
        <div className={style.visualization}>
          <div style={{ ...taskStyle }}>
            <p>Przykładowy tekst</p>
          </div>
        </div>
        <div className={style.codeEditor}>
          <span className={style.staticText}>div &#123;</span>
          <textarea
            id="test7"
            className={style.codeArea}
            placeholder="width: 150px;"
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

export default ExerciseA7;
