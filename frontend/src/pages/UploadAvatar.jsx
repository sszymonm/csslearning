import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import styles from "./UploadAvatar.module.css";

const UploadAvatar = () => {
  const [avatar, setAvatar] = useState(null);
  const [message, setMessage] = useState("");
  const [user, setUser] = useState(null);

  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await axios.get("http://localhost:5000/session-user", {
          withCredentials: true,
        });
        if (response.data?.user) {
          setUser(response.data.user);
        } else {
          setMessage("Nie udało się pobrać danych użytkownika.");
        }
      } catch (error) {
        console.error("Błąd podczas pobierania danych użytkownika:", error);
        setMessage("Błąd podczas pobierania danych użytkownika.");
      }
    };

    fetchUserData();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      setMessage("Wybrano plik: " + file.name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!avatar) {
      setMessage("Proszę wybrać plik do przesłania.");
      return;
    }

    if (!user?.nazwa) {
      setMessage("Brak nazwy użytkownika. Proszę się zalogować ponownie.");
      return;
    }

    const formData = new FormData();
    formData.append("avatar", avatar);
    formData.append("nazwa", user.nazwa);

    try {
      const response = await axios.post("http://localhost:5000/api/upload-avatar", formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage(response.data.message || "Avatar został przesłany pomyślnie!");
      setUser((prevUser) => ({ ...prevUser, avatar: response.data.avatar }));
    } catch (error) {
      setMessage("Wystąpił błąd podczas przesyłania avatara.");
      console.error("Błąd przesyłania:", error.response?.data?.message || error.message);
    }
  };

  const handleDeleteAvatar = async () => {
    if (!user?.nazwa) {
      setMessage("Brak nazwy użytkownika. Proszę się zalogować ponownie.");
      return;
    }

    try {
      const response = await axios.delete("http://localhost:5000/api/delete-avatar", {
        withCredentials: true,
        data: { nazwa: user.nazwa },
      });

      setMessage(response.data.message || "Avatar został usunięty pomyślnie!");
      setUser((prevUser) => ({ ...prevUser, avatar: null }));
    } catch (error) {
      setMessage("Wystąpił błąd podczas usuwania avatara.");
      console.error("Błąd usuwania:", error.response?.data?.message || error.message);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      setAvatar(file);
      setMessage("Wgrano plik: " + file.name);
      e.dataTransfer.clearData();
    }
  };

  return (
    <MainLayout>
      <div className={styles.uploadContainer}>
        <h2>Prześlij nowy avatar</h2>
        {user ? (
          <>
            <img
              src={user.avatar ? `http://localhost:5000/${user.avatar}` : "/profile.jpg"}
              alt="Avatar"
              className={styles.profileImage}
            />
            <form onSubmit={handleSubmit} className={styles.uploadForm}>
              <label
                htmlFor="avatarFile"
                className={`${styles.fileInputLabel} ${isDragging ? styles.dragging : ""}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                Przeciągnij obrazek tutaj lub kliknij, aby wybrać
              </label>

              <input
                id="avatarFile"
                type="file"
                onChange={handleFileChange}
                accept="image/*"
                className={styles.fileInput}
              />

              <button type="submit" className={styles.submitButton}>
                Prześlij
              </button>
            </form>
            {user.avatar && (
              <button onClick={handleDeleteAvatar} className={styles.deleteButton}>
                Usuń avatar
              </button>
            )}
          </>
        ) : (
          <p className={styles.errorMessage}>Nie udało się załadować danych użytkownika.</p>
        )}
        <br></br>
        {message && <p className={styles.message}>{message}</p>}
        <Link to="/profile" className={styles.backLink}>
          Powrót do profilu
        </Link>
      </div>
    </MainLayout>
  );
};

export default UploadAvatar;
