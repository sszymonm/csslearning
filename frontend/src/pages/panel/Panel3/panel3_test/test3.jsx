import { useEffect, useState } from "react";
import axios from "axios";
import MainLayout from "../../../../layout/MainLayout";
import { useNavigate } from "react-router-dom";

function Test3() {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState(null);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserAndStatus = async () => {
      try {
        const userResponse = await axios.get("http://localhost:5000/session-user", {
          withCredentials: true,
        });
        setUser(userResponse.data);

        const statusResponse = await axios.get("http://localhost:5000/api/progress/status", {
          params: { activity_id: 38 }, 
          withCredentials: true,
        });

        if (statusResponse.data.status !== "passed") {
          navigate("/panel3/brak-zasobu"); 
        }
      } catch (error) {
        console.error(
          "Błąd podczas pobierania danych użytkownika lub statusu ćwiczenia:",
          error
        );
        navigate("/panel3/brak-zasobu");
      }
    };

    const fetchQuestions = async () => {
      try {
        const response = await axios.get("http://localhost:5000/questions", {
          params: { id_testu: 3 }, 
          withCredentials: true,
        });
        setQuestions(response.data);
      } catch (error) {
        console.error("Błąd podczas pobierania pytań:", error);
      }
    };

    fetchUserAndStatus();
    fetchQuestions();
  }, [navigate]);

  const handleAnswerChange = (questionId, selectedOption) => {
    setAnswers((prev) => ({ ...prev, [questionId]: selectedOption }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const calculatedResults = questions.map((question) => {
      const userAnswer = answers[question.id];
      const isCorrect = userAnswer === question.answer;
      return {
        ...question,
        userAnswer,
        isCorrect,
      };
    });

    setResults(calculatedResults);

    const correctAnswersCount = calculatedResults.filter((result) => result.isCorrect).length;
    const score = (correctAnswersCount / questions.length) * 100;

    if (score >= 50) {
      try {
        const response = await axios.post(
          "http://localhost:5000/api/progress",
          {
            updates: [
              { activity_id: 39, status: "passed" }, 
              { activity_id: 40, status: "open" }, 
            ],
          },
          { withCredentials: true }
        );

        if (response.status === 200) {
          await axios.post(
            "http://localhost:5000/api/badges",
            {
              userId: user.user.id_user, 
              badgeId: 11, 
            },
            { withCredentials: true }
          );

          alert(
            `Gratulacje! Test zaliczony z wynikiem ${score}%. Kolejna aktywność została odblokowana, a odznaka za ukończenie bloku 3 została przyznana!`
          );
        } else {
          alert("Wystąpił problem podczas odblokowywania kolejnej aktywności.");
        }
      } catch (error) {
        console.error(
          "Błąd podczas aktualizacji statusu aktywności lub przyznawania odznaki:",
          error
        );
        alert(
          "Wystąpił problem podczas odblokowywania kolejnej aktywności lub przyznawania odznaki."
        );
      }
    } else {
      alert(`Niestety, wynik ${score}% jest zbyt niski. Spróbuj ponownie.`);
    }
  };

  return (
    <MainLayout>
      <div>
        <h1>Test końcowy etapu 3</h1>
        {user && <p>Witaj, {user.user.nazwa}! Powodzenia w teście.</p>}
        {questions.length > 0 ? (
          <form onSubmit={handleSubmit}>
            {questions.map((question) => (
              <div
                key={question.id}
                style={{
                  marginBottom: "20px",
                  color:
                    results && results.find((res) => res.id === question.id)?.isCorrect === false
                      ? "red"
                      : results && answers[question.id] === question.answer
                      ? "green"
                      : "black",
                }}
              >
                <h3>{question.tresc}</h3>
                <div>
                  <label>
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value="a"
                      onChange={() => handleAnswerChange(question.id, "a")}
                      disabled={!!results}
                    />
                    {question.a}
                  </label>
                </div>
                <div>
                  <label>
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value="b"
                      onChange={() => handleAnswerChange(question.id, "b")}
                      disabled={!!results}
                    />
                    {question.b}
                  </label>
                </div>
                <div>
                  <label>
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value="c"
                      onChange={() => handleAnswerChange(question.id, "c")}
                      disabled={!!results}
                    />
                    {question.c}
                  </label>
                </div>
                <div>
                  <label>
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value="d"
                      onChange={() => handleAnswerChange(question.id, "d")}
                      disabled={!!results}
                    />
                    {question.d}
                  </label>
                </div>
                {results &&
                  !results.find((res) => res.id === question.id)?.isCorrect && (
                    <div style={{ color: "green" }}>
                      Prawidłowa odpowiedź: {question[question.answer]}
                    </div>
                  )}
              </div>
            ))}
          <button type="submit" className="transparentButton" disabled={!!results}>
            Zakończ Test
          </button>
          </form>
        ) : (
          <p>Ładowanie pytań...</p>
        )}
      </div>
    </MainLayout>
  );
}

export default Test3;
