import { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import MainLayout from "../layout/MainLayout";
import styles from "./ChatRequestForm.module.css";
import axios from "axios";
import { Link } from "react-router-dom";

const ChatRequestForm = () => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [blockNumber, setBlockNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!selectedDate || !blockNumber) {
      setMessage("Proszę wypełnić wszystkie wymagane pola.");
      return;
    }
  
    try {
      await axios.post("http://localhost:5000/api/chatrequests", {
        request_date: selectedDate.toISOString().split("T")[0],
        block_number: parseInt(blockNumber, 10) || 2, 
        additional_notes: notes.trim() || null,
        
      },
      
      { withCredentials: true });
  
      setMessage("Twoje zgłoszenie zostało wysłane. Oczekuj na informację e-mail od naszego zespołu!");

        setSelectedDate(null);
        setBlockNumber("");
        setNotes("");

    } catch (error) {
      console.error("Błąd podczas wysyłania zgłoszenia:", error);
      if (error.response?.data) {
        setMessage(`Błąd: ${error.response.data.message || "Wystąpił problem podczas wysyłania zgłoszenia."}`);
      } else {
        setMessage("Wystąpił problem podczas wysyłania zgłoszenia.");
      }
    }
  };
  

  return (
    <MainLayout>

        <Link to="/profile" className={styles.backLink}>
          Powrót do profilu użytkownika
        </Link>

      <div className={styles.formContainer}>
        <h1>Zgłoszenie na chat z programistą</h1>
        <form onSubmit={handleSubmit} className={styles.chatForm}>
          <div className={styles.formGroup}>
            <label htmlFor="date">Wybierz datę:</label>
            <DatePicker
              selected={selectedDate}
              onChange={(date) => setSelectedDate(date)}
              dateFormat="dd.MM.yyyy"
              className={styles.datePicker}
              placeholderText="Wybierz datę"
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="block">Wybierz blok tematyczny:</label>
            <select
              id="block"
              value={blockNumber}
              onChange={(e) => setBlockNumber(e.target.value)}
              className={styles.selectField}
            >
              <option value="">-- Wybierz blok --</option>
              <option value="1">Blok 1: Fundamenty stylowania</option>
              <option value="2">Blok 2: Pozycjonowanie elementów</option>
              <option value="3">Blok 3: Animacje i cieniowanie</option>
              <option value="4">Blok 4: Zaawansowany layout</option>
              <option value="5">Blok 5: Responsywność i media queries</option>
              <option value="6">Blok 6: Preprocesory i metodologia</option>
              <option value="7">Blok 7: Optymalizacja i dobre praktyki</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="notes">Dodatkowe uwagi:</label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={styles.textArea}
              placeholder="Wpisz swoje uwagi..."
            ></textarea>
          </div>
          <button type="submit" className={styles.submitButton}>
            Wyślij zgłoszenie
          </button>
        </form>
        {message && <p className={styles.message}>{message}</p>}
      </div>
    </MainLayout>
  );
};

export default ChatRequestForm;
