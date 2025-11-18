const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const dotenv = require('dotenv');
const morgan = require('morgan');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const multer = require('multer');
const path = require('path');
const fs = require("fs");


dotenv.config();

const app = express();

app.use(cors({
  origin: 'http://localhost:5173', 
  credentials: true, 
}));
app.use(express.json());
app.use(morgan('dev'));

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

pool.getConnection((err, connection) => {
  if (err) {
    console.error('Błąd połączenia z bazą danych:', err);
    process.exit(1);
  } else {
    console.log('Połączono z bazą danych MySQL');
    connection.release();
  }
});

const sessionStore = new MySQLStore({}, pool.promise());
app.use(
  session({
    key: 'user_session',
    secret: 'superSecretKey',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true, 
      secure: false, 
      maxAge: 1000 * 60 * 60 * 24, 
      sameSite: "lax",
    },
  })
);

app.get('/', (req, res) => {
  res.send('API działa!');
});

app.get('/questions', async (req, res) => {
  const { id_testu } = req.query; 
  if (!id_testu) {
    return res.status(400).json({ error: 'Brak id_testu w zapytaniu.' });
  }

  const sql = `
    SELECT id, tresc, a, b, c, d, answer 
    FROM exam_questions 
    WHERE id_testu = ?
    ORDER BY RAND() 
    LIMIT 10
  `;

  try {
    const [rows] = await pool.promise().query(sql, [id_testu]);
    if (rows.length === 0) {
      return res.status(404).json({ error: `Brak pytań dla id_testu ${id_testu}.` });
    }
    res.json(rows);
  } catch (err) {
    console.error('Błąd podczas pobierania pytań:', err);
    res.status(500).json({ error: 'Błąd serwera podczas pobierania pytań.' });
  }
});


app.post('/register', async (req, res) => {
  const { nazwa, email, haslo } = req.body;

  if (!nazwa || !email || !haslo) {
    return res.status(400).json({ error: 'Wszystkie pola są wymagane.' });
  }

  const insertUserSql = 'INSERT INTO users (nazwa, email, haslo, data_zalozenia_konta) VALUES (?, ?, ?, NOW())';
  const insertProgressSql = 'INSERT INTO progress (user_id, activity_id, status) VALUES ?';
  const insertUserBadgesSql = 'INSERT INTO user_badges (user_id, badge_id, status) VALUES ?';
  const insertUserMinigamesSql = 'INSERT INTO user_minigames_exercises (id_exercise, id_user, status) VALUES ?';
  const insertLeagueSql = 'INSERT INTO user_persistence_league (user_id, league, avg_exercises_per_day, last_updated) VALUES (?, ?, ?, NOW())';


  try {
    const [userResult] = await pool.promise().query(insertUserSql, [nazwa, email, haslo]);
    const userId = userResult.insertId;

    const progressValues = [];
    for (let activityId = 1; activityId <= 39; activityId++) {
      const status = activityId === 1 ? 'open' : 'closed';
      progressValues.push([userId, activityId, status]);
    }

    const [badges] = await pool.promise().query('SELECT id FROM badges'); 
    const userBadgesValues = badges.map((badge) => [userId, badge.id, 0]);

    const [minigames] = await pool.promise().query('SELECT id_exercise FROM minigames_exercises');
    const userMinigamesValues = minigames.map((minigame) => [minigame.id_exercise, userId, 'notpassed']);

    const league = 'Brązowa';
    const avgExercisesPerDay = 0;

    await pool.promise().query(insertProgressSql, [progressValues]);
    await pool.promise().query(insertUserBadgesSql, [userBadgesValues]);
    await pool.promise().query(insertUserMinigamesSql, [userMinigamesValues]);
    await pool.promise().query(insertLeagueSql, [userId, league, avgExercisesPerDay]);


    res.status(201).json({ message: 'Użytkownik został poprawnie zarejestrowany, zaraz powinno nastąpić przekierowanie do strony logowania' });
  } catch (err) {
    console.error('Błąd podczas rejestracji użytkownika:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ error: 'Użytkownik jest już w systemie' });
    } else {
      res.status(500).json({ error: 'Błąd serwera' });
    }
  }
});

app.get('/ranking', async (req, res) => {
  const sql = `
    SELECT 
        u.id_user,
        u.nazwa,
        COUNT(p.id) AS passed_count
    FROM 
        users u
    LEFT JOIN 
        progress p 
    ON 
        u.id_user = p.user_id
    WHERE 
        p.status = 'passed'
    GROUP BY 
        u.id_user, u.nazwa
    ORDER BY 
        passed_count DESC;
  `;

  try {
    const [rows] = await pool.promise().query(sql);
    res.status(200).json(rows); 
  } catch (err) {
    console.error('Błąd podczas pobierania rankingu:', err);
    res.status(500).json({ error: 'Błąd serwera podczas pobierania rankingu.' });
  }
});

