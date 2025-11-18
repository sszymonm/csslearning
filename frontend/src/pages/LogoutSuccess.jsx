import MainLayout from "../layout/MainLayout";
import { Link } from "react-router-dom";

function LogoutSuccess() {
  return (
    <MainLayout>
      <div style={{ textAlign: "center", marginTop: "50px" }}>
        <h1>Wylogowano pomyślnie</h1>
        <p>Do zobaczenia wkrótce!</p>
        <Link to="/">Powrót na stronę główną</Link>
      </div>
    </MainLayout>
  );
}

export default LogoutSuccess;
