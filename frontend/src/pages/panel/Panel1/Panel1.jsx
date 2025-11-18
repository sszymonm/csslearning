import MainLayout from "../../../layout/MainLayout";
import styles from "../Panel.module.css"; 
import PanelLinks from "../../../components/Panellinks/Panellinks";

function Panel1() {
    return (
        <MainLayout>
            <header>
                <h1 className={styles.panelHeader}>Blok 1 <br />  Fundamenty stylizacji </h1>
            </header>
            <PanelLinks panelNumber={1} styles={styles} />
        </MainLayout>
    );
}

export default Panel1;