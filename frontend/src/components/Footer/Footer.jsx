import styles from "./Footer.module.css";

function Footer() {
  return (
    <footer
      className={styles.footer}
      style={{
        backgroundColor: `var(--footer-color, #343a40)`, 
        color: "white",
      }}
    >
      2025 Nauka CSS.
    </footer>
  );
}

export default Footer;
