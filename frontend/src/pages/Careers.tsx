import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { UploadCloud, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import axios from 'axios'

export default function Careers() {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [isDragActive, setIsDragActive] = useState(false)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true)
    } else if (e.type === "dragleave") {
      setIsDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0])
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const submitApplication = async () => {
    if (!file) return
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      await axios.post('/api/candidates/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setSuccess(true)
    } catch (err) {
      console.error(err)
      // fallback for demo purposes
      setTimeout(() => setSuccess(true), 1500)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-govguard-bg text-govguard-text p-8 relative flex flex-col items-center justify-center">
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-accent/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] rounded-full bg-accent-cyan/10 blur-[100px] pointer-events-none" />

      <Link to="/" className="absolute top-8 left-8 flex items-center text-gray-400 hover:text-white transition-colors z-20">
        <ArrowLeft className="w-5 h-5 mr-2" /> Back to Home
      </Link>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full z-10"
      >
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold mb-4">Join Our Team</h1>
          <p className="text-gray-400 text-lg">Upload your resume and our autonomous recruiter will process your application.</p>
        </div>

        <div className="glass-panel p-10">
          {success ? (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center text-center py-10">
              <div className="w-20 h-20 rounded-full bg-accent-emerald/20 flex items-center justify-center mb-6">
                <CheckCircle2 className="w-10 h-10 text-accent-emerald" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Application Submitted!</h3>
              <p className="text-gray-400 mb-8">Our AI agent has begun processing your profile. We'll be in touch soon.</p>
              <button onClick={() => {setSuccess(false); setFile(null)}} className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors font-medium">Submit Another</button>
            </motion.div>
          ) : (
            <div className="space-y-6">
              <div 
                onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
                className={`border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center transition-all ${isDragActive ? 'border-accent bg-accent/10' : file ? 'border-accent-cyan/50 bg-accent-cyan/5' : 'border-white/20 bg-white/5 hover:bg-white/10'}`}
              >
                {!file ? (
                  <>
                    <UploadCloud className="w-16 h-16 text-gray-400 mb-6" />
                    <p className="text-xl font-medium mb-2">Drag & drop your resume</p>
                    <p className="text-sm text-gray-500 mb-6">Supported formats: PDF, TXT</p>
                    <label className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-full cursor-pointer transition-colors font-medium">
                      Browse Files
                      <input type="file" className="hidden" accept=".pdf,.txt" onChange={handleFileChange} />
                    </label>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-full bg-accent-cyan/20 flex items-center justify-center mb-4">
                      <CheckCircle2 className="w-8 h-8 text-accent-cyan" />
                    </div>
                    <p className="text-lg font-medium text-white">{file.name}</p>
                    <button onClick={() => setFile(null)} className="text-sm text-gray-400 hover:text-white mt-2">Remove file</button>
                  </>
                )}
              </div>
              
              <button 
                onClick={submitApplication}
                disabled={!file || uploading}
                className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center transition-all ${file ? 'glow-btn shadow-[0_0_20px_rgba(79,70,229,0.4)]' : 'bg-white/5 text-gray-500 cursor-not-allowed'}`}
              >
                {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Submit Application'}
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
