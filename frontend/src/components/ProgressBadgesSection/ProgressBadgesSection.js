/* eslint-disable react/prop-types */
import styles from "./ProgressBadgesSection.module.css";

// eslint-disable-next-line react/prop-types
function ProgressBadgesSection({ badgesProgress, exerciseCount }) {
  return (
    <div className={styles.badgeSection}>
      <h3>Ukończenie bloków</h3>
      <p>Ukończ kolejne bloki, aby zdobywać więcej odznak!</p>
      <div className={styles.badgeGrid}>
        {Object.keys(badgesProgress).map((key, index) => {
          const badge = badgesProgress[key];
          // eslint-disable-next-line react/prop-types
          const isObtained = exerciseCount >= badge.activities;

          return (
            <div
              key={key}
              className={`${styles.badgeInvertedRadiusContainer} ${
                isObtained ? styles.badgeObtainedProgress : styles.badgeNotObtainedProgress
              }`}
            >
              <div
                className={styles.invertedRadius}
                style={{
                  backgroundColor: isObtained ? "#3FB8AF" : "#ccc",
                }}
              ></div>
              <span className={styles.badgeName}>{badge.name}</span>
              <span className={styles.badgeBlock}>Ukończenie bloku {index + 1}</span>
            </div>
          );
        })}
      </div>
      <hr className={styles.sectionDivider} />
    </div>
  );
}

export default ProgressBadgesSection;
