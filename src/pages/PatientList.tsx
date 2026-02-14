import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Badge, Button } from '../components/ui'
import { MainLayout } from '../components/layout'
import { usePatientsWithRisk } from '../hooks/useDatabase'
import { getRelativeTime, getRiskLevel } from '../lib/utils'
import {
  Search,
  Filter,
  Plus,
  Eye,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Loader2,
  X,
} from 'lucide-react'
import type { Condition, RiskLevel } from '../types'
import { supabase } from '../lib/supabase'

export default function PatientList() {
  const navigate = useNavigate()
  const { patients, loading, refetch } = usePatientsWithRisk()
  const [searchQuery, setSearchQuery] = useState('')
  const [conditionFilter, setConditionFilter] = useState<Condition | 'all'>('all')
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'all'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10
  
  // Add patient modal state
  const [showAddModal, setShowAddModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newPatient, setNewPatient] = useState({
    name: '',
    mrn: '',
    age: '',
    sex: 'M' as 'M' | 'F',
    bed: '',
    condition: 'sepsis' as Condition,
  })

  // Filter patients
  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.mrn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.bed.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCondition =
      conditionFilter === 'all' || patient.condition === conditionFilter

    const risk = (patient.riskPrediction?.horizon24h || 0) * 100
    const patientRiskLevel = getRiskLevel(risk)
    const matchesRisk = riskFilter === 'all' || patientRiskLevel === riskFilter

    return matchesSearch && matchesCondition && matchesRisk
  })

  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage)
  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const riskBadgeVariant: Record<RiskLevel, 'critical' | 'high' | 'moderate' | 'low'> = {
    critical: 'critical',
    high: 'high',
    moderate: 'moderate',
    low: 'low',
  }

  // Handle adding a new patient
  const handleAddPatient = async () => {
    if (!newPatient.name || !newPatient.mrn || !newPatient.age || !newPatient.bed) {
      alert('Please fill in all required fields')
      return
    }

    setIsSubmitting(true)
    try {
      // Generate a unique ID
      const patientId = `P${String(patients.length + 1).padStart(3, '0')}`
      
      // Insert patient into Supabase
      const { error } = await supabase.from('patients').insert({
        id: patientId,
        name: newPatient.name,
        mrn: newPatient.mrn,
        age: parseInt(newPatient.age),
        sex: newPatient.sex,
        bed: newPatient.bed,
        condition: newPatient.condition,
        admission_date: new Date().toISOString(),
        last_update: new Date().toISOString(),
      })

      if (error) throw error

      // Also insert initial vital signs
      await supabase.from('vital_signs').insert({
        patient_id: patientId,
        timestamp: new Date().toISOString(),
        heart_rate: 80,
        respiratory_rate: 16,
        blood_pressure_systolic: 120,
        blood_pressure_diastolic: 80,
        map: 93,
        sp_o2: 98,
        temperature: 37.0,
      })

      // Insert initial lab values
      await supabase.from('lab_values').insert({
        patient_id: patientId,
        timestamp: new Date().toISOString(),
        lactate: 1.2,
        creatinine: 1.0,
        wbc: 8.5,
        sodium: 140,
        potassium: 4.0,
      })

      // Reset form and close modal
      setNewPatient({
        name: '',
        mrn: '',
        age: '',
        sex: 'M',
        bed: '',
        condition: 'sepsis',
      })
      setShowAddModal(false)
      
      // Refetch patients
      if (refetch) refetch()
      
      alert('Patient added successfully!')
    } catch (error) {
      console.error('Error adding patient:', error)
      alert('Failed to add patient. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-neon-teal animate-spin mx-auto mb-4" />
            <p className="text-text-secondary">Loading patients...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-deep-charcoal">Patient List</h1>
            <p className="text-text-secondary mt-1">
              Manage and monitor all ICU patients
            </p>
          </div>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add New Patient
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <div className="flex flex-wrap items-center gap-4">
            {/* Search */}
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                <input
                  type="text"
                  placeholder="Search by name, MRN, or bed..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-soft-grey/50 border border-transparent rounded-lg text-deep-charcoal placeholder:text-text-secondary focus:outline-none focus:border-neon-teal focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Condition Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-text-secondary" />
              <select
                value={conditionFilter}
                onChange={(e) => setConditionFilter(e.target.value as Condition | 'all')}
                className="px-3 py-2 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
              >
                <option value="all">All Conditions</option>
                <option value="sepsis">Sepsis</option>
                <option value="adhf">Heart Failure</option>
              </select>
            </div>

            {/* Risk Filter */}
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value as RiskLevel | 'all')}
              className="px-3 py-2 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
            >
              <option value="all">All Risk Levels</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="moderate">Moderate</option>
              <option value="low">Low</option>
            </select>
          </div>
        </Card>

        {/* Patient Table */}
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-soft-grey bg-soft-grey/30">
                  <th className="text-left py-4 px-6 text-sm font-semibold text-neutral-grey">
                    <input type="checkbox" className="rounded border-soft-grey" />
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-neutral-grey">Patient Name</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-neutral-grey">MRN</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-neutral-grey">Age/Sex</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-neutral-grey">Bed</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-neutral-grey">Condition</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-neutral-grey">24h Risk</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-neutral-grey">Last Update</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-neutral-grey">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedPatients.map((patient) => {
                  const risk = Math.round((patient.riskPrediction?.horizon24h || 0) * 100)
                  const riskLevel = getRiskLevel(risk)

                  return (
                    <tr
                      key={patient.id}
                      className={`border-b border-soft-grey/50 hover:bg-soft-grey/20 transition-colors cursor-pointer ${
                        riskLevel === 'critical' ? 'bg-critical-red/5' : ''
                      }`}
                      onClick={() => navigate(`/patient/${patient.id}`)}
                    >
                      <td className="py-4 px-6" onClick={(e) => e.stopPropagation()}>
                        <input type="checkbox" className="rounded border-soft-grey" />
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-medium text-deep-charcoal">{patient.name}</div>
                      </td>
                      <td className="py-4 px-6 font-mono text-sm text-text-secondary">{patient.mrn}</td>
                      <td className="py-4 px-6 text-text-secondary">{patient.age}y {patient.sex}</td>
                      <td className="py-4 px-6 font-medium">{patient.bed}</td>
                      <td className="py-4 px-6">
                        <Badge variant={patient.condition === 'sepsis' ? 'sepsis' : 'adhf'} size="sm">
                          {patient.condition === 'sepsis' ? 'Sepsis' : 'ADHF'}
                        </Badge>
                      </td>
                      <td className="py-4 px-6">
                        <Badge variant={riskBadgeVariant[riskLevel]} pulse={riskLevel === 'critical'}>
                          {risk}%
                        </Badge>
                      </td>
                      <td className="py-4 px-6 text-sm text-text-secondary">
                        {getRelativeTime(patient.lastUpdate)}
                      </td>
                      <td className="py-4 px-6" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => navigate(`/patient/${patient.id}`)}
                            className="p-2 hover:bg-soft-grey rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4 text-neutral-grey" />
                          </button>
                          <button className="p-2 hover:bg-soft-grey rounded-lg transition-colors">
                            <MoreVertical className="w-4 h-4 text-neutral-grey" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-soft-grey">
            <p className="text-sm text-text-secondary">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
              {Math.min(currentPage * itemsPerPage, filteredPatients.length)} of{' '}
              {filteredPatients.length} patients
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 hover:bg-soft-grey rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === page
                      ? 'bg-neon-teal text-white'
                      : 'hover:bg-soft-grey text-neutral-grey'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 hover:bg-soft-grey rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </Card>

        {/* Add Patient Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 animate-fade-in">
              <div className="flex items-center justify-between p-6 border-b border-soft-grey">
                <h2 className="text-xl font-bold text-deep-charcoal">Add New Patient</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 hover:bg-soft-grey rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-neutral-grey" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-grey mb-1">
                    Patient Name *
                  </label>
                  <input
                    type="text"
                    value={newPatient.name}
                    onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                    placeholder="Enter patient name"
                    className="w-full px-4 py-2 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-grey mb-1">
                      MRN *
                    </label>
                    <input
                      type="text"
                      value={newPatient.mrn}
                      onChange={(e) => setNewPatient({ ...newPatient, mrn: e.target.value })}
                      placeholder="e.g., MRN-12345"
                      className="w-full px-4 py-2 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-grey mb-1">
                      Bed *
                    </label>
                    <input
                      type="text"
                      value={newPatient.bed}
                      onChange={(e) => setNewPatient({ ...newPatient, bed: e.target.value })}
                      placeholder="e.g., ICU-101"
                      className="w-full px-4 py-2 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-grey mb-1">
                      Age *
                    </label>
                    <input
                      type="number"
                      value={newPatient.age}
                      onChange={(e) => setNewPatient({ ...newPatient, age: e.target.value })}
                      placeholder="Age"
                      min="0"
                      max="120"
                      className="w-full px-4 py-2 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-grey mb-1">
                      Sex *
                    </label>
                    <select
                      value={newPatient.sex}
                      onChange={(e) => setNewPatient({ ...newPatient, sex: e.target.value as 'M' | 'F' })}
                      className="w-full px-4 py-2 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                    >
                      <option value="M">Male</option>
                      <option value="F">Female</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral-grey mb-1">
                    Condition *
                  </label>
                  <select
                    value={newPatient.condition}
                    onChange={(e) => setNewPatient({ ...newPatient, condition: e.target.value as Condition })}
                    className="w-full px-4 py-2 bg-soft-grey/50 border border-transparent rounded-lg focus:outline-none focus:border-neon-teal"
                  >
                    <option value="sepsis">Sepsis</option>
                    <option value="adhf">Heart Failure (ADHF)</option>
                  </select>
                </div>
              </div>
              
              <div className="flex items-center justify-end gap-3 p-6 border-t border-soft-grey">
                <Button variant="outline" onClick={() => setShowAddModal(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddPatient} disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Patient
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  )
}
