import { useEffect, useState } from "react";
import { aujourdhui, formatDate } from "../utils";
import Pagination from "./Pagination";

const consultationVide = {
  Id_Patient: "",
  Nom_Prenom_medecin: "",
  Telephone: "",
  Poids: "",
  Taille_cm: "",
  Diagnostique: "",
  Date_Consultation: "",
};

function Consultation({ apiUrl }) {
  const [consultations, setConsultation] = useState([]);
  const [patients, setPatients] = useState([]);
  const [medecins, setMedecins] = useState([]);
  const [limit, setLimit] = useState(5);
  const [page, setPage] = useState(1);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [recharger, setRecharger] = useState(0);
  const [filtrePatient, setFiltrePatient] = useState("");
  const [filtreMedecin, setFiltreMedecin] = useState("");

  // Formulaire : noEdition = null -> ajout, sinon -> modification
  const [afficherForm, setAfficherForm] = useState(false);
  const [form, setForm] = useState(consultationVide);
  const [noEdition, setNoEdition] = useState(null);

  useEffect(() => {
    async function Load_data() {
      try {
        // Filtres du guide : ?code_pat=...&code_med=... (valeurs encodées)
        const filtres = [];
        if (filtrePatient) filtres.push(`code_pat=${encodeURIComponent(filtrePatient)}`);
        if (filtreMedecin) filtres.push(`code_med=${encodeURIComponent(filtreMedecin)}`);
        const url = `${apiUrl}/consultations` + (filtres.length ? `?${filtres.join("&")}` : "");
        const res = await fetch(url);
        const data = await res.json();
        if (res.ok) {
          setConsultation(data);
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
  }, [apiUrl, recharger, filtrePatient, filtreMedecin]);

  // Listes des patients et des médecins pour les menus déroulants du formulaire
  useEffect(() => {
    async function Load_listes() {
      try {
        const [resP, resM] = await Promise.all([
          fetch(`${apiUrl}/patients`),
          fetch(`${apiUrl}/medecins`),
        ]);
        if (resP.ok) setPatients(await resP.json());
        if (resM.ok) setMedecins(await resM.json());
      } catch (error) {
        console.log({ error });
      }
    }
    Load_listes();
  }, [apiUrl]);

  function Changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Choisir un médecin remplit aussi son téléphone
  function ChoisirMedecin(e) {
    const nomComplet = e.target.value;
    const medecin = medecins.find((m) => `${m.nom} ${m.prenom}` === nomComplet);
    setForm({
      ...form,
      Nom_Prenom_medecin: nomComplet,
      Telephone: medecin ? medecin.tel || "" : form.Telephone,
    });
  }

  function Ajouter() {
    setForm({ ...consultationVide, Date_Consultation: aujourdhui() });
    setNoEdition(null);
    setAfficherForm(true);
    setErreur("");
    setMessage("");
  }

  function Modifier(c) {
    setForm({
      Id_Patient: c.Id_Patient ?? "",
      Nom_Prenom_medecin: c.Nom_Prenom_medecin || "",
      Telephone: c.Telephone || "",
      Poids: c.Poids ?? "",
      Taille_cm: c.Taille_cm ?? "",
      Diagnostique: c.Diagnostique || "",
      Date_Consultation: c.Date_Consultation || "",
    });
    setNoEdition(c.no_Consultation);
    setAfficherForm(true);
    setErreur("");
    setMessage("");
  }

  async function Enregistrer(e) {
    e.preventDefault();
    // Règle du guide : les champs numériques sont envoyés comme des nombres
    const corps = {
      ...form,
      Id_Patient: Number(form.Id_Patient),
      Poids: form.Poids === "" ? null : Number(form.Poids),
      Taille_cm: form.Taille_cm === "" ? null : Number(form.Taille_cm),
      Date_Consultation: form.Date_Consultation || null,
    };
    const url = noEdition ? `${apiUrl}/consultations/${noEdition}` : `${apiUrl}/consultations`;
    try {
      const res = await fetch(url, {
        method: noEdition ? "PUT" : "POST",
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

  async function Supprimer(c) {
    if (!window.confirm(`Supprimer la consultation n°${c.no_Consultation} de ${c.Nom} ${c.Prenom} ?`)) return;
    try {
      const res = await fetch(`${apiUrl}/consultations/${c.no_Consultation}`, { method: "DELETE" });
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

  // Si le médecin enregistré n'est plus dans la liste, on le garde quand même comme choix
  const medecinInconnu =
    form.Nom_Prenom_medecin &&
    !medecins.some((m) => `${m.nom} ${m.prenom}` === form.Nom_Prenom_medecin);

  return (
    <div>
      <div className="titre">
        <h1>Consultations</h1>
        <span style={{ marginRight: "10px", padding: "10px" }}>
          <button title="Ajouter" onClick={Ajouter}>➕</button>
        </span>
      </div>
      <hr />

      {afficherForm && (
        <form className="formulaire" onSubmit={Enregistrer}>
          <h2>{noEdition ? `Modifier la consultation n°${noEdition}` : "Nouvelle consultation"}</h2>
          <label>
            Patient
            <select name="Id_Patient" value={form.Id_Patient} onChange={Changer} required>
              <option value="">-- Choisir --</option>
              {patients.map((p) => (
                <option key={p.Id_Patient} value={p.Id_Patient}>
                  {p.Nom} {p.Prenom}
                </option>
              ))}
            </select>
          </label>
          <label>
            Medecin
            <select value={form.Nom_Prenom_medecin} onChange={ChoisirMedecin} required>
              <option value="">-- Choisir --</option>
              {medecinInconnu && (
                <option value={form.Nom_Prenom_medecin}>{form.Nom_Prenom_medecin}</option>
              )}
              {medecins.map((m) => (
                <option key={m.code_med} value={`${m.nom} ${m.prenom}`}>
                  {m.nom} {m.prenom} ({m.specialite})
                </option>
              ))}
            </select>
          </label>
          <label>
            Telephone
            <input name="Telephone" value={form.Telephone} onChange={Changer} required />
          </label>
          <label>
            Poids (kg)
            <input name="Poids" type="number" step="0.1" min="0" value={form.Poids} onChange={Changer} />
          </label>
          <label>
            Taille (cm)
            <input name="Taille_cm" type="number" step="0.1" min="0" value={form.Taille_cm} onChange={Changer} />
          </label>
          <label>
            Date consultation
            <input name="Date_Consultation" type="date" value={form.Date_Consultation} onChange={Changer} />
          </label>
          <label style={{ gridColumn: "1 / -1" }}>
            Diagnostique
            <input name="Diagnostique" value={form.Diagnostique} onChange={Changer} />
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
        Patient :{" "}
        <select
          value={filtrePatient}
          onChange={(e) => {
            setFiltrePatient(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Tous</option>
          {patients.map((p) => (
            <option key={p.Id_Patient} value={p.Id_Patient}>
              {p.Nom} {p.Prenom}
            </option>
          ))}
        </select>
        <span style={{ marginLeft: "20px" }}>Medecin :</span>{" "}
        <select
          value={filtreMedecin}
          onChange={(e) => {
            setFiltreMedecin(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Tous</option>
          {medecins.map((m) => (
            <option key={m.code_med} value={m.code_med}>
              {m.nom} {m.prenom}
            </option>
          ))}
        </select>
      </div>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Patient</th>
            <th>Medecin</th>
            <th>Telephone</th>
            <th>Poids (kg)</th>
            <th>Taille (cm)</th>
            <th>Diagnostique</th>
            <th>Date Consultation</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {consultations.slice((page - 1) * limit, page * limit).map((c, index) => (
            <tr key={c.no_Consultation}>
              <td>{(page - 1) * limit + index + 1}</td>
              <td>{c.Nom} {c.Prenom}</td>
              <td>
                {c.Nom_Prenom_medecin}
                {c.specialite && <div className="detail">{c.specialite}</div>}
              </td>
              <td>{c.Telephone}</td>
              <td>{c.Poids}</td>
              <td>{c.Taille_cm}</td>
              <td>{c.Diagnostique}</td>
              <td>{formatDate(c.Date_Consultation)}</td>
              <td>
                <button className="btn-edit" title="Modifier" onClick={() => Modifier(c)}>✏️</button>
                <button className="btn-delete" title="Supprimer" onClick={() => Supprimer(c)}>🗑️</button>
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
        total={consultations.length}
      />
    </div>
  );
}

export default Consultation;
