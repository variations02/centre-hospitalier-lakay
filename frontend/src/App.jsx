import { useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import "./App.css";
import Layout from "./components/Layout";
import Connexion from "./components/Connexion";
import Patient from "./components/Patient";
import Medecin from "./components/Medecin";
import Consultation from "./components/Consultation";
import Prescription from "./components/Prescription";
import Utilisateur from "./components/Utilisateur";

function App() {
  const apiUrl = "http://localhost:3000/api";

  // Utilisateur connecté (gardé dans le navigateur pour rester connecté après un rechargement)
  const [utilisateur, setUtilisateur] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("utilisateur"));
    } catch {
      return null;
    }
  });

  function Connecter(u) {
    setUtilisateur(u);
    try {
      localStorage.setItem("utilisateur", JSON.stringify(u));
    } catch (error) {
      console.log({ error });
    }
  }

  function Deconnecter() {
    setUtilisateur(null);
    try {
      localStorage.removeItem("utilisateur");
    } catch (error) {
      console.log({ error });
    }
  }

  // Pas connecté : seule la page de connexion est accessible
  if (!utilisateur) {
    return (
      <Routes>
        <Route path="*" element={<Connexion apiUrl={apiUrl} onConnexion={Connecter} />} />
      </Routes>
    );
  }

  return (
    <>
      <Layout utilisateur={utilisateur} onDeconnexion={Deconnecter} />
      <div className="container">
        <Routes>
          <Route path="/patients" element={<Patient apiUrl={apiUrl} />} />
          <Route path="/medecins" element={<Medecin apiUrl={apiUrl} />} />
          <Route path="/consultations" element={<Consultation apiUrl={apiUrl} />} />
          <Route path="/prescriptions" element={<Prescription apiUrl={apiUrl} />} />
          <Route
            path="/utilisateurs"
            element={
              <Utilisateur apiUrl={apiUrl} utilisateurConnecte={utilisateur} onModifierSoi={Connecter} />
            }
          />
          <Route path="*" element={<Navigate to="/patients" />} />
        </Routes>
      </div>
    </>
  );
}

export default App;
