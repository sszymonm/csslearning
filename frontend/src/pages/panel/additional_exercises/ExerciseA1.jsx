import MainLayout from "../../../layout/MainLayout"
import style from "../Exercise.module.css";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

function ExerciseA1() {
  const [taskStyle, setTaskStyle] = useState({});
  const [feedback, setFeedback] = useState("");
  const [isExerciseCompleted, setIsExerciseCompleted] = useState(false);

  const correctAnswers = [
    "text-align:left;color:red;",
    "color:red;text-align:left;",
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
          params: { id_exercise: 1 }, 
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
    const styleString = document.getElementById("test1").value;
    setTaskStyle(convertToStyleObject(styleString));
  };

  const checkAnswer = async () => {
    const userInput = document.getElementById("test1").value.replace(/\s/g, "");

    const isCorrect = correctAnswers.some(
      (answer) => userInput === answer.replace(/\s/g, "")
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
          throw new Error("Brak id_user w sesji.");
        }
        const response = await axios.post(
          "http://localhost:5000/api/minigame-progress",
          {
            id_exercise: 1,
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
    document.getElementById("test1").value = ""; 
    setFeedback("");
  };

  return (
    <MainLayout>
      <div className={style.exerciseContainer}>
        <h1>Minigra: Ćwiczenie 1</h1>
        <h3>
          <Link to="/profile/panel" className={style.backLink}>
            Powrót do Minigry
          </Link>
        </h3>
        <div className={style.taskDescription}>
          <p>Ustaw paragraf po lewej stronie i ustaw kolor jego czcionki na zielony</p>
        </div>
        <div className={style.visualization}>
          <p style={taskStyle}>Lorem ipsum</p>
        </div>
        <div className={style.codeEditor}>
          <span className={style.staticText}>p &#123;</span>
          <textarea
            id="test1"
            className={style.codeArea}
            placeholder="padding:5px;"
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

export default ExerciseA1;
