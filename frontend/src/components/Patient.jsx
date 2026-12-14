import { useEffect, useState } from "react";
import { aujourdhui, formatDate } from "../utils";
import Pagination from "./Pagination";

const patientVide = {
  Nom: "",
  Prenom: "",
  Sexe: "Masculin",
  Tel: "",
  Adresse: "",
  Email: "",
  Date_enregistrement: "",
};

function Patient({ apiUrl }) {
  const [patients, setPatient] = useState([]);
  const [sexe, setSexe] = useState("");
  const [limit, setLimit] = useState(5);
  const [page, setPage] = useState(1);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [recharger, setRecharger] = useState(0);

  // Formulaire : idEdition = null -> ajout, sinon -> modification
  const [afficherForm, setAfficherForm] = useState(false);
  const [form, setForm] = useState(patientVide);
  const [idEdition, setIdEdition] = useState(null);

  useEffect(() => {
    async function Load_data() {
      try {
        let url = `${apiUrl}/patients`;
        if (sexe) url += `?sexe=${encodeURIComponent(sexe)}`;
        const res = await fetch(url);
        const data = await res.json();
        if (res.ok) {
          setPatient(data);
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
  }, [apiUrl, sexe, recharger]);

  function Changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function Ajouter() {
    setForm({ ...patientVide, Date_enregistrement: aujourdhui() });
    setIdEdition(null);
    setAfficherForm(true);
    setErreur("");
    setMessage("");
  }

  function Modifier(p) {
    setForm({
      Nom: p.Nom || "",
      Prenom: p.Prenom || "",
      Sexe: p.Sexe || "Masculin",
      Tel: p.Tel || "",
      Adresse: p.Adresse || "",
      Email: p.Email || "",
      Date_enregistrement: p.Date_enregistrement || "",
    });
    setIdEdition(p.Id_Patient);
    setAfficherForm(true);
    setErreur("");
    setMessage("");
  }

  async function Enregistrer(e) {
    e.preventDefault();
    const url = idEdition ? `${apiUrl}/patients/${idEdition}` : `${apiUrl}/patients`;
    try {
      const res = await fetch(url, {
        method: idEdition ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, Date_enregistrement: form.Date_enregistrement || null }),
      });
      const data = await res.json();
      if (res.ok) {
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

  async function Supprimer(p) {
    if (!window.confirm(`Supprimer le patient ${p.Nom} ${p.Prenom} ?`)) return;
    try {
      const res = await fetch(`${apiUrl}/patients/${p.Id_Patient}`, { method: "DELETE" });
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
        <h1>Patients</h1>
        <span style={{ marginRight: "10px", padding: "10px" }}>
          <button title="Ajouter" onClick={Ajouter}>➕</button>
        </span>
      </div>
      <hr />

      {afficherForm && (
        <form className="formulaire" onSubmit={Enregistrer}>
          <h2>{idEdition ? "Modifier le patient" : "Nouveau patient"}</h2>
          <label>
            Nom
            <input name="Nom" value={form.Nom} onChange={Changer} required />
          </label>
          <label>
            Prenom
            <input name="Prenom" value={form.Prenom} onChange={Changer} required />
          </label>
          <label>
            Sexe
            <select name="Sexe" value={form.Sexe} onChange={Changer}>
              <option value="Masculin">Masculin</option>
              <option value="Feminin">Feminin</option>
            </select>
          </label>
          <label>
            Tel
            <input name="Tel" value={form.Tel} onChange={Changer} />
          </label>
          <label>
            Adresse
            <input name="Adresse" value={form.Adresse} onChange={Changer} />
          </label>
          <label>
            Email
            <input name="Email" type="email" value={form.Email} onChange={Changer} />
          </label>
          <label>
            Date enregistrement
            <input
              name="Date_enregistrement"
              type="date"
              value={form.Date_enregistrement}
              onChange={Changer}
            />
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

      <div className="filtres" style={{ marginBottom: "10px" }}>
        Sexe :{" "}
        <select
          value={sexe}
          onChange={(e) => {
            setSexe(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Tous</option>
          <option value="Masculin">Masculin</option>
          <option value="Feminin">Feminin</option>
        </select>
      </div>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Nom</th>
            <th>Prenom</th>
            <th>Sexe</th>
            <th>Tel</th>
            <th>Adresse</th>
            <th>Email</th>
            <th>Date enregistrement</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {patients.slice((page - 1) * limit, page * limit).map((p, index) => (
            <tr key={p.Id_Patient}>
              <td>{(page - 1) * limit + index + 1}</td>
              <td>{p.Nom}</td>
              <td>{p.Prenom}</td>
              <td>{p.Sexe}</td>
              <td>{p.Tel}</td>
              <td>{p.Adresse}</td>
              <td>{p.Email}</td>
              <td>{formatDate(p.Date_enregistrement)}</td>
              <td>
                <button className="btn-edit" title="Modifier" onClick={() => Modifier(p)}>✏️</button>
                <button className="btn-delete" title="Supprimer" onClick={() => Supprimer(p)}>🗑️</button>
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
        total={patients.length}
      />
    </div>
  );
}

export default Patient;
