
import styles from "./BadgeSection.module.css";

// eslint-disable-next-line react/prop-types
function BadgeSection({ title, description, badges, badgeIds }) {
  // Filtrujemy odznaki po przekazanych ID (jeśli chcemy)
  const filteredBadges = badgeIds
    // eslint-disable-next-line react/prop-types
    ? badges.filter((badge) => badgeIds.includes(badge.id))
    : badges;

  return (
    <div className={styles.badgeSection}>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      <div className={styles.badgeGrid}>
        {filteredBadges.map((badge) => (
          <div
            key={badge.id}
            className={`${styles.badgeItem} ${
              badge.status ? styles.badgeObtained : styles.badgeNotObtained
            }`}
          >
            <div
              className={styles.star}
              style={{
                backgroundColor: badge.status ? "#F8CA00" : "#ccc",
              }}
            ></div>
            <span>{badge.name}</span>
            <br />
            <span className={styles.badgeStatus}>
              {badge.status ? "Zdobyta" : "Nie zdobyta"}
            </span>
          </div>
        ))}
      </div>
      <hr className={styles.sectionDivider} />
    </div>
  );
}

export default BadgeSection;
