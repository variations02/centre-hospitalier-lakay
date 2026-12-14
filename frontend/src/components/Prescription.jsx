import { useEffect, useState } from "react";
import { formatDate } from "../utils";
import Pagination from "./Pagination";

const prescriptionVide = { no_consultation: "", prescription: "" };

function Prescription({ apiUrl }) {
  const [prescriptions, setPrescription] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [limit, setLimit] = useState(5);
  const [page, setPage] = useState(1);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [recharger, setRecharger] = useState(0);

  // Formulaire : enEdition = null -> ajout, sinon la prescription d'origine
  // (pas de clé primaire : l'API identifie une prescription par no_consultation + texte)
  const [afficherForm, setAfficherForm] = useState(false);
  const [form, setForm] = useState(prescriptionVide);
  const [enEdition, setEnEdition] = useState(null);

  useEffect(() => {
    async function Load_data() {
      try {
        const res = await fetch(`${apiUrl}/prescriptions`);
        const data = await res.json();
        if (res.ok) {
          setPrescription(data);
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

  // Liste des consultations pour le menu déroulant du formulaire
  useEffect(() => {
    async function Load_consultations() {
      try {
        const res = await fetch(`${apiUrl}/consultations`);
        if (res.ok) setConsultations(await res.json());
      } catch (error) {
        console.log({ error });
      }
    }
    Load_consultations();
  }, [apiUrl]);

  function Changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function Ajouter() {
    setForm(prescriptionVide);
    setEnEdition(null);
    setAfficherForm(true);
    setErreur("");
    setMessage("");
  }

  function Modifier(p) {
    setForm({ no_consultation: p.no_consultation, prescription: p.prescription });
    setEnEdition(p);
    setAfficherForm(true);
    setErreur("");
    setMessage("");
  }

  async function Enregistrer(e) {
    e.preventDefault();
    const corps = enEdition
      ? {
          no_consultation: Number(enEdition.no_consultation),
          ancienne_prescription: enEdition.prescription,
          prescription: form.prescription,
        }
      : { no_consultation: Number(form.no_consultation), prescription: form.prescription };
    try {
      const res = await fetch(`${apiUrl}/prescriptions`, {
        method: enEdition ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corps),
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
    if (!window.confirm(`Supprimer la prescription « ${p.prescription} » ?`)) return;
    try {
      // L'API attend la clé (no_consultation + texte) dans le corps JSON
      const res = await fetch(`${apiUrl}/prescriptions`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ no_consultation: Number(p.no_consultation), prescription: p.prescription }),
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
        <h1>Prescriptions</h1>
        <span style={{ marginRight: "10px", padding: "10px" }}>
          <button title="Ajouter" onClick={Ajouter}>➕</button>
        </span>
      </div>
      <hr />

      {afficherForm && (
        <form className="formulaire" onSubmit={Enregistrer}>
          <h2>{enEdition ? "Modifier la prescription" : "Nouvelle prescription"}</h2>
          <label>
            Consultation
            <select
              name="no_consultation"
              value={form.no_consultation}
              onChange={Changer}
              disabled={enEdition !== null}
              required
            >
              <option value="">-- Choisir --</option>
              {consultations.map((c) => (
                <option key={c.no_Consultation} value={c.no_Consultation}>
                  n°{c.no_Consultation} - {c.Nom} {c.Prenom} - {formatDate(c.Date_Consultation)}
                </option>
              ))}
            </select>
          </label>
          <label style={{ gridColumn: "2 / -1" }}>
            Prescription
            <input
              name="prescription"
              value={form.prescription}
              onChange={Changer}
              maxLength={250}
              required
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

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>No consultation</th>
            <th>Patient</th>
            <th>Medecin</th>
            <th>Diagnostique</th>
            <th>Prescription</th>
            <th>Date Consultation</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {prescriptions.slice((page - 1) * limit, page * limit).map((p, index) => (
            <tr key={`${p.no_consultation}-${p.prescription}`}>
              <td>{(page - 1) * limit + index + 1}</td>
              <td>{p.no_consultation}</td>
              <td>{p.Nom} {p.Prenom}</td>
              <td>{p.Nom_Prenom_medecin}</td>
              <td>{p.Diagnostique}</td>
              <td>{p.prescription}</td>
              <td>{formatDate(p.Date_Consultation)}</td>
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
        total={prescriptions.length}
      />
    </div>
  );
}

export default Prescription;
