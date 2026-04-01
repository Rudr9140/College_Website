import React, { useState, useEffect } from 'react'
import { Award } from 'lucide-react'
import { motion } from 'framer-motion'
import { FaPlus, FaTimes, FaTrash } from 'react-icons/fa'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

export default function Achievements() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const [achievements, setAchievements] = useState([])
  const [loading, setLoading] = useState(true)

  const [showAddForm, setShowAddForm] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newYear, setNewYear] = useState(new Date().getFullYear().toString())

  useEffect(() => {
    fetchAchievements()
  }, [])

  const fetchAchievements = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase.from('achievements').select('*').order('created_at', { ascending: false })
      if (error) {
        console.error("Failed to fetch achievements:", error)
        setAchievements([])
      } else {
        setAchievements(data || [])
      }
    } catch(err) {
      setAchievements([])
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    if(!newTitle || !newDesc || !newYear) return

    const newItem = { title: newTitle, description: newDesc, year: newYear }
    try {
      const { data, error } = await supabase.from('achievements').insert([newItem]).select()
      if (error) {
        console.error("Insert error:", error);
        alert("Failed to save achievement! Please ensure you ran the latest SQL script in Supabase.");
        return;
      }
      if (data) {
        setAchievements([data[0], ...achievements])
      }
      setShowAddForm(false)
      setNewTitle('')
      setNewDesc('')
      setNewYear(new Date().getFullYear().toString())
    } catch(err) {}
  }

  const handleDelete = async (id) => {
    try {
      if(id) {
        const { error } = await supabase.from('achievements').delete().eq('id', id)
        if (error) {
          alert("Error deleting. Please check Supabase RLS policies.");
          return;
        }
      }
      setAchievements(achievements.filter(ev => ev.id !== id))
    } catch(err) {}
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div initial={{opacity: 0, y: -20}} animate={{opacity: 1, y: 0}} className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Our Achievements</h1>
        <p className="mt-4 text-lg text-slate-600">Celebrating the extraordinary milestones of our institution and students.</p>
      </motion.div>

      {isAdmin && (
        <div className="mb-10 max-w-2xl mx-auto">
          {!showAddForm ? (
            <button onClick={() => setShowAddForm(true)} className="flex items-center gap-2 mx-auto bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition shadow-sm font-medium">
              <FaPlus /> Add Achievement
            </button>
          ) : (
            <motion.form initial={{scale: 0.95, opacity: 0}} animate={{scale: 1, opacity: 1}} onSubmit={handleAdd} className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 space-y-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-bold text-slate-900">Add New Achievement</h3>
                <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600"><FaTimes /></button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-3">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                  <input required type="text" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Year</label>
                  <input required type="text" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={newYear} onChange={e => setNewYear(e.target.value)} />
                </div>
                <div className="md:col-span-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <textarea required rows={3} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={newDesc} onChange={e => setNewDesc(e.target.value)} />
                </div>
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700">Save Achievement</button>
            </motion.form>
          )}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading achievements...</div>
      ) : (
        <div className="grid gap-6">
          {achievements.map((item, i) => (
            <motion.div 
              key={item.id || i}
              initial={{opacity: 0, y: 20}}
              whileInView={{opacity: 1, y: 0}}
              transition={{delay: i * 0.1}}
              viewport={{once: true}}
              className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row gap-6 items-start hover:shadow-md hover:-translate-y-1 transition-all duration-300 relative group"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-100 to-yellow-50 text-yellow-600 rounded-2xl flex items-center justify-center shrink-0 shadow-inner">
                <Award className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <div className="flex items-center flex-wrap gap-2 sm:gap-4 mb-2">
                  <h3 className="text-2xl font-bold text-slate-900 leading-tight">{item.title}</h3>
                  <span className="px-3 py-1 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-full text-sm font-bold shadow-sm">{item.year}</span>
                </div>
                <p className="text-slate-600 leading-relaxed text-lg">{item.description}</p>
              </div>
              {isAdmin && (
                <button onClick={() => handleDelete(item.id)} className="absolute top-4 right-4 text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100" title="Delete Achievement">
                  <FaTrash />
                </button>
              )}
            </motion.div>
          ))}
          {achievements.length === 0 && <div className="text-center py-10 text-slate-500">No achievements recorded.</div>}
        </div>
      )}
    </div>
  )
}
