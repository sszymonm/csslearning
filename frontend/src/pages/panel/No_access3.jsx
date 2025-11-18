import MainLayout from "../../layout/MainLayout"
import { Link } from "react-router-dom"

function No_access3() {
  return (
    <MainLayout>
        <h3><Link to="/lessons_panel">Powrót do panelu</Link></h3>
        <div>Dostęp do danego zasobu jest zablokowany, przerabiaj lekcje, wykonuj zadania po kolei, aby otrzymać dostęp</div>
    </MainLayout>
  )
}

export default No_access3