app.get('/api/activity-distribution', async (req, res) => {
  const userId = req.query.userId;
  const sqlUser = `
    SELECT
      SUM(CASE WHEN activity_id <= 13 THEN 1 ELSE 0 END) AS basics,
      SUM(CASE WHEN activity_id > 13 AND activity_id <= 26 THEN 1 ELSE 0 END) AS positioning,
      SUM(CASE WHEN activity_id > 26 THEN 1 ELSE 0 END) AS animations
    FROM progress
    WHERE user_id = ? AND status = 'passed'
  `;
  const sqlAverage = `
    SELECT
      AVG(CASE WHEN activity_id <= 13 THEN 1 ELSE 0 END) AS basics,
      AVG(CASE WHEN activity_id > 13 AND activity_id <= 26 THEN 1 ELSE 0 END) AS positioning,
      AVG(CASE WHEN activity_id > 26 THEN 1 ELSE 0 END) AS animations
    FROM progress
    WHERE status = 'passed'
  `;

  try {
    const [userStats] = await pool.promise().query(sqlUser, [userId]);
    const [averageStats] = await pool.promise().query(sqlAverage);

    res.json({
      user: userStats[0],
      average: averageStats[0],
    });
  } catch (err) {
    console.error('Błąd podczas pobierania danych aktywności:', err);
    res.status(500).json({ error: 'Błąd serwera podczas pobierania danych aktywności.' });
  }
});

app.get('/progress-data', async (req, res) => {
  try {
    const userId = req.query.userId; 

    if (!userId) {
      return res.status(400).json({ error: 'Brakuje identyfikatora użytkownika.' });
    }

    const userProgressQuery = `
      SELECT
        SUM(CASE WHEN activity_id BETWEEN 1 AND 13 AND status = 'passed' THEN 1 ELSE 0 END) AS podstawy,
        SUM(CASE WHEN activity_id BETWEEN 14 AND 26 AND status = 'passed' THEN 1 ELSE 0 END) AS pozycjonowanie,
        SUM(CASE WHEN activity_id BETWEEN 27 AND 39 AND status = 'passed' THEN 1 ELSE 0 END) AS animacje
      FROM progress
      WHERE user_id = ?
    `;
    const [userProgress] = await pool.promise().query(userProgressQuery, [userId]);

    const averageProgressQuery = `
      SELECT
        AVG(CASE WHEN activity_id BETWEEN 1 AND 13 AND status = 'passed' THEN 1 ELSE 0 END) AS podstawy,
        AVG(CASE WHEN activity_id BETWEEN 14 AND 26 AND status = 'passed' THEN 1 ELSE 0 END) AS pozycjonowanie,
        AVG(CASE WHEN activity_id BETWEEN 27 AND 39 AND status = 'passed' THEN 1 ELSE 0 END) AS animacje
      FROM progress
    `;
    const [averageProgress] = await pool.promise().query(averageProgressQuery);

    res.json({
      userProgress: userProgress[0],
      averageProgress: averageProgress[0],
    });
  } catch (err) {
    console.error('Błąd podczas pobierania danych postępów:', err);
    res.status(500).json({ error: 'Błąd serwera podczas pobierania danych postępów.' });
  }
});


app.post('/login', async (req, res) => {
  const { nazwa, haslo } = req.body;

  if (!nazwa || !haslo) {
    return res.status(400).json({ error: 'Wszystkie pola są wymagane.' });
  }

  const sql = 'SELECT id_user, nazwa FROM users WHERE nazwa = ? AND haslo = ?';

  try {
    const [rows] = await pool.promise().query(sql, [nazwa, haslo]);

    if (rows.length > 0) {
      const user = rows[0];

      req.session.user_id = user.id_user;
      req.session.userId = user.id_user;
      req.session.username = user.nazwa;

      res.status(200).json({ message: 'Zalogowano pomyślnie', user });
    } else {
      res.status(401).json({ error: 'Nieprawidłowa nazwa użytkownika lub hasło' });
    }
  } catch (err) {
    console.error('Błąd podczas logowania użytkownika:', err);
    res.status(500).json({ error: 'Błąd serwera podczas logowania użytkownika.' });
  }
});


app.get('/users', async (req, res) => {
  const sql = 'SELECT id_user, nazwa, email FROM users';
  try {
    const [rows] = await pool.promise().query(sql);
    res.set('Cache-Control', 'no-store'); 
    res.status(200).json(rows);
  } catch (err) {
    console.error('Błąd podczas pobierania użytkowników:', err);
    res.status(500).json({ error: 'Błąd serwera podczas pobierania użytkowników.' });
  }
});

function authenticateToken(req, res, next) {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Brak tokena, dostępu zabroniono' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Token jest nieprawidłowy' });

    req.user = user; 
    next();
  });
}

