  export const renderMinigameBadgeSection = (styles, minigameBadgeStatus) => {
    return (
      <div className={styles.badgeSection}>
        <h3>Minigry</h3>
        <div className={styles.badgeGrid}>
          <div
            className={`${styles.badgeItem} ${
              minigameBadgeStatus ? styles.badgeObtained : styles.badgeNotObtained
            }`}
          >
            <div
              className={styles.starburst}
              style={{
                backgroundColor: minigameBadgeStatus ? "#F8CA00" : "#ccc",
              }}
            ></div>
            <span>Budowniczy domu</span>
            <br />
            <span className={styles.badgeStatus}>
              {minigameBadgeStatus ? "Zdobyta" : "Ukończ minigrę"}
            </span>
          </div>
        </div>
        <hr className={styles.sectionDivider} />
      </div>
    );
  };
