import { useEffect, useState } from "react";
import Pagination from "./Pagination";

const medecinVide = { code_med: "", nom: "", prenom: "", specialite: "", tel: "" };

function Medecin({ apiUrl }) {
  const [medecins, setMedecin] = useState([]);
  const [saisie, setSaisie] = useState("");
  const [specialite, setSpecialite] = useState("");
  const [limit, setLimit] = useState(5);
  const [page, setPage] = useState(1);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [recharger, setRecharger] = useState(0);

  // Formulaire : codeEdition = null -> ajout, sinon -> modification
  const [afficherForm, setAfficherForm] = useState(false);
  const [form, setForm] = useState(medecinVide);
  const [codeEdition, setCodeEdition] = useState(null);

  useEffect(() => {
    async function Load_data() {
      try {
        let url = `${apiUrl}/medecins`;
        // Règle du guide : encoder la spécialité (espaces, accents)
        if (specialite) url += `?specialite=${encodeURIComponent(specialite)}`;
        const res = await fetch(url);
        const data = await res.json();
        if (res.ok) {
          setMedecin(data);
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
  }, [apiUrl, specialite, recharger]);

  function Filtrer(e) {
    e.preventDefault();
    setSpecialite(saisie.trim());
    setPage(1);
  }

  function Changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function Ajouter() {
    setForm(medecinVide);
    setCodeEdition(null);
    setAfficherForm(true);
    setErreur("");
    setMessage("");
  }

  function Modifier(m) {
    setForm({
      code_med: m.code_med,
      nom: m.nom || "",
      prenom: m.prenom || "",
      specialite: m.specialite || "",
      tel: m.tel || "",
    });
    setCodeEdition(m.code_med);
    setAfficherForm(true);
    setErreur("");
    setMessage("");
  }

  async function Enregistrer(e) {
    e.preventDefault();
    const { code_med, ...infos } = form;
    // POST : le code est envoyé dans le corps / PUT : le code est dans l'URL (voir le guide)
    const url = codeEdition
      ? `${apiUrl}/medecins/${encodeURIComponent(codeEdition)}`
      : `${apiUrl}/medecins`;
    try {
      const res = await fetch(url, {
        method: codeEdition ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(codeEdition ? infos : { code_med, ...infos }),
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

  async function Supprimer(m) {
    if (!window.confirm(`Supprimer le medecin ${m.nom} ${m.prenom} (${m.code_med}) ?`)) return;
    try {
      const res = await fetch(`${apiUrl}/medecins/${encodeURIComponent(m.code_med)}`, {
        method: "DELETE",
      });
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
        <h1>Medecins</h1>
        <span style={{ marginRight: "10px", padding: "10px" }}>
          <button title="Ajouter" onClick={Ajouter}>➕</button>
        </span>
      </div>
      <hr />

      {afficherForm && (
        <form className="formulaire" onSubmit={Enregistrer}>
          <h2>{codeEdition ? "Modifier le medecin" : "Nouveau medecin"}</h2>
          <label>
            Code
            <input
              name="code_med"
              value={form.code_med}
              onChange={Changer}
              placeholder="ex. MED05"
              disabled={codeEdition !== null}
              required
            />
          </label>
          <label>
            Nom
            <input name="nom" value={form.nom} onChange={Changer} required />
          </label>
          <label>
            Prenom
            <input name="prenom" value={form.prenom} onChange={Changer} required />
          </label>
          <label>
            Specialite
            <input name="specialite" value={form.specialite} onChange={Changer} />
          </label>
          <label>
            Tel
            <input name="tel" value={form.tel} onChange={Changer} />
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
        <form onSubmit={Filtrer} style={{ display: "inline" }}>
          Specialite :{" "}
          <input
            type="text"
            value={saisie}
            placeholder="ex. Cardiologie"
            onChange={(e) => setSaisie(e.target.value)}
          />
          <button type="submit">Filtrer</button>
          {specialite && (
            <button
              type="button"
              onClick={() => {
                setSaisie("");
                setSpecialite("");
                setPage(1);
              }}
            >
              Tous
            </button>
          )}
        </form>
      </div>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Code</th>
            <th>Nom</th>
            <th>Prenom</th>
            <th>Specialite</th>
            <th>Tel</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {medecins.slice((page - 1) * limit, page * limit).map((m, index) => (
            <tr key={m.code_med}>
              <td>{(page - 1) * limit + index + 1}</td>
              <td>{m.code_med}</td>
              <td>{m.nom}</td>
              <td>{m.prenom}</td>
              <td>{m.specialite}</td>
              <td>{m.tel}</td>
              <td>
                <button className="btn-edit" title="Modifier" onClick={() => Modifier(m)}>✏️</button>
                <button className="btn-delete" title="Supprimer" onClick={() => Supprimer(m)}>🗑️</button>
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
        total={medecins.length}
      />
    </div>
  );
}

export default Medecin;
