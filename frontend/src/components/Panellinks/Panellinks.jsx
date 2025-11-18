import { Link } from "react-router-dom";
import PropTypes from 'prop-types'; 

function PanelLinks({ panelNumber, styles }) {
    return (
      <>
        <h3 className={styles.returnLink}> 
          <Link to="/lessons_panel">Powrót do listy bloków</Link>
        </h3>
        <nav>
            <ul className={styles.linkList}>
                <li className={styles.linkItem}>
                    <Link to={`/lessons_panel/panel${panelNumber}/theory`}>Teoria</Link>
                </li>
                <li className={styles.linkItem}>
                    <Link to={`/lessons_panel/panel${panelNumber}/exercise_panel`}>Ćwiczenia</Link>
                </li>
                <li className={styles.linkItem}>
                    <Link to={`/lessons_panel/panel${panelNumber}/test`}>Test</Link>
                </li>
            </ul>
        </nav>
      </>
    );
}

PanelLinks.propTypes = {
  panelNumber: PropTypes.number.isRequired,
  styles: PropTypes.shape({
    linkList: PropTypes.string.isRequired, 
    linkItem: PropTypes.string.isRequired,
    returnLink: PropTypes.string.isRequired
  }).isRequired 
};


export default PanelLinks;
