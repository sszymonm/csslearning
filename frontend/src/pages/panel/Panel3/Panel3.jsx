import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import MainLayout from "../../../layout/MainLayout";
import styles from "../Panel.module.css"; 
import PanelLinks from "../../../components/Panellinks/Panellinks";

function Panel3() {
    const navigate = useNavigate();

    useEffect(() => {
        const checkAccess = async () => {
            try {
                const response = await axios.get("http://localhost:5000/progress/all", { withCredentials: true });
                const statuses = response.data.reduce((acc, { activity_id, status }) => {
                    acc[activity_id] = status;
                    return acc;
                }, {});

                if (!["open", "passed"].includes(statuses[27])) {
                    navigate("/panel2/brak-zasobu");
                }
            } catch (error) {
                console.error("Błąd podczas sprawdzania dostępu do Panelu 3:", error);
                navigate("/panel2/brak-zasobu");
            }
        };

        checkAccess();
    }, [navigate]);

    return (
        <MainLayout>
            <header>
                <h1 className={styles.panelHeader}>Blok 3 <br/> Animacja i cieniowanie</h1>
            </header>
            <PanelLinks panelNumber={3} styles={styles} />
        </MainLayout>
    );
}

export default Panel3;