app.get('/protected', authenticateToken, (req, res) => {
  res.json({ message: `Witaj ${req.user.nazwa}, masz dostęp do chronionych zasobów!` });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Coś poszło nie tak!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Serwer działa na porcie ${PORT}`);
});

app.post('/api/progress', async (req, res) => {
  if (!req.session.user_id) {
    return res.status(401).json({ error: 'Brak dostępu. Zaloguj się.' });
  }

  const { updates } = req.body; 
  if (!updates || !Array.isArray(updates)) {
    return res.status(400).json({ error: 'Nieprawidłowe dane.' });
  }

  try {
    const queries = updates.map(({ activity_id, status }) =>
      pool.promise().execute(
        `UPDATE progress SET status = ? WHERE user_id = ? AND activity_id = ?`,
        [status, req.session.user_id, activity_id]
      )
    );

    await Promise.all(queries); 

    res.status(200).json({ message: 'Progress updated successfully' });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Database error occurred' });
  }
});

app.get('/api/progress/status', async (req, res) => {
  if (!req.session.user_id) {
    return res.status(401).json({ error: 'Brak dostępu. Zaloguj się.' });
  }

  const { activity_id } = req.query;

  try {
    const [rows] = await pool.promise().query(
      'SELECT status FROM progress WHERE user_id = ? AND activity_id = ?',
      [req.session.user_id, activity_id]
    );

    if (rows.length > 0) {
      res.status(200).json({ status: rows[0].status });
    } else {
      res.status(404).json({ error: 'Brak danych o lekcji.' });
    }
  } catch (error) {
    console.error('Błąd bazy danych:', error);
    res.status(500).json({ error: 'Błąd serwera.' });
  }
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Coś poszło nie tak!' });
});

app.get('/session-user', async (req, res) => {
  if (!req.session.user_id) {
    return res.status(401).json({ error: 'Nie jesteś zalogowany.' });
  }

  try {
    const [rows] = await pool.promise().query(
      'SELECT email, ostatnie_logowanie, dni_logowan_z_rzedu, avatar FROM users WHERE id_user = ?',
      [req.session.user_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Nie znaleziono użytkownika.' });
    }

    const user = rows[0];

    res.status(200).json({
      user: {
        id_user: req.session.user_id,
        nazwa: req.session.username,
        email: user.email, 
        avatar: user.avatar,
        ostatnie_logowanie: user.ostatnie_logowanie,
        dni_logowan_z_rzedu: user.dni_logowan_z_rzedu,
      },
    });
  } catch (error) {
    console.error('Błąd podczas pobierania danych użytkownika:', error);
    res.status(500).json({ error: 'Błąd serwera podczas pobierania danych użytkownika.' });
  }
});

app.post("/api/test/submit", async (req, res) => {
  const { results } = req.body;
  const userId = req.session.user?.id;

  if (!userId) {
    return res.status(401).json({ error: "Nie jesteś zalogowany." });
  }

  try {
    for (const result of results) {
      const { questionId, isCorrect } = result;
      await pool.promise().query(
        "INSERT INTO test_results (user_id, question_id, is_correct) VALUES (?, ?, ?)",
        [userId, questionId, isCorrect ? 1 : 0]
      );
    }

    res.status(200).json({ message: "Wyniki zostały zapisane pomyślnie." });
  } catch (error) {
    console.error("Błąd podczas zapisywania wyników:", error);
    res.status(500).json({ error: "Wystąpił problem podczas zapisywania wyników." });
  }
});

app.get("/progress/all", async (req, res) => {
  console.log(req.session)
  console.log("Sesja użytkownika:", req.session);

  if (!req.session.user_id) {
    return res.status(401).json({ error: 'Nie jesteś zalogowany.' });
  }

  try {
    const [rows] = await pool.promise().query(
      "SELECT activity_id, status FROM progress WHERE user_id = ?",
      [req.session.user_id]
    );
    res.status(200).json(rows);
  } catch (error) {
    console.error("Błąd podczas pobierania statusów aktywności:", error);
    res.status(500).json({ error: "Wystąpił problem podczas pobierania statusów aktywności." });
  }
});

app.post('/check-email', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email jest wymagany.' });
  }

  try {
    const [rows] = await pool.promise().query(
      "SELECT COUNT(*) as count FROM users WHERE email = ?",
      [email]
    );
    const isAvailable = rows[0].count === 0;
    res.status(200).json({ available: isAvailable });
  } catch (error) {
    console.error("Błąd podczas sprawdzania emaila:", error);
    res.status(500).json({ error: "Błąd serwera podczas sprawdzania emaila." });
  }
});

app.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Błąd podczas wylogowania:", err);
      return res.status(500).json({ error: "Nie udało się wylogować." });
    }
    res.clearCookie("user_session"); 
    res.status(200).json({ message: "Wylogowano pomyślnie." });
  });
});

app.get('/api/exercises-completed', async (req, res) => {
  const userId = req.session.userId;
  try {
    const [rows] = await pool.promise().query(
      'SELECT activity_id FROM progress WHERE user_id = ? AND status = "passed"',
      [userId]
    );
    const completedActivities = rows.map(row => row.activity_id);
    res.json({ completed: completedActivities });
  } catch (error) {
    console.error("Błąd podczas pobierania ukończonych aktywności:", error);
    res.status(500).json({ error: "Błąd serwera" });
  }
});


app.get('/api/user-badges', async (req, res) => {
  const userId = req.session.userId;
  console.log("ID użytkownika z sesji:", userId); 
  try {
    const [rows] = await pool.promise().query(
      `SELECT badges.id, badges.name, COALESCE(user_badges.status, 0) AS status
       FROM badges
       LEFT JOIN user_badges 
       ON badges.id = user_badges.badge_id AND user_badges.user_id = ?`,
      [userId]
    );
    res.json(rows);
  } catch (error) {
    console.error("Błąd podczas pobierania odznak użytkownika:", error);
    res.status(500).json({ error: "Błąd serwera" });
  }
});


app.post('/api/update-login-status', async (req, res) => {
  const { userId, lastLogin, streak, badgeUpdates } = req.body;

  if (req.session.dailyUpdated) {
    console.log("Dzisiejsza aktualizacja już się odbyła.");
    return res.status(200).json({ message: "Dzisiejsza aktualizacja już została wykonana." });
  }

  try {
    await pool.promise().query(
      'UPDATE users SET ostatnie_logowanie = ?, dni_logowan_z_rzedu = ? WHERE id_user = ?',
      [lastLogin, streak, userId]
    );

    for (const badgeId of badgeUpdates) {
      const [existingBadge] = await pool.promise().query(
        'SELECT * FROM user_badges WHERE user_id = ? AND badge_id = ?',
        [userId, badgeId]
      );

      if (existingBadge.length > 0) {
        await pool.promise().query(
          'UPDATE user_badges SET status = 1 WHERE user_id = ? AND badge_id = ?',
          [userId, badgeId]
        );
      }
    }

    req.session.dailyUpdated = true; 

    res.status(200).json({ message: 'Status logowania zaktualizowany i odznaki przyznane.' });
  } catch (error) {
    console.error('Błąd podczas aktualizacji statusu logowania:', error);
    res.status(500).json({ error: 'Błąd serwera podczas aktualizacji statusu logowania.' });
  }
});


app.post('/api/badges', async (req, res) => {
  const { userId, badgeId } = req.body;

  try {
    const [existingBadge] = await pool.promise().query(
      'SELECT * FROM user_badges WHERE user_id = ? AND badge_id = ?',
      [userId, badgeId]
    );

    if (existingBadge.length > 0) {
      await pool.promise().query(
        'UPDATE user_badges SET status = 1 WHERE user_id = ? AND badge_id = ?',
        [userId, badgeId]
      );
      res.status(200).json({ message: 'Status odznaki został zaktualizowany.' });
    } else {
      await pool.promise().query(
        'INSERT INTO user_badges (user_id, badge_id, status) VALUES (?, ?, 1)', // 1 oznacza zdobyte
        [userId, badgeId]
      );
      res.status(200).json({ message: 'Odznaka została przyznana.' });
    }
  } catch (error) {
    console.error("Błąd podczas przyznawania odznaki:", error);
    res.status(500).json({ error: 'Błąd serwera podczas przyznawania odznaki.' });
  }
});

app.get('/api/exercises-daily-count', async (req, res) => {
  const userId = req.session.userId; 
  if (!userId) {
    return res.status(401).json({ error: 'Nie jesteś zalogowany.' });
  }

  try {
    const [rows] = await pool.promise().query(
      `SELECT COUNT(*) AS count
       FROM exercise_logs
       WHERE user_id = ? AND date_completed = CURDATE()`,
      [userId]
    );
    res.status(200).json({ count: rows[0].count });
  } catch (error) {
    console.error('Błąd podczas liczenia ćwiczeń dziennie:', error);
    res.status(500).json({ error: 'Błąd serwera podczas liczenia ćwiczeń dziennie.' });
  }
});

app.post('/api/log-exercise', async (req, res) => {
  const { userId, activityId } = req.body;

  try {
    const [existingEntry] = await pool.promise().query(
      `SELECT * 
       FROM exercise_logs 
       WHERE user_id = ? 
       AND activity_id = ? 
       AND DATE(date_completed) = CURDATE()`,
      [userId, activityId]
    );

    if (existingEntry.length > 0) {
      return res.status(400).json({ message: "Ćwiczenie już zostało zalogowane dzisiaj." });
    }

    await pool.promise().query(
      `INSERT INTO exercise_logs (user_id, activity_id, date_completed)
       VALUES (?, ?, CURDATE())`,
      [userId, activityId]
    );

    res.status(201).json({ message: "Ćwiczenie zostało zapisane" });
  } catch (error) {
    console.error("Błąd podczas logowania ćwiczenia:", error);
    res.status(500).json({ error: "Błąd serwera podczas logowania ćwiczenia" });
  }
});

app.get('/api/exercises-completed-today', async (req, res) => {
  const userId = req.session.userId;
  try {
    const [rows] = await pool.promise().query(
      `SELECT COUNT(*) AS todayCount 
       FROM exercise_logs 
       WHERE user_id = ? 
       AND DATE(date_completed) = CURDATE()`,
      [userId]
    );
    res.json(rows[0]);
  } catch (error) {
    console.error("Błąd podczas pobierania liczby dziennych ćwiczeń:", error);
    res.status(500).json({ error: "Błąd serwera" });
  }
});

app.post('/api/update-exercise-badges', async (req, res) => {
  const { userId, badgeUpdates } = req.body;

  try {
    for (const badgeId of badgeUpdates) {
      const [existing] = await pool.promise().query(
        'SELECT * FROM user_badges WHERE user_id = ? AND badge_id = ?',
        [userId, badgeId]
      );

      if (existing.length === 0) {
        await pool.promise().query(
          'INSERT INTO user_badges (user_id, badge_id, status) VALUES (?, ?, 1)',
          [userId, badgeId]
        );
      } else {
        await pool.promise().query(
          'UPDATE user_badges SET status = 1 WHERE user_id = ? AND badge_id = ?',
          [userId, badgeId]
        );
      }
    }

    res.status(200).json({ message: 'Odznaki za ćwiczenia zostały zaktualizowane.' });
  } catch (error) {
    console.error('Błąd podczas aktualizacji odznak za ćwiczenia:', error);
    res.status(500).json({ error: 'Błąd serwera podczas aktualizacji odznak za ćwiczenia.' });
  }
});

app.post('/api/update-user-exercise-badges', async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'Brak ID użytkownika' });
    }

    const [exerciseLogs] = await pool.promise().query(
      `SELECT DISTINCT DATE(date_completed) AS unique_dates
       FROM exercise_logs
       WHERE user_id = ?
       ORDER BY DATE(date_completed) ASC`,
      [userId]
    );

    if (exerciseLogs.length === 0) {
      return res.json({ success: true, badgeUpdates: [] });
    }

    const dates = exerciseLogs.map(row => new Date(row.unique_dates));

    let consecutiveDays = 1; 
    for (let i = 1; i < dates.length; i++) {
      const diffInDays = (dates[i] - dates[i - 1]) / (1000 * 60 * 60 * 24);
      if (diffInDays === 1) {
        consecutiveDays++;
      } else if (diffInDays > 1) {
        break; 
      }
    }

    const badgeUpdates = [];
    if (consecutiveDays >= 1) badgeUpdates.push(1); 
    if (consecutiveDays >= 7) badgeUpdates.push(2); 
    if (consecutiveDays >= 30) badgeUpdates.push(3); 
    if (consecutiveDays >= 365) badgeUpdates.push(4); 

    for (const badgeId of badgeUpdates) {
      await pool.promise().query(
        `UPDATE user_badges
         SET status = 1
         WHERE user_id = ? AND badge_id = ? AND status = 0`,
        [userId, badgeId]
      );
    }

    res.json({ success: true, badgeUpdates, consecutiveDays });
  } catch (error) {
    console.error('Błąd podczas aktualizacji odznak:', error);
    res.status(500).json({ error: 'Błąd serwera' });
  }
});




app.post("/api/exercise-logs", async (req, res) => {
  const { userId, activityId, dateCompleted } = req.body;

  try {
    await pool.promise().query(
      "INSERT INTO exercise_logs (user_id, activity_id, date_completed) VALUES (?, ?, ?)",
      [userId, activityId, dateCompleted]
    );

    res.status(200).json({ message: "Wpis dodany do `exercise_logs`." });
  } catch (err) {
    console.error("Błąd podczas dodawania wpisu do `exercise_logs`:", err);
    res.status(500).json({ error: "Błąd serwera podczas dodawania wpisu." });
  }
});


app.put("/update-user", async (req, res) => {
  const { nazwa, email, haslo } = req.body;

  if (!haslo) {
    return res.status(400).json({ message: "Hasło jest wymagane do zmiany danych." });
  }

  try {
    const sql = "SELECT * FROM users WHERE id_user = ?";
    const [rows] = await pool.promise().query(sql, [req.session.userId]);

    if (rows.length === 0 || rows[0].haslo !== haslo) {
      return res.status(401).json({ message: "Podano nieprawidłowe hasło." });
    }

    const updateSql = "UPDATE users SET nazwa = ?, email = ? WHERE id_user = ?";
    await pool.promise().query(updateSql, [nazwa || rows[0].nazwa, email || rows[0].email, req.session.userId]);

    res.status(200).json({ message: "Dane zaktualizowane pomyślnie.", updatedUser: { nazwa, email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Błąd serwera podczas aktualizacji danych." });
  }
});

app.get("/progress-data", async (req, res) => {
  const { userId } = req.query;

  try {
    const sqlUser = "SELECT status, COUNT(*) as count FROM progress WHERE user_id = ? AND status = 'passed' GROUP BY status";
    const [userData] = await pool.promise().query(sqlUser, [userId]);

    const sqlAverage = "SELECT COUNT(*) as count FROM progress WHERE status = 'passed'";
    const [averageData] = await pool.promise().query(sqlAverage);

    res.json({
      userProgress: userData[0]?.count || 0,
      averageProgress: averageData[0]?.count || 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Błąd podczas pobierania postępów." });
  }
});

app.get('/progress-data', async (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: 'Nie podano ID użytkownika' });
  }

  try {
    const userProgressQuery = `
      SELECT 
        SUM(CASE WHEN activity_id <= 13 THEN 1 ELSE 0 END) AS podstawy,
        SUM(CASE WHEN activity_id > 13 AND activity_id <= 26 THEN 1 ELSE 0 END) AS pozycjonowanie,
        SUM(CASE WHEN activity_id > 26 THEN 1 ELSE 0 END) AS animacje
      FROM progress
      WHERE user_id = ? AND status = 'passed';
    `;
    const [userProgressRows] = await pool.promise().query(userProgressQuery, [userId]);

    const userProgress = userProgressRows[0];

    const averageProgressQuery = `
      SELECT 
        AVG(podstawy) AS podstawy,
        AVG(pozycjonowanie) AS pozycjonowanie,
        AVG(animacje) AS animacje
      FROM (
        SELECT 
          SUM(CASE WHEN activity_id <= 13 THEN 1 ELSE 0 END) AS podstawy,
          SUM(CASE WHEN activity_id > 13 AND activity_id <= 26 THEN 1 ELSE 0 END) AS pozycjonowanie,
          SUM(CASE WHEN activity_id > 26 THEN 1 ELSE 0 END) AS animacje
        FROM progress
        WHERE status = 'passed'
        GROUP BY user_id
      ) AS subquery;
    `;
    const [averageProgressRows] = await pool.promise().query(averageProgressQuery);

    const averageProgress = averageProgressRows[0];

    res.json({ userProgress, averageProgress });
  } catch (err) {
    console.error('Błąd podczas pobierania danych postępów:', err);
    res.status(500).json({ error: 'Błąd serwera podczas pobierania danych postępów.' });
  }
});


app.get("/api/user-progress", async (req, res) => {
  const userId = req.query.userId;

  try {
    const query = `
      SELECT 
        SUM(CASE WHEN activity_id BETWEEN 1 AND 13 THEN 1 ELSE 0 END) AS fundamenty,
        SUM(CASE WHEN activity_id BETWEEN 14 AND 26 THEN 1 ELSE 0 END) AS pozycjonowanie,
        SUM(CASE WHEN activity_id BETWEEN 27 AND 39 THEN 1 ELSE 0 END) AS animacje
      FROM progress
      WHERE user_id = ? AND status = 'passed'
    `;
    const [rows] = await pool.promise().query(query, [userId]);

    res.status(200).json({
      progress: [
        (rows[0].fundamenty / 13) * 100,
        (rows[0].pozycjonowanie / 13) * 100,
        (rows[0].animacje / 13) * 100,
      ],
    });
  } catch (err) {
    console.error("Błąd podczas pobierania danych postępu użytkownika:", err);
    res.status(500).json({ error: "Błąd serwera" });
  }
});

app.get("/api/progress-percentage", async (req, res) => {
  const userId = req.query.userId;

  try {
    const userQuery = `
      SELECT COUNT(*) AS userCompletedExercises
      FROM progress
      WHERE user_id = ? AND status = 'passed'
    `;
    const [userRows] = await pool.promise().query(userQuery, [userId]);

    const userCompletedExercises = userRows[0].userCompletedExercises;

    const percentageQuery = `
      SELECT 
        COUNT(DISTINCT user_id) AS totalUsers,
        COUNT(DISTINCT CASE WHEN userCompleted >= ? THEN user_id END) AS matchedUsers
      FROM (
        SELECT user_id, COUNT(*) AS userCompleted
        FROM progress
        WHERE status = 'passed'
        GROUP BY user_id
      ) AS userProgress
    `;
    const [percentageRows] = await pool.promise().query(percentageQuery, [userCompletedExercises]);

    const totalUsers = percentageRows[0].totalUsers;
    const matchedUsers = percentageRows[0].matchedUsers;

    const percentage = ((matchedUsers / totalUsers) * 100).toFixed(2);

    res.status(200).json({ percentage });
  } catch (err) {
    console.error("Błąd podczas obliczania procentu użytkowników:", err);
    res.status(500).json({ error: "Błąd serwera" });
  }
});

app.post('/api/chatrequests', async (req, res) => {
  const { request_date, block_number, additional_notes } = req.body;

  const userId = req.session.user_id || req.session.userId;

  console.log("Żądanie odebrane:", req.body);
  console.log("Sesja:", req.session);

  if (!userId || !request_date || !block_number) {
    console.log("Błąd: Brakuje wymaganych pól");
    return res.status(400).json({ error: "Wszystkie pola są wymagane" });
  }

  if (isNaN(block_number)) {
    console.log("Błąd: Niepoprawny numer bloku");
    return res.status(400).json({ error: "Niepoprawny numer bloku" });
  }

  try {
    const [result] = await pool.promise().query(
      'INSERT INTO chat_requests (id_user, request_date, block_number, additional_notes) VALUES (?, ?, ?, ?)',
      [userId, request_date, block_number, additional_notes || ""]
    );

    console.log("Zgłoszenie zapisane:", result);
    res.status(201).json({ message: "Zgłoszenie zostało wysłane" });
  } catch (error) {
    console.error("Błąd przy dodawaniu zgłoszenia:", error);
    res.status(500).json({ error: "Wewnętrzny błąd serwera" });
  }
});


app.get("/minigame-exercises", async (req, res) => {
  const userId = req.session.user_id || req.session.userId; 

  try {
    const [results] = await pool.promise().query(
      `SELECT ume.id_exercise, ume.status 
       FROM user_minigames_exercises ume
       WHERE ume.id_user = ?`,
      [userId]
    );

    res.status(200).json(results);
  } catch (error) {
    console.error("Błąd podczas pobierania danych minigry:", error);
    res.status(500).json({ error: "Wystąpił błąd serwera." });
  }
});

app.post("/award-badge", async (req, res) => {
  const { badgeId } = req.body;
  const userId = req.session.user_id || req.session.userId;

  try {
    const [result] = await pool
      .promise()
      .query("INSERT NTO user_badges (user_id, badge_id, status) VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE status = 1", [userId, badgeId]);

    res.status(200).json({ message: "Odznaka przyznana pomyślnie." });
  } catch (error) {
    console.error("Błąd podczas przyznawania odznaki:", error);
    res.status(500).json({ error: "Nie udało się przyznać odznaki." });
  }
});

app.post("/api/minigame-progress", async (req, res) => {
  const { id_exercise, status } = req.body;

  if (!id_exercise || !status) {
    return res.status(400).json({ error: "Wszystkie parametry są wymagane: id_exercise, status." });
  }

  if (!req.session) {
    return res.status(401).json({ error: "Musisz być zalogowany, aby zaktualizować status ćwiczenia." });
  }

  const id_user = req.session.user_id;

  try {
    const [existingRecord] = await pool.promise().query(
      "SELECT * FROM user_minigames_exercises WHERE id_exercise = ? AND id_user = ?",
      [id_exercise, id_user]
    );

    if (existingRecord.length === 0) {
      return res.status(404).json({ error: "Nie znaleziono takiego ćwiczenia dla użytkownika." });
    }

    const [updateResult] = await pool.promise().query(
      "UPDATE user_minigames_exercises SET status = ? WHERE id_exercise = ? AND id_user = ?",
      [status, id_exercise, id_user]
    );

    if (updateResult.affectedRows > 0) {
      return res.status(200).json({ message: "Status ćwiczenia został zaktualizowany." });
    } else {
      return res.status(500).json({ error: "Nie udało się zaktualizować statusu ćwiczenia." });
    }
  } catch (error) {
    console.error("Błąd podczas aktualizacji statusu ćwiczenia:", error);
    res.status(500).json({ error: "Błąd serwera." });
  }
});


app.get("/api/minigame-exercise-status", async (req, res) => {
  if (!req.session) {
    console.log("Sesja użytkownika:", req.session);
    return res.status(401).json({ error: "Musisz być zalogowany." });
  }

  const { id_exercise } = req.query;
  const id_user = req.session.user_id;

  try {
    console.log("Użytkownik:", id_user, "Ćwiczenie:", id_exercise);

    const [results] = await pool.promise().query(
      "SELECT status FROM user_minigames_exercises WHERE id_user = ? AND id_exercise = ?",
      [id_user, id_exercise]
    );

    if (results.length === 0) {
      return res.status(404).json({ error: "Nie znaleziono statusu ćwiczenia." });
    }

    res.status(200).json({ status: results[0].status });
  } catch (error) {
    console.error("Błąd serwera:", error);
    res.status(500).json({ error: "Wystąpił problem z serwerem." });
  }
});

app.get("/api/persistence-league", async (req, res) => {
  try {
    const userId = req.session.user_id;

    const [userLeagueData] = await pool.promise().query(
      `SELECT league, avg_exercises_per_day
       FROM user_persistence_league
       WHERE user_id = ?`,
      [userId]
    );

    const leagueData = userLeagueData[0];

    if (!leagueData) {
      return res.status(404).json({ error: "Nie znaleziono danych ligowych dla użytkownika." });
    }

    const leagues = [
      { name: "Brązowa", minAvg: 0 },
      { name: "Żelazna", minAvg: 2 },
      { name: "Złota", minAvg: 5 },
      { name: "Diamentowa", minAvg: 10 },
      { name: "Szmaragdowa", minAvg: 15 },
    ];

    const currentLeagueIndex = leagues.findIndex((l) => l.name === leagueData.league);
    const nextLeague = leagues[currentLeagueIndex + 1];

    const exercisesNeeded = nextLeague
      ? Math.max(0, nextLeague.minAvg - leagueData.avg_exercises_per_day)
      : 0;

    res.json({
      currentLeague: leagueData.league,
      avgExercisesPerDay: leagueData.avg_exercises_per_day,
      nextLeague: nextLeague ? nextLeague.name : "Brak",
      exercisesNeeded,
    });
  } catch (error) {
    console.error("Błąd podczas pobierania ligi użytkownika:", error);
    res.status(500).json({ error: "Błąd serwera" });
  }
});

const cron = require("node-cron");

const updatePersistenceLeague = async () => {
  try {
    const [users] = await pool.promise().query(
      `SELECT id_user, DATE(data_zalozenia_konta) AS registration_date FROM users`
    );

    const today = new Date();

    const lastMonday = new Date(today);
    const day = today.getDay();
    const daysSinceMonday = (day === 0 ? 6 : day - 1); 
    lastMonday.setDate(today.getDate() - daysSinceMonday);
    lastMonday.setHours(0, 0, 0, 0);

    for (const user of users) {
      const { id_user, registration_date } = user;

      const startDate = new Date(registration_date) > lastMonday ? new Date(registration_date) : lastMonday;

      const [exercises] = await pool.promise().query(
        `SELECT COUNT(*) AS total_exercises 
         FROM exercise_logs 
         WHERE user_id = ? AND date_completed >= ?`,
        [id_user, startDate]
      );

      const totalExercises = exercises[0].total_exercises;

      const daysSinceStart = Math.ceil((today - startDate) / (1000 * 60 * 60 * 24));

      const avgExercisesPerDay = totalExercises / daysSinceStart;

      let league = "Brązowa";
      if (avgExercisesPerDay >= 15) league = "Szmaragdowa";
      else if (avgExercisesPerDay >= 10) league = "Diamentowa";
      else if (avgExercisesPerDay >= 5) league = "Złota";
      else if (avgExercisesPerDay >= 2) league = "Żelazna";

      await pool.promise().query(
        `INSERT INTO user_persistence_league (user_id, league, avg_exercises_per_day, last_updated)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE league = ?, avg_exercises_per_day = ?, last_updated = ?`,
        [id_user, league, avgExercisesPerDay, today, league, avgExercisesPerDay, today]
      );
    }
    console.log("Ligi użytkowników zostały zaktualizowane.");
  } catch (error) {
    console.error("Błąd podczas aktualizacji lig użytkowników:", error);
  }
};

cron.schedule("0 0 * * 1", () => {
  console.log("Rozpoczynanie aktualizacji lig użytkowników...");
  updatePersistenceLeague();
});

app.get("/api/update-persistence-league", async (req, res) => {
  try {
    await updatePersistenceLeague();
    res.status(200).json({ message: "Ligi użytkowników zostały zaktualizowane." });
  } catch (error) {
    console.error("Błąd podczas aktualizacji lig użytkowników:", error);
    res.status(500).json({ error: "Nie udało się zaktualizować lig." });
  }
});

app.get('/api/current-week-exercises', async (req, res) => {
  try {
    const userId = req.session.userId; 
    if (!userId) {
      return res.status(401).json({ error: 'Użytkownik nie jest zalogowany' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0); 

    const lastMonday = new Date(today);
    const day = today.getDay(); 
    const daysSinceMonday = (day === 0 ? 6 : day - 1);
    lastMonday.setDate(today.getDate() - daysSinceMonday);

    const nextMonday = new Date(lastMonday);
    nextMonday.setDate(lastMonday.getDate() + 7); 

    console.log("Today:", today);
    console.log("Last Monday:", lastMonday);
    console.log("Next Monday:", nextMonday);

    const [userRows] = await pool.promise().query(
      `SELECT data_zalozenia_konta 
       FROM users 
       WHERE id_user = ?`,
      [userId]
    );

    if (!userRows.length) {
      return res.status(404).json({ error: 'Użytkownik nie został znaleziony.' });
    }

    const registrationDate = new Date(userRows[0].data_zalozenia_konta);
    registrationDate.setHours(0, 0, 0, 0);

    console.log("Registration Date:", registrationDate);

    const startDate = registrationDate > lastMonday ? registrationDate : lastMonday;

    console.log("Start Date:", startDate);

    const [rows] = await pool.promise().query(
      `SELECT COUNT(*) AS count 
       FROM exercise_logs 
       WHERE user_id = ? 
         AND date_completed >= ? 
         AND date_completed < ?`,
      [userId, startDate, nextMonday]
    );

    const count = rows[0].count;

    console.log("Exercise Count:", count);

    const daysSinceStart = Math.ceil((today - startDate) / (1000 * 60 * 60 * 24)) + 1;

    console.log("Days Since Start:", daysSinceStart);

    const average = count / daysSinceStart;

    console.log("Average:", average);

    res.json({ count, average });
  } catch (error) {
    console.error("Błąd podczas pobierania liczby ćwiczeń z bieżącego tygodnia:", error);
    res.status(500).json({ error: 'Błąd serwera' });
  }
});

app.get('/api/persistence-league-ranking', async (req, res) => {
  try {
    const [rows] = await pool.promise().query(`
      SELECT user_id, league 
      FROM user_persistence_league
    `);
    res.json(rows);
  } catch (error) {
    console.error("Błąd podczas pobierania lig wytrwałości:", error);
    res.status(500).json({ error: "Błąd serwera" });
  }
});

app.get('/api/regular-learning-days', async (req, res) => {
  try {
    const userId = req.query.userId; 

    if (!userId) {
      return res.status(400).json({ error: 'Brak ID użytkownika' });
    }

    const [exerciseLogs] = await pool.promise().query(
      `SELECT DISTINCT DATE(date_completed) AS unique_dates
       FROM exercise_logs
       WHERE user_id = ?
       ORDER BY DATE(date_completed) DESC`,
      [userId]
    );

    if (exerciseLogs.length === 0) {
      return res.json({ regularLearningDays: 0 });
    }

    const dates = exerciseLogs.map(row => new Date(row.unique_dates));

    let regularLearningDays = 1; 
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (dates[0].getTime() !== today.getTime()) {
      regularLearningDays = 0;
      return res.json({ regularLearningDays });
    }

    for (let i = 1; i < dates.length; i++) {
      const diffInDays = (dates[i - 1] - dates[i]) / (1000 * 60 * 60 * 24); // Różnica w dniach
      if (diffInDays === 1) {
        regularLearningDays++;
      } else if (diffInDays > 1) {
        break; 
      }
    }

    res.json({ regularLearningDays });
  } catch (error) {
    console.error('Błąd podczas obliczania dni regularnej nauki:', error);
    res.status(500).json({ error: 'Błąd serwera' });
  }
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/avatars/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, req.body.email + uniqueSuffix + ext);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Niedozwolony format pliku. Akceptowane: JPEG, PNG, JPG."));
    }
  },
});

app.post("/api/upload-avatar", upload.single("avatar"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Brak pliku do przesłania" });
  }

  try {
    const avatarPath = `uploads/avatars/${req.file.filename}`;
    const { nazwa } = req.body; 

    if (!nazwa) {
      return res.status(400).json({ message: "Brak nazwy użytkownika" });
    }

    const [result] = await pool
      .promise()
      .query("UPDATE users SET avatar = ? WHERE nazwa = ?", [avatarPath, nazwa]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Nie znaleziono użytkownika" });
    }

    res.status(200).json({
      message: "Avatar przesłany pomyślnie",
      avatar: avatarPath,
    });
  } catch (error) {
    console.error("Błąd podczas zapisywania avatara:", error);
    res.status(500).json({ message: "Błąd podczas zapisywania avatara" });
  }
});

app.delete("/api/delete-avatar", async (req, res) => {
  const { nazwa } = req.body;

  if (!nazwa) {
    return res.status(400).json({ message: "Brak nazwy użytkownika" });
  }

  try {
    const [rows] = await pool.promise().query("SELECT avatar FROM users WHERE nazwa = ?", [nazwa]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Nie znaleziono użytkownika" });
    }

    const avatarPath = rows[0].avatar;
    if (avatarPath && fs.existsSync(avatarPath)) {
      fs.unlinkSync(avatarPath);
    }

    await pool.promise().query("UPDATE users SET avatar = NULL WHERE nazwa = ?", [nazwa]);

    res.status(200).json({ message: "Avatar został usunięty" });
  } catch (error) {
    console.error("Błąd podczas usuwania avatara:", error);
    res.status(500).json({ message: "Błąd podczas usuwania avatara" });
  }
});

app.use("/uploads", express.static("uploads"));
