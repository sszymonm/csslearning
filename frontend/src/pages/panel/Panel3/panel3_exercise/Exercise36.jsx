import MainLayout from "../../../../layout/MainLayout";
import style from "../../Exercise.module.css";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

function Exercise36() {
  const [taskStyles, setTaskStyles] = useState({
    box1: {},
    box2: {},
    box3: {},
  });
  const [feedback, setFeedback] = useState("");
  const [isExerciseCompleted, setIsExerciseCompleted] = useState(false);
  const navigate = useNavigate();

  const correctAnswers = [
    "box-shadow:5px5px10pxrgba(0,0,0,0.5);",
    "box-shadow:10px10px15pxrgba(0,0,255,0.5);",
    "box-shadow:-5px-5px20pxrgba(255,0,0,0.7);",
  ];

  useEffect(() => {
    const fetchExerciseStatus = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/progress/status", {
          params: { activity_id: 34 }, 
          withCredentials: true,
        });

        const exerciseStatus = response.data.status;

        if (exerciseStatus === "closed") {
          navigate("/panel3/brak-zasobu");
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

  const stylize = (box) => {
    const styleString = document.getElementById(`test-${box}`).value;
    setTaskStyles((prev) => ({
      ...prev,
      [box]: convertToStyleObject(styleString),
    }));
  };

  const checkAnswer = async () => {
    const userInputs = [
      document.getElementById("test-box1").value.replace(/\s/g, ""),
      document.getElementById("test-box2").value.replace(/\s/g, ""),
      document.getElementById("test-box3").value.replace(/\s/g, ""),
    ];
  
    const isCorrect = correctAnswers.every((answer, index) =>
      userInputs[index].includes(answer.replace(/\s/g, ""))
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

        const progressResponse = await axios.post(
          "http://localhost:5000/api/progress",
          {
            updates: [
              { activity_id: 34, status: "passed" }, 
              { activity_id: 35, status: "open" }, 
            ],
          },
          { withCredentials: true }
        );
  
        if (progressResponse.status === 200) {
          setIsExerciseCompleted(true);

          const logResponse = await axios.post(
            "http://localhost:5000/api/exercise-logs",
            {
              userId: userId,
              activityId: 34, 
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
    setTaskStyles({ box1: {}, box2: {}, box3: {} });
    document.getElementById("test-box1").value = "";
    document.getElementById("test-box2").value = "";
    document.getElementById("test-box3").value = "";
    setFeedback("");
  };

  return (
    <MainLayout>
      <div className={style.exerciseContainer}>
        <h1>Exercise3.6</h1>
        <h3>
          <Link to="/lessons_panel/panel3/exercise_panel" className={style.backLink}>
            Panel ćwiczeń
          </Link>
        </h3>
        <div className={style.taskDescription}>
          <p>
            Użyj <code>box-shadow</code>, aby dodać różne cienie do poniższych trzech pudełek:
            <ul>
              <li>Box 1: <code>box-shadow: 5px 5px 10px rgba(0, 0, 0, 0.5);</code></li>
              <li>Box 2: <code>box-shadow: 10px 10px 15px rgba(0, 0, 255, 0.5);</code></li>
              <li>Box 3: <code>box-shadow: -5px -5px 20px rgba(255, 0, 0, 0.7);</code></li>
            </ul>
          </p>
        </div>
        <div className={style.visualization}>
          <div style={{ ...taskStyles.box1, width: "100px", height: "100px", marginBottom: "10px", border: "1px solid black" }}>
            Box 1
          </div>
          <div style={{ ...taskStyles.box2, width: "100px", height: "100px", marginBottom: "10px", border: "1px solid black" }}>
            Box 2
          </div>
          <div style={{ ...taskStyles.box3, width: "100px", height: "100px", border: "1px solid black" }}>
            Box 3
          </div>
        </div>
        <div className={style.codeEditor}>
          <span className={style.staticText}>.box1 &#123;</span>
          <textarea
            id="test-box1"
            className={style.codeArea}
            placeholder=""
            onChange={() => stylize("box1")}
            disabled={isExerciseCompleted}
          ></textarea>
          <span className={style.staticText}>&#125;</span>
          <br />
          <span className={style.staticText}>.box2 &#123;</span>
          <textarea
            id="test-box2"
            className={style.codeArea}
            placeholder=""
            onChange={() => stylize("box2")}
            disabled={isExerciseCompleted}
          ></textarea>
          <span className={style.staticText}>&#125;</span>
          <br />
          <span className={style.staticText}>.box3 &#123;</span>
          <textarea
            id="test-box3"
            className={style.codeArea}
            placeholder=""
            onChange={() => stylize("box3")}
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

export default Exercise36;
