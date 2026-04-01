import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import ManageUsers from '../Admin/ManageUsers'
import { Shield, BookOpen, TrendingUp, CheckCircle, Clock, Award } from 'lucide-react'
import { supabase } from '../../lib/supabase'

export default function Dashboard() {
  const { user } = useAuth()
  const [recentNotices, setRecentNotices] = useState([])

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const { data, error } = await supabase.from('events').select('*').order('created_at', { ascending: false }).limit(3)
        if (!error && data) {
          setRecentNotices(data)
        }
      } catch (err) {
        console.error(err)
      }
    }
    fetchRecent()
  }, [])

  if (!user) return null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Welcome, {user.full_name || user.user_id}</h1>
        <p className="text-slate-500 mt-2 flex items-center">
          {user.role === 'admin' ? (
            <><Shield className="w-4 h-4 mr-1 text-blue-600" /> Administrator Account</>
          ) : (
            <><BookOpen className="w-4 h-4 mr-1 text-green-600" /> Student Account</>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {user.role === 'student' && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-6">
              <h2 className="text-xl font-semibold mb-6 text-slate-800">Academic Performance Overview</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100/50 text-center">
                  <div className="flex justify-center mb-2"><TrendingUp className="text-blue-500 w-6 h-6"/></div>
                  <div className="text-2xl font-bold text-slate-800">8.94</div>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mt-1">Current SGPA</div>
                </div>
                <div className="bg-green-50/50 p-4 rounded-xl border border-green-100/50 text-center">
                  <div className="flex justify-center mb-2"><CheckCircle className="text-green-500 w-6 h-6"/></div>
                  <div className="text-2xl font-bold text-slate-800">92%</div>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mt-1">Attendance</div>
                </div>
                <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100/50 text-center">
                  <div className="flex justify-center mb-2"><Clock className="text-purple-500 w-6 h-6"/></div>
                  <div className="text-2xl font-bold text-slate-800">145</div>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mt-1">Credits Earned</div>
                </div>
                <div className="bg-yellow-50/50 p-4 rounded-xl border border-yellow-100/50 text-center">
                  <div className="flex justify-center mb-2"><Award className="text-yellow-500 w-6 h-6"/></div>
                  <div className="text-2xl font-bold text-slate-800">12</div>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mt-1">Assignments</div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-xl font-semibold mb-4 text-slate-800">Recent Notices</h2>
            <div className="space-y-4">
              {recentNotices.length > 0 ? (
                recentNotices.map(notice => (
                  <div key={notice.id} className="p-4 bg-blue-50/50 rounded-lg border border-blue-100 transition-colors hover:bg-blue-50">
                    <div className="flex justify-between items-start">
                      <h4 className="font-medium text-blue-900">{notice.title}</h4>
                      <span className="text-xs bg-blue-200 text-blue-700 px-2.5 py-1 rounded font-semibold uppercase tracking-wide">{notice.type}</span>
                    </div>
                    <p className="text-sm text-blue-700 mt-1 font-medium">{notice.event_date}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-500 text-sm">No recent notices posted yet.</div>
              )}
            </div>
          </div>
        </div>
        
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-xl font-semibold mb-4 text-slate-800">Your Profile</h2>
            <div className="space-y-3">
              <div>
                <span className="text-sm text-slate-500 block">User ID</span>
                <span className="font-medium text-slate-900">{user.user_id}</span>
              </div>
              <div>
                <span className="text-sm text-slate-500 block">Email</span>
                <span className="font-medium text-slate-900">{user.email}</span>
              </div>
              <div>
                <span className="text-sm text-slate-500 block">Role</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize bg-slate-100 text-slate-800">
                  {user.role}
                </span>
              </div>
            </div>
          </div>

          {user.role === 'admin' && (
            <ManageUsers />
          )}
        </div>
      </div>
    </div>
  )
}
