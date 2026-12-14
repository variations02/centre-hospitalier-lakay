const express = require('express')
const router = express.Router()
const db = require('../db')

// GET /api/medecins  (?specialite=... optionnel)
router.get('/', (req, res) => {
  const { specialite } = req.query

  if (specialite) {
    db.query('SELECT * FROM medecin WHERE specialite = ? ORDER BY code_med', [specialite], (err, results) => {
      if (err) return res.status(500).json({ error: err.message })
      res.json(results)
    })
    return
  }

  db.query('SELECT * FROM medecin ORDER BY code_med', (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(results)
  })
})

// GET /api/medecins/:code_med
router.get('/:code_med', (req, res) => {
  const { code_med } = req.params
  db.query('SELECT * FROM medecin WHERE code_med = ?', [code_med], (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    if (results.length === 0) return res.status(404).json({ error: 'Médecin introuvable' })
    res.json(results[0])
  })
})

// POST /api/medecins  (le code est fourni, ex. MED01)
router.post('/', (req, res) => {
  const { code_med, nom, prenom, specialite, tel } = req.body
  const sql = 'INSERT INTO medecin (code_med, nom, prenom, specialite, tel) VALUES (?, ?, ?, ?, ?)'

  db.query(sql, [code_med, nom, prenom, specialite, tel], (err) => {
    if (err && err.code === 'ER_DUP_ENTRY')
      return res.status(500).json({ error: `Le code ${code_med} existe déjà.` })
    if (err) return res.status(500).json({ error: err.message })
    res.status(201).json({
      code_med,
      nom,
      prenom,
      specialite,
      tel,
      message: 'Médecin enregistré avec succès !'
    })
  })
})

// PUT /api/medecins/:code_med
router.put('/:code_med', (req, res) => {
  const { code_med } = req.params
  const { nom, prenom, specialite, tel } = req.body
  const sql = 'UPDATE medecin SET nom = ?, prenom = ?, specialite = ?, tel = ? WHERE code_med = ?'

  db.query(sql, [nom, prenom, specialite, tel, code_med], (err, result) => {
    if (err) return res.status(500).json({ error: err.message })
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Médecin introuvable' })
    res.json({
      code_med,
      nom,
      prenom,
      specialite,
      tel,
      message: 'Médecin modifié avec succès !'
    })
  })
})

// DELETE /api/medecins/:code_med
router.delete('/:code_med', (req, res) => {
  const { code_med } = req.params
  db.query('DELETE FROM medecin WHERE code_med = ?', [code_med], (err, result) => {
    if (err) return res.status(500).json({ error: err.message })
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Médecin introuvable' })
    res.json({ message: 'Médecin supprimé !' })
  })
})

module.exports = router
