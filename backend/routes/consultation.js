const express = require('express')
const router = express.Router()
const db = require('../db')

router.get('/', (req, res) => {
  // Filtres du guide : ?code_pat=...&code_med=...
  const { code_pat, code_med, Date_Consultation } = req.query

  let sql = `
    SELECT
      c.no_Consultation,
      c.Id_Patient,
      p.Nom,
      p.Prenom,
      p.Sexe,
      p.Tel AS Tel_Patient,
      c.Nom_Prenom_medecin,
      m.code_med,
      m.specialite,
      c.Telephone,
      c.Poids,
      c.Taille_cm,
      c.Diagnostique,
      c.Date_Consultation
    FROM consultation c
    LEFT JOIN patient p ON c.Id_Patient = p.Id_Patient
    LEFT JOIN medecin m ON CONCAT(m.nom, ' ', m.prenom) = c.Nom_Prenom_medecin
    WHERE 1=1
  `
  const params = []

  if (code_pat) {
    sql += ' AND c.Id_Patient = ?'
    params.push(Number(code_pat))
  }
  if (code_med) {
    sql += ' AND m.code_med = ?'
    params.push(code_med)
  }
  if (Date_Consultation) {
    sql += ' AND c.Date_Consultation = ?'
    params.push(Date_Consultation)
  }

  sql += ' ORDER BY c.Date_Consultation DESC, c.no_Consultation DESC'

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(results)
  })
})

router.get('/:no_Consultation', (req, res) => {
  const { no_Consultation } = req.params
  const sql = `
    SELECT
      c.no_Consultation,
      c.Id_Patient,
      p.Nom,
      p.Prenom,
      p.Sexe,
      p.Tel AS Tel_Patient,
      c.Nom_Prenom_medecin,
      c.Telephone,
      c.Poids,
      c.Taille_cm,
      c.Diagnostique,
      c.Date_Consultation
    FROM consultation c
    LEFT JOIN patient p ON c.Id_Patient = p.Id_Patient
    WHERE c.no_Consultation = ?
  `

  db.query(sql, [Number(no_Consultation)], (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    if (results.length === 0) return res.status(404).json({ error: 'Consultation introuvable' })
    res.json(results[0])
  })
})

router.post('/', (req, res) => {
  const {
    Id_Patient,
    Nom_Prenom_medecin,
    Telephone,
    Poids,
    Taille_cm,
    Diagnostique,
    Date_Consultation
  } = req.body

  const dateCons = Date_Consultation || new Date().toISOString().slice(0, 10)
  const poidsVal = Poids == null || Poids === '' ? null : Number(Poids)
  const tailleVal = Taille_cm == null || Taille_cm === '' ? null : Number(Taille_cm)

  const sql = `
    INSERT INTO consultation
      (Id_Patient, Nom_Prenom_medecin, Telephone, Poids, Taille_cm, Diagnostique, Date_Consultation)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `

  db.query(
    sql,
    [Number(Id_Patient), Nom_Prenom_medecin, Telephone, poidsVal, tailleVal, Diagnostique, dateCons],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message })
      res.status(201).json({
        no_Consultation: result.insertId,
        Id_Patient: Number(Id_Patient),
        Nom_Prenom_medecin,
        Telephone,
        Poids: poidsVal,
        Taille_cm: tailleVal,
        Diagnostique,
        Date_Consultation: dateCons,
        message: 'Consultation enregistrée avec succès !'
      })
    }
  )
})

router.put('/:no_Consultation', (req, res) => {
  const { no_Consultation } = req.params
  const {
    Id_Patient,
    Nom_Prenom_medecin,
    Telephone,
    Poids,
    Taille_cm,
    Diagnostique,
    Date_Consultation
  } = req.body

  const poidsVal = Poids == null || Poids === '' ? null : Number(Poids)
  const tailleVal = Taille_cm == null || Taille_cm === '' ? null : Number(Taille_cm)

  const sql = `
    UPDATE consultation
    SET Id_Patient = ?, Nom_Prenom_medecin = ?, Telephone = ?, Poids = ?, Taille_cm = ?, Diagnostique = ?, Date_Consultation = ?
    WHERE no_Consultation = ?
  `

  db.query(
    sql,
    [
      Number(Id_Patient),
      Nom_Prenom_medecin,
      Telephone,
      poidsVal,
      tailleVal,
      Diagnostique,
      Date_Consultation,
      Number(no_Consultation)
    ],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message })
      if (result.affectedRows === 0)
        return res.status(404).json({ error: 'Consultation introuvable' })
      res.json({
        no_Consultation: Number(no_Consultation),
        Id_Patient: Number(Id_Patient),
        Nom_Prenom_medecin,
        Telephone,
        Poids: poidsVal,
        Taille_cm: tailleVal,
        Diagnostique,
        Date_Consultation,
        message: 'Consultation modifiée avec succès !'
      })
    }
  )
})

router.delete('/:no_Consultation', (req, res) => {
  const { no_Consultation } = req.params
  db.query(
    'DELETE FROM consultation WHERE no_Consultation = ?',
    [Number(no_Consultation)],
    (err, result) => {
      if (err && err.code === 'ER_ROW_IS_REFERENCED_2')
        return res.status(500).json({ error: 'Impossible de supprimer : cette consultation a encore des prescriptions.' })
      if (err) return res.status(500).json({ error: err.message })
      if (result.affectedRows === 0)
        return res.status(404).json({ error: 'Consultation introuvable' })
      res.json({ message: 'Consultation supprimée !' })
    }
  )
})

module.exports = router
