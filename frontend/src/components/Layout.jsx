import { Link, NavLink } from "react-router"

function Layout({ utilisateur, onDeconnexion }) {
  return (
    <div className="entete">
      <header>
        <Link to="/patients" className="nav-link">
          Centre Hospitalier Lakay
        </Link>
        <nav>
          <NavLink to="/patients" className="nav-link">Patients</NavLink>
          <NavLink to="/medecins" className="nav-link">Medecins</NavLink>
          <NavLink to="/consultations" className="nav-link">Consultations</NavLink>
          <NavLink to="/prescriptions" className="nav-link">Prescriptions</NavLink>
          <NavLink to="/utilisateurs" className="nav-link">Utilisateurs</NavLink>
        </nav>
        <div className="session">
          <span>
            👤 {utilisateur.nomUtilisateur} ({utilisateur.role})
          </span>
          <button className="btn-deconnexion" onClick={onDeconnexion}>
            Deconnexion
          </button>
        </div>
      </header>
    </div>
  )
}

export default Layout
