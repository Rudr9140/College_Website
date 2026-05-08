import React, { useState, useEffect } from "react";
import { BookOpen, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import { FaPlus, FaTimes, FaTrash } from "react-icons/fa";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../context/AuthContext";

export default function Results() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newSemester, setNewSemester] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newUrl, setNewUrl] = useState("");

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("results")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        console.error("Failed to fetch results:", error);
        setResults([]);
      } else {
        setResults(data || []);
      }
    } catch (err) {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newSemester || !newDate || !newUrl) return;

    const newItem = {
      semester: newSemester,
      declared_date: newDate,
      result_url: newUrl,
    };
    try {
      const { data, error } = await supabase
        .from("results")
        .insert([newItem])
        .select();
      if (error) {
        console.error("Insert error:", error);
        alert(
          "Failed to save result! Please ensure you ran the latest SQL script in Supabase.",
        );
        return;
      }
      if (data) {
        setResults([data[0], ...results]);
      }
      setShowAddForm(false);
      setNewSemester("");
      setNewDate("");
      setNewUrl("");
    } catch (err) {}
  };

  const handleDelete = async (id) => {
    try {
      if (id) {
        const { error } = await supabase.from("results").delete().eq("id", id);
        if (error) {
          alert("Error deleting. Please check Supabase RLS policies.");
          return;
        }
      }
      setResults(results.filter((ev) => ev.id !== id));
    } catch (err) {}
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 text-center"
      >
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
          Academic Results
        </h1>
        <p className="mt-4 text-slate-600 text-lg">
          Check latest semester and supplementary examination results.
        </p>
      </motion.div>

      {isAdmin && (
        <div className="mb-10 max-w-2xl mx-auto">
          {!showAddForm ? (
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-2 mx-auto bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition shadow-sm font-medium"
            >
              <FaPlus /> Add PYP
            </button>
          ) : (
            <motion.form
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onSubmit={handleAdd}
              className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 space-y-4"
            >
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-bold text-slate-900">
                  Add New PYP
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <FaTimes />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Semester/Exam Name
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Semester 4/OOPs"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newSemester}
                    onChange={(e) => setNewSemester(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. 2 PYP, 2024-2025 & 2025-2026"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Drive Link (URL)
                  </label>
                  <input
                    required
                    type="url"
                    placeholder="https://drive.google.com/..."
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700"
              >
                Upload PYP
              </button>
            </motion.form>
          )}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading PYP's...</div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="divide-y divide-slate-100">
            {results.map((res, i) => (
              <motion.div
                key={res.id || i}
                initial={{ opacity: 0, opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                viewport={{ once: true }}
                className="p-6 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-slate-50 transition-colors gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      B.Tech {res.semester} Examination
                    </h3>
                    <p className="text-sm font-medium text-slate-500">
                      {res.declared_date}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 ml-16 sm:ml-0">
                  <a
                    href={res.result_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:text-blue-800 font-semibold text-sm flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg transition-colors"
                  >
                    View Paper <ExternalLink size={14} />
                  </a>
                  {isAdmin && (
                    <button
                      onClick={() => handleDelete(res.id)}
                      className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Result"
                    >
                      <FaTrash />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
            {results.length === 0 && (
              <div className="p-8 text-center text-slate-500">
                No PYP's uploaded yet.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
