import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import MainLayout from "../../../layout/MainLayout";
import styles from "../Panel.module.css"; 
import PanelLinks from "../../../components/Panellinks/Panellinks";
function Panel2() {
    const navigate = useNavigate();

    useEffect(() => {
        const checkAccess = async () => {
            try {
                const response = await axios.get("http://localhost:5000/progress/all", { withCredentials: true });
                const statuses = response.data.reduce((acc, { activity_id, status }) => {
                    acc[activity_id] = status;
                    return acc;
                }, {});

                if (!["open", "passed"].includes(statuses[14])) {
                    navigate("/panel1/brak-zasobu");
                }
            } catch (error) {
                console.error(error);
                navigate("/panel1/brak-zasobu"); 
            }
        };

        checkAccess();
    }, [navigate]);

    return (
        <MainLayout>
            <header>
                <h1 className={styles.panelHeader}>Blok 2 <br/> Pozycjonowanie elementów </h1>
            </header>
            <PanelLinks panelNumber={2} styles={styles} />
        </MainLayout>
    );
}

export default Panel2;
