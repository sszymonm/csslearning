import { useState } from "react";
import { useNavigate } from "react-router-dom"; 
import axios from "axios";
import MainLayout from "../layout/MainLayout";
import styles from "./Register.module.css";

function Register() {
  const [formData, setFormData] = useState({
    nazwa: "",
    email: "",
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
      const checkEmailResponse = await axios.post(
        "http://localhost:5000/check-email",
        { email: formData.email }
      );
      if (!checkEmailResponse.data.available) {
        setMessage("Podany e-mail jest już zajęty.");
        return;
      }

      const response = await axios.post("http://localhost:5000/register", formData);
      setMessage(response.data.message || "Rejestracja zakończona sukcesem!");
      setFormData({ nazwa: "", email: "", haslo: "" });

      setTimeout(() => {
        navigate("/login"); 
      }, 2000); 
    } catch (error) {
      console.error("Błąd podczas rejestracji:", error);
      setMessage("Wystąpił błąd podczas rejestracji. Spróbuj ponownie.");
    }
  };

  return (
    <MainLayout>
      <div className={styles.container}>
        <div className={styles.formContainer}>
          <h1 className={styles.title}>Rejestracja</h1>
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
                Email:
                <input
                  type="email"
                  name="email"
                  className={styles.input}
                  value={formData.email}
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
              Zarejestruj się
            </button>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}

export default Register;
