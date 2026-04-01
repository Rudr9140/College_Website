import React, { useState, useEffect } from 'react'
import { Calendar } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaPlus, FaTimes, FaTrash } from 'react-icons/fa'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

export default function Notices() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)

  const [showAddForm, setShowAddForm] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newDate, setNewDate] = useState('')
  const [newType, setNewType] = useState('Technical')
  const [newBlog, setNewBlog] = useState('')

  const [selectedNotice, setSelectedNotice] = useState(null)

  useEffect(() => {
    fetchNotices()
  }, [])

  const fetchNotices = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase.from('events').select('*').order('created_at', { ascending: false })
      if (error) {
        console.error("Failed to fetch notices:", error);
        setNotices([])
      } else {
        setNotices(data || [])
      }
    } catch(err) {
      setNotices([])
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    if(!newTitle || !newDate || !newType) return

    const newItem = { title: newTitle, event_date: newDate, type: newType, blog_content: newBlog }
    try {
      const { data, error } = await supabase.from('events').insert([newItem]).select()
      if (error) {
        console.error("Insert error:", error);
        alert("Failed to save notice! Please ensure you ran the latest SQL script in Supabase.");
        return;
      }
      if (data) {
        setNotices([data[0], ...notices])
      }
      setShowAddForm(false)
      setNewTitle('')
      setNewDate('')
      setNewType('Technical')
      setNewBlog('')
    } catch(err) {}
  }

  const handleDelete = async (id) => {
    try {
      if(id) {
        const { error } = await supabase.from('events').delete().eq('id', id)
        if (error) {
          alert("Error deleting. Please check Supabase RLS policies.");
          return;
        }
      }
      setNotices(notices.filter(ev => ev.id !== id))
    } catch(err) {}
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div initial={{opacity: 0, y: -20}} animate={{opacity: 1, y: 0}} className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Notice Board</h1>
        <p className="mt-4 text-lg text-slate-600">Stay updated with the latest announcements, events, and notices.</p>
      </motion.div>

      {isAdmin && (
        <div className="mb-10 max-w-2xl mx-auto">
          {!showAddForm ? (
            <button onClick={() => setShowAddForm(true)} className="flex items-center gap-2 mx-auto bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition shadow-sm font-medium">
              <FaPlus /> Add Notice
            </button>
          ) : (
            <motion.form initial={{scale: 0.95, opacity: 0}} animate={{scale: 1, opacity: 1}} onSubmit={handleAdd} className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 space-y-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-bold text-slate-900">Add New Notice</h3>
                <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600"><FaTimes /></button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Notice Title</label>
                  <input required type="text" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                  <input required type="date" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={newDate} onChange={e => setNewDate(e.target.value)} />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <select className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none" value={newType} onChange={e => setNewType(e.target.value)}>
                    <option>Technical</option>
                    <option>Cultural</option>
                    <option>Ceremony</option>
                    <option>Networking</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Notice Details / Blog</label>
                  <textarea rows={4} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={newBlog} onChange={e => setNewBlog(e.target.value)} placeholder="Write the full details, circular, or relevant blog..." />
                </div>
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700">Save Notice</button>
            </motion.form>
          )}
        </div>
      )}
      
      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading notices...</div>
      ) : (
        <div className="space-y-4">
          {notices.map((notice, i) => (
            <motion.div 
              key={notice.id || i}
              initial={{opacity: 0, x: -20}}
              whileInView={{opacity: 1, x: 0}}
              transition={{delay: i * 0.1}}
              viewport={{once: true}}
              className="relative flex flex-col sm:flex-row sm:items-center bg-white p-6 rounded-2xl shadow-sm hover:shadow-md border border-slate-100 hover:border-blue-200 transition-all duration-300"
            >
              <div className="flex-shrink-0 mb-4 sm:mb-0 sm:mr-6 flex items-center justify-center w-16 h-16 bg-blue-50 text-blue-600 rounded-xl">
                <Calendar className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-xl font-bold text-slate-900 hidden sm:block">{notice.title}</h3>
                  <h3 className="text-lg font-bold text-slate-900 block sm:hidden">{notice.title}</h3>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 uppercase tracking-wide">
                    {notice.type}
                  </span>
                </div>
                <p className="text-slate-500 font-medium">
                  {notice.event_date}
                </p>
              </div>
              <div className="mt-4 sm:mt-0 flex items-center gap-3">
                <button onClick={() => setSelectedNotice(notice)} className="text-sm font-medium text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-5 py-2.5 rounded-lg transition-colors">
                  View Details
                </button>
                {isAdmin && (
                  <button onClick={() => handleDelete(notice.id)} className="bg-red-50 text-red-600 p-2.5 rounded-lg hover:bg-red-100 transition-colors" title="Delete Notice">
                    <FaTrash />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
          {notices.length === 0 && <div className="text-center py-10 text-slate-500">No notices currently available. Check back soon!</div>}
        </div>
      )}

      <AnimatePresence>
        {selectedNotice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setSelectedNotice(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-start">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 uppercase tracking-wide mb-3">
                    {selectedNotice.type}
                  </span>
                  <h2 className="text-3xl font-bold text-slate-900">{selectedNotice.title}</h2>
                  <p className="text-slate-500 font-medium mt-1 flex items-center gap-2">
                    <Calendar size={16} /> {selectedNotice.event_date}
                  </p>
                </div>
                <button onClick={() => setSelectedNotice(null)} className="text-slate-400 hover:bg-slate-100 rounded-full p-2 transition-colors">
                  <FaTimes size={20} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto bg-slate-50 flex-1">
                {selectedNotice.blog_content ? (
                  <div className="prose prose-slate max-w-none whitespace-pre-wrap">
                    {selectedNotice.blog_content}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-400">
                    No additional details provided for this notice.
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
