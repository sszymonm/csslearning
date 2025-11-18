import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import MainLayout from "../layout/MainLayout";
import styles from "./Login.module.css";

function Login() {
  const [formData, setFormData] = useState({
    nazwa: "",
    haslo: "",
  });

  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/login", formData, {
        withCredentials: true,
      });

      setMessage(response.data.message || "Zalogowano pomyślnie!");
      navigate("/");
    } catch (error) {
      console.error("Błąd podczas logowania:", error);
      setMessage("Nie udało się zalogować. Sprawdź swoje dane i spróbuj ponownie.");
    }
  };

  return (
    <MainLayout>
      <div className={styles.container}>
        <div className={styles.formContainer}>
          <h1 className={styles.title}>Logowanie</h1>
          {message && <p className={styles.message}>{message}</p>}
          <form onSubmit={handleSubmit}>
            <div>
              <label className={styles.label}>
                Nazwa użytkownika:
                <input
                  type="text"
                  name="nazwa"
                  className={styles.input}
                  value={formData.nazwa}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>
            <div>
              <label className={styles.label}>
                Hasło:
                <input
                  type="password"
                  name="haslo"
                  className={styles.input}
                  value={formData.haslo}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>
            <button type="submit" className={styles.button}>
              Zaloguj się
            </button>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}

export default Login;
