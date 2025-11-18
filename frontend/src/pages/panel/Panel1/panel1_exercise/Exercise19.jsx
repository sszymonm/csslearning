import { useState, useEffect } from "react";
import MainLayout from "../../../../layout/MainLayout";
import style from "../../Exercise.module.css";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Exercise19() {
  const [taskStyle, setTaskStyle] = useState({});
  const [feedback, setFeedback] = useState("");
  const [isExerciseCompleted, setIsExerciseCompleted] = useState(false);
  const navigate = useNavigate();

  const correctAnswers = [
    "letter-spacing:2px;line-height:1.8;",
    "line-height:1.8;letter-spacing:2px;",
  ];

  const fetchExerciseStatus = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/progress/status", {
        params: { activity_id: 11 }, 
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
          throw new Error("Brak userId w sesji.");
        }
  
        const response = await axios.post(
          "http://localhost:5000/api/progress",
          {
            updates: [
              { activity_id: 11, status: "passed" }, 
              { activity_id: 12, status: "open" },  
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
              activityId: 11, 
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

  useEffect(() => {
    fetchExerciseStatus(); 
  }, []);

  return (
    <MainLayout>
      <div className={style.exerciseContainer}>
        <h1>Ćwiczenie 9 - Blok 1</h1>
        <h3>
          <Link to="/lessons_panel/panel1/exercise_panel" className={style.backLink}>
            Powrót do listy ćwiczeń
          </Link>
        </h3>
        <div className={style.taskDescription}>
          <p>Dodaj odstępy między literami (2 piksele) i liniami w akapicie. (1.8 piksela) </p>
        </div>
        <div className={style.visualization}>
          <p style={taskStyle} className={style.paragraph}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum id odio nec lacus interdum tincidunt. 
            Integer eget felis at lorem ultricies tincidunt. Suspendisse potenti. Proin eu magna at lorem vestibulum consequat. 
            Nulla facilisi. Etiam volutpat lectus ut venenatis efficitur. Donec dictum, magna non pulvinar posuere, augue magna pharetra eros, 
            sit amet tempor neque lorem id risus.
          </p>
        </div>
        <div className={style.codeEditor}>
          <span className={style.staticText}>p &#123;</span> 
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

export default Exercise19;
