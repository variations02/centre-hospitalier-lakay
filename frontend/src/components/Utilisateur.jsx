import { useEffect, useState } from "react";
import Pagination from "./Pagination";

const utilisateurVide = { nomUtilisateur: "", motPasse: "", role: "Secretaire" };

// utilisateurConnecte : pour empêcher quelqu'un de supprimer son propre compte
// onModifierSoi : pour mettre à jour l'en-tête quand on modifie son propre compte
function Utilisateur({ apiUrl, utilisateurConnecte, onModifierSoi }) {
  const [utilisateurs, setUtilisateur] = useState([]);
  const [limit, setLimit] = useState(5);
  const [page, setPage] = useState(1);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [recharger, setRecharger] = useState(0);

  // Formulaire : idEdition = null -> ajout, sinon -> modification
  const [afficherForm, setAfficherForm] = useState(false);
  const [form, setForm] = useState(utilisateurVide);
  const [idEdition, setIdEdition] = useState(null);

  useEffect(() => {
    async function Load_data() {
      try {
        const res = await fetch(`${apiUrl}/utilisateurs`);
        const data = await res.json();
        if (res.ok) {
          setUtilisateur(data);
          setErreur("");
        } else {
          setErreur(data.error);
        }
      } catch (error) {
        console.log({ error });
        setErreur("Impossible de joindre l'API");
      }
    }
    Load_data();
  }, [apiUrl, recharger]);

  function Changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function Ajouter() {
    setForm(utilisateurVide);
    setIdEdition(null);
    setAfficherForm(true);
    setErreur("");
    setMessage("");
  }

  function Modifier(u) {
    // Le mot de passe n'est jamais renvoyé par l'API : vide = on ne le change pas
    setForm({ nomUtilisateur: u.nomUtilisateur || "", motPasse: "", role: u.role || "Secretaire" });
    setIdEdition(u.Id_Utilisateur);
    setAfficherForm(true);
    setErreur("");
    setMessage("");
  }

  async function Enregistrer(e) {
    e.preventDefault();
    const url = idEdition ? `${apiUrl}/utilisateurs/${idEdition}` : `${apiUrl}/utilisateurs`;
    try {
      const res = await fetch(url, {
        method: idEdition ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        if (idEdition === utilisateurConnecte.Id_Utilisateur) {
          onModifierSoi({ ...utilisateurConnecte, nomUtilisateur: form.nomUtilisateur, role: form.role });
        }
        setMessage(data.message);
        setErreur("");
        setAfficherForm(false);
        setRecharger(recharger + 1);
      } else {
        setErreur(data.error);
      }
    } catch (error) {
      console.log({ error });
      setErreur("Impossible de joindre l'API");
    }
  }

  async function Supprimer(u) {
    if (u.Id_Utilisateur === utilisateurConnecte.Id_Utilisateur) {
      setErreur("Vous ne pouvez pas supprimer votre propre compte.");
      return;
    }
    if (!window.confirm(`Supprimer l'utilisateur ${u.nomUtilisateur} ?`)) return;
    try {
      const res = await fetch(`${apiUrl}/utilisateurs/${u.Id_Utilisateur}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message);
        setErreur("");
        setPage(1);
        setRecharger(recharger + 1);
      } else {
        setErreur(data.error);
      }
    } catch (error) {
      console.log({ error });
      setErreur("Impossible de joindre l'API");
    }
  }

  return (
    <div>
      <div className="titre">
        <h1>Utilisateurs</h1>
        <span style={{ marginRight: "10px", padding: "10px" }}>
          <button title="Ajouter" onClick={Ajouter}>➕</button>
        </span>
      </div>
      <hr />

      {afficherForm && (
        <form className="formulaire" onSubmit={Enregistrer}>
          <h2>{idEdition ? "Modifier l'utilisateur" : "Nouvel utilisateur"}</h2>
          <label>
            Nom d'utilisateur
            <input name="nomUtilisateur" value={form.nomUtilisateur} onChange={Changer} required />
          </label>
          <label>
            Mot de passe
            <input
              name="motPasse"
              type="password"
              value={form.motPasse}
              onChange={Changer}
              placeholder={idEdition ? "Laisser vide pour ne pas changer" : ""}
              required={idEdition === null}
            />
          </label>
          <label>
            Role
            <select name="role" value={form.role} onChange={Changer}>
              <option value="Administrateur">Administrateur</option>
              <option value="Medecin">Medecin</option>
              <option value="Secretaire">Secretaire</option>
            </select>
          </label>
          <div className="actions">
            <button type="submit">💾 Enregistrer</button>
            <button type="button" onClick={() => setAfficherForm(false)}>
              Annuler
            </button>
          </div>
        </form>
      )}

      {erreur && <p className="erreur">{erreur}</p>}
      {message && <p className="succes">{message}</p>}

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Nom d'utilisateur</th>
            <th>Role</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {utilisateurs.slice((page - 1) * limit, page * limit).map((u, index) => (
            <tr key={u.Id_Utilisateur}>
              <td>{(page - 1) * limit + index + 1}</td>
              <td>{u.nomUtilisateur}</td>
              <td>{u.role}</td>
              <td>
                <button className="btn-edit" title="Modifier" onClick={() => Modifier(u)}>✏️</button>
                <button className="btn-delete" title="Supprimer" onClick={() => Supprimer(u)}>🗑️</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Pagination
        page={page}
        setPage={setPage}
        limit={limit}
        setLimit={setLimit}
        total={utilisateurs.length}
      />
    </div>
  );
}

export default Utilisateur;
