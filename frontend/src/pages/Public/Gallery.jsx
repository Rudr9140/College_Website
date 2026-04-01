import React, { useState, useEffect } from "react";
import "./Gallery.css";
import { motion, AnimatePresence } from "framer-motion";
import { FaTimes, FaChevronLeft, FaChevronRight, FaPlus, FaTrash, FaUpload, FaImage } from "react-icons/fa";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../context/AuthContext";

export default function Gallery() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedItemIndex, setSelectedItemIndex] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Admin form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");
  const [newCollectionDesc, setNewCollectionDesc] = useState("");
  
  // DND states
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [collectionFiles, setCollectionFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const fetchGallery = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('gallery').select('*').order('created_at', { ascending: false });
      if (error) {
        console.error("Failed to fetch gallery:", error);
        setImages([]);
      } else {
        setImages(data || []);
      }
    } catch (error) {
      console.error("Failed to fetch gallery:", error);
      setImages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleThumbnailDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setThumbnailFile(e.dataTransfer.files[0]);
    }
  };

  const handleCollectionDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      setCollectionFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleAddCollection = async (e) => {
    e.preventDefault();
    if (!newCollectionName || !thumbnailFile) {
      alert("Please provide a collection name and a thumbnail image.");
      return;
    }
    
    setUploading(true);

    try {
      // Helper function to upload an image
      const uploadImage = async (file) => {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `collections/${fileName}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('gallery')
          .upload(filePath, file);

        if (!uploadError && uploadData) {
          const { data: urlData } = supabase.storage.from('gallery').getPublicUrl(filePath);
          return urlData?.publicUrl || null;
        }
        console.error("Upload error:", uploadError);
        return null;
      };

      // 1. Upload Thumbnail
      const thumbUrl = await uploadImage(thumbnailFile);
      if (!thumbUrl) throw new Error("Thumbnail upload failed");

      // 2. Upload Collection files
      const collectionUrls = [];
      for (const file of collectionFiles) {
        const colUrl = await uploadImage(file);
        if (colUrl) collectionUrls.push(colUrl);
      }

      const finalUrlsArray = [thumbUrl, ...collectionUrls];

      const newItem = {
        event_name: newCollectionName,
        event_description: newCollectionDesc,
        image_urls: finalUrlsArray
      };

      const { data, error } = await supabase.from('gallery').insert([newItem]).select();
      if (!error && data) {
        setImages([data[0], ...images]);
      } else {
        setImages([newItem, ...images]);
      }
      
      // Reset Form
      setShowAddForm(false);
      setNewCollectionName("");
      setNewCollectionDesc("");
      setThumbnailFile(null);
      setCollectionFiles([]);
    } catch (err) {
      console.error(err);
      alert("Failed to upload images. Check console for details.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (e, ind) => {
    e.stopPropagation();
    const item = images[ind];
    if (item.id) {
       const { error } = await supabase.from('gallery').delete().eq('id', item.id);
       if (error) {
         console.error("Delete error:", error);
         alert("Error deleting. Make sure Supabase RLS policies allow Deletes for authenticated users.");
         return;
       }
       
       // Try to delete files from storage based on their URLs
       if (item.image_urls) {
         try {
           const filePaths = item.image_urls.map(url => {
             // Extract 'collections/filename.ext' from the public URL
             const parts = url.split('/gallery/');
             return parts.length > 1 ? parts[1] : null;
           }).filter(Boolean);
           
           if (filePaths.length > 0) {
             await supabase.storage.from('gallery').remove(filePaths);
           }
         } catch(err) {
           console.error("Failed purging files", err);
         }
       }
    }
    setImages(images.filter((_, i) => i !== ind));
  }

  const openModal = (index) => {
    setSelectedItemIndex(index);
    setCurrentImageIndex(0);
  };

  const closeModal = () => {
    setSelectedItemIndex(null);
    setCurrentImageIndex(0);
  };

  const getImages = (item) => {
    if (!item) return [];
    return Array.isArray(item.image_urls) ? item.image_urls : [item.image_urls];
  };

  const handleNext = (e) => {
    e?.stopPropagation();
    if (selectedItemIndex === null) return;
    const itemImages = getImages(images[selectedItemIndex]);
    if (itemImages.length <= 1) return;
    setCurrentImageIndex((prev) => (prev + 1) % itemImages.length);
  };

  const handlePrev = (e) => {
    e?.stopPropagation();
    if (selectedItemIndex === null) return;
    const itemImages = getImages(images[selectedItemIndex]);
    if (itemImages.length <= 1) return;
    setCurrentImageIndex(
      (prev) => (prev - 1 + itemImages.length) % itemImages.length
    );
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (selectedItemIndex === null) return;
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "Escape") closeModal();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedItemIndex, currentImageIndex]);

  const selectedItem = selectedItemIndex !== null ? images[selectedItemIndex] : null;
  const currentImages = getImages(selectedItem);
  const currentImageSrc = currentImages[currentImageIndex] || "";

  return (
    <div className="gallery-page">
      <div className="gallery-header">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Event Gallery</h1>
        <p className="mt-4 text-lg text-slate-600">
          Glimpses behind the curtain of Zenith College of Engineering.
        </p>
      </div>

      {isAdmin && (
        <div className="mb-12 max-w-3xl mx-auto">
          {!showAddForm ? (
            <button 
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-2 mx-auto bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition shadow-md font-medium"
            >
              <FaPlus /> Add New Gallery Collection
            </button>
          ) : (
            <form onSubmit={handleAddCollection} className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
                <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-2"><FaImage className="text-blue-500" /> New Collection</h3>
                <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-red-500 transition-colors p-2 bg-slate-50 rounded-full">
                  <FaTimes />
                </button>
              </div>
              
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Collection Name*</label>
                    <input required type="text" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none text-slate-900" value={newCollectionName} onChange={e => setNewCollectionName(e.target.value)} placeholder="e.g. Annual Fest 2026" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
                    <input type="text" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none text-slate-900" value={newCollectionDesc} onChange={e => setNewCollectionDesc(e.target.value)} placeholder="Brief summary of the event" />
                  </div>
                </div>

                <div className="pt-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Thumbnail Cover Image* <span className="text-slate-400 font-normal">(Drag & Drop or Click)</span></label>
                  <div 
                    onDragOver={handleDragOver}
                    onDrop={handleThumbnailDrop}
                    className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 rounded-xl p-8 text-center transition-colors cursor-pointer relative"
                  >
                    <input type="file" accept="image/*" onChange={(e) => { if(e.target.files?.length) setThumbnailFile(e.target.files[0]) }} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    <FaUpload className="mx-auto text-3xl text-slate-400 mb-3" />
                    {thumbnailFile ? (
                      <p className="font-medium text-blue-600">Selected: {thumbnailFile.name}</p>
                    ) : (
                      <p className="text-slate-500 text-sm">Drop your main thumbnail image here, or browse.</p>
                    )}
                  </div>
                </div>

                <div className="pt-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Collection Images <span className="text-slate-400 font-normal">(Optional, Select Multiple)</span></label>
                  <div 
                    onDragOver={handleDragOver}
                    onDrop={handleCollectionDrop}
                    className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 rounded-xl p-8 text-center transition-colors cursor-pointer relative"
                  >
                    <input type="file" multiple accept="image/*" onChange={(e) => { if(e.target.files) setCollectionFiles(Array.from(e.target.files)) }} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    <FaImage className="mx-auto text-3xl text-slate-400 mb-3" />
                    {collectionFiles.length > 0 ? (
                      <p className="font-medium text-blue-600">{collectionFiles.length} additional images selected.</p>
                    ) : (
                      <p className="text-slate-500 text-sm">Drop the rest of the gallery images here.</p>
                    )}
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={uploading}
                  className={`w-full mt-6 py-3.5 rounded-xl font-bold text-white shadow-sm flex items-center justify-center transition-all ${uploading ? 'bg-blue-400 cursor-not-allowed scale-[0.99]' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-md hover:-translate-y-0.5'}`}
                >
                  {uploading ? (
                    <><span className="animate-spin mr-2">C</span> Uploading Files & Saving...</>
                  ) : 'Upload and Publish Collection'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-500 min-h-[50vh]">Loading gallery...</div>
      ) : (
        <div className="gallery-grid">
          {images.map((item, index) => {
            const itemImages = getImages(item);
            return (
              <motion.div
                key={item.id || index}
                className="gallery-item shadow-none hover:shadow-xl transition-all duration-300"
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05, duration: 0.4 }}
                viewport={{ once: true }}
                onClick={() => openModal(index)}
              >
                <img src={itemImages[0]} alt={item.event_name} loading="lazy" />
                <div className="gallery-overlay">
                  <h3>{item.event_name}</h3>
                  <p>{item.event_description}</p>
                  {itemImages.length > 1 && (
                    <span className="gallery-count">
                      {itemImages.length} Photos
                    </span>
                  )}
                  {isAdmin && (
                    <button 
                      onClick={(e) => handleDelete(e, index)}
                      className="absolute top-4 left-4 bg-red-600/90 backdrop-blur-sm text-white p-2.5 rounded-full hover:bg-red-700 transition-colors z-10 shadow-sm"
                      title="Delete Collection"
                    >
                      <FaTrash size={14} />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
          {images.length === 0 && (
            <div className="col-span-full text-center py-16">
              <FaImage className="mx-auto text-6xl text-slate-200 mb-4" />
              <p className="text-xl font-semibold text-slate-500">No Gallery Collections</p>
              <p className="text-slate-400 mt-2">Check back later for event highlights!</p>
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {selectedItem && (
          <motion.div
            className="gallery-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
          >
            <motion.div
              className="gallery-modal-content"
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="gallery-modal-close" onClick={closeModal} title="Close">
                <FaTimes />
              </button>

              <div className="gallery-modal-image group">
                {currentImages.length > 1 && (
                  <button className="gallery-nav-btn prev opacity-0 group-hover:opacity-100" onClick={handlePrev}>
                    <FaChevronLeft />
                  </button>
                )}

                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentImageSrc}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    src={currentImageSrc}
                    alt={selectedItem.event_name}
                  />
                </AnimatePresence>

                {currentImages.length > 1 && (
                  <button className="gallery-nav-btn next opacity-0 group-hover:opacity-100" onClick={handleNext}>
                    <FaChevronRight />
                  </button>
                )}

                {currentImages.length > 1 && (
                  <div className="gallery-counter shadow-sm">
                    {currentImageIndex + 1} / {currentImages.length}
                  </div>
                )}
              </div>

              <div className="gallery-modal-details">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <h2 className="font-bold">{selectedItem.event_name}</h2>
                  <p>{selectedItem.event_description}</p>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
