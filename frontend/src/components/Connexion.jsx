import { useState } from "react";
import { useNavigate } from "react-router";

function Connexion({ apiUrl, onConnexion }) {
  const [nomUtilisateur, setNomUtilisateur] = useState("");
  const [motPasse, setMotPasse] = useState("");
  const [voirMotPasse, setVoirMotPasse] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const navigate = useNavigate();

  async function Se_connecter(e) {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      const res = await fetch(`${apiUrl}/utilisateurs/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomUtilisateur, motPasse }),
      });
      const data = await res.json();
      if (res.ok) {
        onConnexion(data.utilisateur);
        navigate("/patients");
      } else {
        setErreur(data.error);
      }
    } catch (error) {
      console.log({ error });
      setErreur("Impossible de joindre le serveur. Vérifiez que le backend est démarré (port 3000).");
    }
    setChargement(false);
  }

  return (
    <div className="connexion">
      {/* Panneau de gauche : identité de l'hôpital */}
      <aside className="connexion-marque">
        <div className="logo">✚</div>
        <h1>Centre Hospitalier Lakay</h1>
        <p className="slogan">Système de gestion hospitalière</p>
        <ul>
          <li>Dossiers des patients</li>
          <li>Consultations et prescriptions</li>
          <li>Gestion du personnel médical</li>
        </ul>
        <p className="pied">© 2026 Centre Hospitalier Lakay</p>
      </aside>

      {/* Panneau de droite : formulaire */}
      <main className="connexion-formulaire">
        <form onSubmit={Se_connecter}>
          <h2>Connexion</h2>
          <p className="sous-titre">Accédez à votre espace professionnel</p>

          <label htmlFor="nomUtilisateur">Nom d'utilisateur</label>
          <input
            id="nomUtilisateur"
            type="text"
            placeholder="ex. admin"
            autoComplete="username"
            value={nomUtilisateur}
            onChange={(e) => setNomUtilisateur(e.target.value)}
            required
          />

          <label htmlFor="motPasse">Mot de passe</label>
          <div className="champ-mot-passe">
            <input
              id="motPasse"
              type={voirMotPasse ? "text" : "password"}
              placeholder="Votre mot de passe"
              autoComplete="current-password"
              value={motPasse}
              onChange={(e) => setMotPasse(e.target.value)}
              required
            />
            <button type="button" onClick={() => setVoirMotPasse(!voirMotPasse)}>
              {voirMotPasse ? "Masquer" : "Afficher"}
            </button>
          </div>

          {erreur && <p className="alerte-erreur">{erreur}</p>}

          <button type="submit" className="btn-connexion" disabled={chargement}>
            {chargement ? "Connexion..." : "Se connecter"}
          </button>

          <p className="mention">Accès réservé au personnel autorisé.</p>
        </form>
      </main>
    </div>
  );
}

export default Connexion;
