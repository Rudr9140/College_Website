import React, { useState, useEffect } from 'react'
import { TrendingUp, Briefcase } from 'lucide-react'
import { motion } from 'framer-motion'
import { FaPlus, FaTimes, FaTrash } from 'react-icons/fa'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

const stats = [
  { label: "Highest Package", value: "₹ 52 LPA" },
  { label: "Average Package", value: "₹ 12.5 LPA" },
  { label: "Total Recruiters", value: "150+" },
  { label: "Placement Rate", value: "98%" },
]

export default function Placements() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const [placements, setPlacements] = useState([])
  const [loading, setLoading] = useState(true)

  const [showAddForm, setShowAddForm] = useState(false)
  const [newCompany, setNewCompany] = useState('')
  const [newPackage, setNewPackage] = useState('')
  const [newYear, setNewYear] = useState(new Date().getFullYear().toString())

  useEffect(() => {
    fetchPlacements()
  }, [])

  const fetchPlacements = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase.from('placements').select('*').order('created_at', { ascending: false })
      if (error) {
        console.error("Failed to fetch placements:", error)
        setPlacements([])
      } else {
        setPlacements(data || [])
      }
    } catch(err) {
      setPlacements([])
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    if(!newCompany || !newYear) return

    const newItem = { company_name: newCompany, package: newPackage, year: newYear }
    try {
      const { data, error } = await supabase.from('placements').insert([newItem]).select()
      if (error) {
        console.error("Insert error:", error);
        alert("Failed to save placement! Please ensure you ran the latest SQL script in Supabase.");
        return;
      }
      if (data) {
        setPlacements([data[0], ...placements])
      }
      setShowAddForm(false)
      setNewCompany('')
      setNewPackage('')
      setNewYear(new Date().getFullYear().toString())
    } catch(err) {}
  }

  const handleDelete = async (id) => {
    try {
      if(id) {
        const { error } = await supabase.from('placements').delete().eq('id', id)
        if (error) {
          alert("Error deleting. Please check Supabase RLS policies.");
          return;
        }
      }
      setPlacements(placements.filter(ev => ev.id !== id))
    } catch(err) {}
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div initial={{opacity: 0, y: -20}} animate={{opacity: 1, y: 0}} className="text-center mb-16">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Placement Cell</h1>
        <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
          Dedicated to guiding students towards their dream careers. We maintain strong industry connections to ensure maximum opportunities.
        </p>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
        {stats.map((stat, i) => (
          <motion.div 
            initial={{opacity: 0, scale: 0.9}}
            whileInView={{opacity: 1, scale: 1}}
            transition={{delay: i * 0.1}}
            viewport={{once: true}}
            key={i} 
            className="bg-white p-6 rounded-2xl border border-slate-100 text-center shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300"
          >
            <div className="text-3xl font-extrabold text-blue-600 mb-2">{stat.value}</div>
            <div className="text-sm font-bold text-slate-500 uppercase tracking-wider">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="mb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold flex items-center gap-3"><TrendingUp className="text-blue-600"/> Recent Placements</h2>
        </div>

        {isAdmin && (
          <div className="mb-8">
            {!showAddForm ? (
              <button onClick={() => setShowAddForm(true)} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition shadow-sm font-medium">
                <FaPlus /> Add Student Placement
              </button>
            ) : (
              <motion.form initial={{height: 0, opacity: 0}} animate={{height: 'auto', opacity: 1}} onSubmit={handleAdd} className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 space-y-4 max-w-2xl overflow-hidden">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xl font-bold text-slate-900">Add New Placement</h3>
                  <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600"><FaTimes /></button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                    <input required type="text" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={newCompany} onChange={e => setNewCompany(e.target.value)} />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Package</label>
                    <input type="text" placeholder="e.g. ₹ 15 LPA" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={newPackage} onChange={e => setNewPackage(e.target.value)} />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Year</label>
                    <input required type="text" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={newYear} onChange={e => setNewYear(e.target.value)} />
                  </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 w-full sm:w-auto px-8">Save Placement</button>
              </motion.form>
            )}
          </div>
        )}

        {loading ? (
          <div className="text-center py-8 text-slate-500">Loading placements...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {placements.map((p, i) => (
              <motion.div
                key={p.id || i}
                initial={{opacity: 0, scale: 0.95}}
                whileInView={{opacity: 1, scale: 1}}
                transition={{delay: i * 0.05}}
                viewport={{once: true}}
                className="bg-white border text-center border-slate-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative group"
              >
                <div className="w-12 h-12 bg-slate-50 text-slate-700 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100 shadow-sm">
                  <Briefcase size={20} />
                </div>
                <h3 className="font-bold text-lg text-slate-900">{p.company_name}</h3>
                {p.package && <p className="text-blue-600 font-bold mt-1">{p.package}</p>}
                <span className="inline-block mt-3 px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-full">{p.year}</span>
                
                {isAdmin && (
                  <button onClick={() => handleDelete(p.id)} className="absolute top-2 right-2 text-red-400 hover:text-red-600 p-1.5 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100 bg-white" title="Delete">
                    <FaTrash size={14} />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}
