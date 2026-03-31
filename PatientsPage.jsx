import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { patientAPI } from '../services/api'
import { PATS } from '../utils/mockData'
import { fmtKsh, formatDate, stBadge } from '../utils/helpers'
import PatientForm from '../components/PatientForm'

export default function PatientsPage() {
  const { toast } = useApp()
  const [patients, setPatients] = useState(PATS)
  const [filteredPatients, setFilteredPatients] = useState(PATS)
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)

  // Load patients on mount
  useEffect(() => {
    loadPatients()
  }, [])

  // Filter patients on search
  useEffect(() => {
    filterPatients(searchQuery)
  }, [searchQuery])

  async function loadPatients() {
    try {
      setLoading(true)
      // Uncomment this when API is ready:
      // const data = await patientAPI.list()
      // setPatients(data)
      // For now using mock data
      setPatients(PATS)
    } catch (err) {
      toast('Failed to load patients', 'err')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  function filterPatients(query) {
    if (!query) {
      setFilteredPatients(patients)
    } else {
      const lowercaseQuery = query.toLowerCase()
      const filtered = patients.filter(
        (p) =>
          p.name.toLowerCase().includes(lowercaseQuery) ||
          p.id.toLowerCase().includes(lowercaseQuery) ||
          p.cond.toLowerCase().includes(lowercaseQuery)
      )
      setFilteredPatients(filtered)
    }
  }

  async function handlePatientCreated() {
    setShowForm(false)
    await loadPatients()
    toast('Patient registered successfully', 'ok')
  }

  // Get badge class name for status
  const getStatusBadgeClass = (status) => {
    const badges = {
      'Active': 'badge bg',
      'Stable': 'badge bg',
      'Critical': 'badge br',
      'Deceased': 'badge br',
    }
    return badges[status] || 'badge bn'
  }

  return (
    <div className="sec on">
      <div className="ph">
        <div>
          <h2>
            Patient <span>Records</span>
          </h2>
          <p id="patCnt">{filteredPatients.length} patients</p>
        </div>
        <div className="ph-acts">
          <input
            type="text"
            className="inp"
            placeholder="🔍 Search patients…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '220px' }}
          />
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            ＋ Register
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card mb-1">
          <div className="card-hd">
            <h3>Register New Patient</h3>
          </div>
          <div className="card-bd">
            <PatientForm onSuccess={handlePatientCreated} />
          </div>
        </div>
      )}

      <div className="card">
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>ID</th>
                <th>Age/Sex</th>
                <th>Condition</th>
                <th>Last Visit</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                    Loading patients…
                  </td>
                </tr>
              ) : filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                    No patients found
                  </td>
                </tr>
              ) : (
                filteredPatients.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.name}</strong>
                    </td>
                    <td>
                      <code>{p.id}</code>
                    </td>
                    <td>{p.age + '/' + p.sex}</td>
                    <td>{p.cond}</td>
                    <td>{p.visit}</td>
                    <td>
                      <span className={getStatusBadgeClass(p.status)}>
                        <span className="bdot"></span>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
