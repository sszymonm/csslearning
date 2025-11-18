import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import MainLayout from "../../../layout/MainLayout";
import styles from "./ChangeLayout.module.css"; 

function ChangeLayout() {
  const defaultNavbarColor = "#007bff"; 
  const defaultFooterColor = "#343a40"; 

  const [navbarColor, setNavbarColor] = useState(localStorage.getItem("navbarColor") || defaultNavbarColor);
  const [footerColor, setFooterColor] = useState(localStorage.getItem("footerColor") || defaultFooterColor);

  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.style.setProperty("--navbar-color", navbarColor);
    document.documentElement.style.setProperty("--footer-color", footerColor);
  }, [navbarColor, footerColor]);

  const handleApply = () => {
    localStorage.setItem("navbarColor", navbarColor);
    localStorage.setItem("footerColor", footerColor);

    navigate("/profile");
  };

  const handleReset = () => {
    setNavbarColor(defaultNavbarColor);
    setFooterColor(defaultFooterColor);
  };

  return (
    <MainLayout>
      <div className={styles.changeLayoutContainer}>
        <h1 className={styles.title}>Zmiana kolorów</h1>
        <p className={styles.subtitle}>Wybierz kolory dla nawigacji i stopki strony:</p>

        <div className={styles.colorPickerSection}>
          <div className={styles.colorPicker}>
            <label>Kolor paska nawigacji: </label>
            <input
              type="color"
              value={navbarColor}
              onChange={(e) => setNavbarColor(e.target.value)}
            />
          </div>

          <div className={styles.colorPicker}>
            <label>Kolor stopki: </label>
            <input
              type="color"
              value={footerColor}
              onChange={(e) => setFooterColor(e.target.value)}
            />
          </div>
        </div>

        <div className={styles.buttonSection}>
          <button onClick={handleApply} className={styles.applyButton}>
            Zastosuj
          </button>
          <button onClick={handleReset} className={styles.resetButton}>
            Reset
          </button>
        </div>

        <Link to="/profile" className={styles.backLink}>
          Powrót do profilu użytkownika
        </Link>
      </div>
    </MainLayout>
  );
}

export default ChangeLayout;
