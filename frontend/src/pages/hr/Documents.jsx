import { useEffect, useState, useRef, useMemo } from 'react';
import { documentsAPI, usersAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { downloadFile } from '../../utils/downloadFile';

const CATEGORIES = ['NDA', 'Offer Letter', 'ID Proof', 'Report', 'Certificate', 'Other'];

const FOLDER_COLORS = [
  { back: 'bg-[#85BCA8]', front: 'bg-[#96C8B4]' }, // Teal/Sage
  { back: 'bg-[#7CB9E4]', front: 'bg-[#8ACBF1]' }, // Sky Blue
  { back: 'bg-[#9B9BD1]', front: 'bg-[#A6AAD8]' }, // Lavender
  { back: 'bg-[#DF99A7]', front: 'bg-[#EAAFBD]' }, // Blush Pink
  { back: 'bg-[#E6B194]', front: 'bg-[#F0BDA2]' }, // Peach
  { back: 'bg-[#E6D08E]', front: 'bg-[#EFDD9B]' }, // Soft Yellow
  { back: 'bg-[#A8D1D1]', front: 'bg-[#BCE1E1]' }, // Light Mint
  { back: 'bg-[#B4C5E4]', front: 'bg-[#C4D3EE]' }, // Periwinkle
];

const getFolderColor = (id) => FOLDER_COLORS[(id?.charCodeAt(0) || 0) % FOLDER_COLORS.length];

export default function HRDocuments() {
  const [docs, setDocs] = useState([]);
  const [interns, setInterns] = useState([]);
  const [selectedIntern, setSelectedIntern] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploadModal, setUploadModal] = useState(false);
  const [form, setForm] = useState({ userId: '', name: '', category: 'Other' });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const fileRef = useRef();

  useEffect(() => {
    Promise.all([documentsAPI.getAll(), usersAPI.getAll({ role: 'intern' })])
      .then(([d, u]) => { setDocs(d.data.data); setInterns(u.data.data); })
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    return {
      total: docs.length,
      pending: docs.filter(d => d.status === 'pending').length,
      categories: CATEGORIES.reduce((acc, cat) => {
        acc[cat] = docs.filter(d => d.category === cat).length;
        return acc;
      }, {})
    };
  }, [docs]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) { toast.error('Please select a file'); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('userId', form.userId);
      fd.append('name', form.name || file.name);
      fd.append('category', form.category);
      const res = await documentsAPI.upload(fd);
      setDocs(p => [res.data.data, ...p]);
      setUploadModal(false);
      setFile(null);
      toast.success('Document uploaded');
    } catch { toast.error('Upload failed'); } finally { setUploading(false); }
  };

  const deleteDoc = async (id) => {
    try {
        await documentsAPI.delete(id);
        setDocs(prev => prev.filter(d => d._id !== id));
        toast.success('Document deleted');
    } catch (err) { 
        toast.error('Failed to delete document'); 
    } finally {
        setDeletingId(null);
    }
  };

  const handleDownload = async (doc) => {
    setDownloadingId(doc._id);
    try {
      const res = await documentsAPI.download(doc._id);
      downloadFile(res.data, doc.originalName || doc.name);
    } catch {
      toast.error('Download failed');
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) return <LoadingSpinner text="Loading Document Workspace..." />;

  return (
    <PageWrapper>
      <div className="flex-1 flex flex-col gap-6 min-h-0">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center shrink-0">
          <div>
            <h1 className="font-headline font-bold text-2xl text-slate-900 tracking-tight">Document Vault</h1>
            <p className="text-slate-500 text-sm mt-0.5">Secure storage for compliance, contracts, and reports</p>
          </div>
          <button 
            onClick={() => { setForm(p => ({ ...p, userId: '' })); setUploadModal(true); }} 
            className="mt-3 sm:mt-0 btn-primary px-5 py-2.5 text-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-base">cloud_upload</span> Upload Document
          </button>
        </div>

        <div className="flex-1 flex flex-col xl:flex-row gap-6 min-h-0">
          
          {/* Main Workspace Area */}
          <div className="flex-1 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-1 min-w-0">
            {!selectedIntern ? (
              <>
                {/* Search and Filters */}
                <div className="flex items-center justify-between shrink-0 bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm">
                  <div className="relative flex-1 max-w-md">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">search</span>
                    <input 
                      type="text" 
                      placeholder="Search intern folders..." 
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border-none rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                  </div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-4 pr-2">
                    {interns.filter(i => i.name.toLowerCase().includes(search.toLowerCase())).length} Folders
                  </div>
                </div>

                {/* Folder Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 shrink-0 pb-6">
                  {interns.filter(i => i.name.toLowerCase().includes(search.toLowerCase())).map(intern => {
                    const colors = getFolderColor(intern._id);
                    const docCount = docs.filter(d => d.user?._id === intern._id).length;
                    
                    return (
                      <div key={intern._id} onClick={() => setSelectedIntern(intern)} className="flex flex-col group cursor-pointer">
                        {/* Folder Visual */}
                        <div className="relative w-full aspect-[5/4] mb-4">
                          {/* Back Tab */}
                          <div className={`absolute left-0 top-0 w-1/3 h-6 ${colors.back} rounded-t-xl transition-transform group-hover:-translate-y-1 shadow-sm`} />
                          {/* Back Body */}
                          <div className={`absolute left-0 top-3 w-full h-[calc(100%-12px)] ${colors.back} rounded-b-2xl rounded-tr-2xl shadow-sm`} />
                          {/* Front Layer */}
                          <div className={`absolute left-0 top-5 w-full h-[calc(100%-20px)] ${colors.front} rounded-2xl shadow-sm transition-transform group-hover:rotate-[-2deg] origin-bottom-left border border-white/20 p-4 flex flex-col justify-between overflow-hidden`} >
                            <div className="flex justify-end">
                                <div className="bg-white/30 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-black text-white/90 shadow-sm border border-white/20">
                                  {docCount} Files
                                </div>
                            </div>
                            <div className="absolute -bottom-4 -right-4 text-white/10 group-hover:text-white/20 transition-colors">
                              <span className="material-symbols-outlined text-[80px]">folder</span>
                            </div>
                          </div>
                        </div>
                        {/* Folder Info */}
                        <div className="text-center px-2">
                          <h3 className="font-bold text-slate-800 text-[13px] truncate">{intern.name}</h3>
                          <p className="text-[10px] font-bold text-slate-400 mt-0.5 uppercase tracking-widest truncate">Intern</p>
                        </div>
                      </div>
                    );
                  })}
                  {interns.filter(i => i.name.toLowerCase().includes(search.toLowerCase())).length === 0 && (
                    <div className="col-span-full text-center py-12">
                      <span className="material-symbols-outlined text-4xl text-slate-200 mb-2 block">folder_off</span>
                      <p className="text-sm font-bold text-slate-500">No folders found matching "{search}"</p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* Selected Intern View */}
                <div className="flex items-center justify-between shrink-0 bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm theme-blue animate-in fade-in duration-300">
                  <div className="flex items-center gap-4">
                    <button onClick={() => setSelectedIntern(null)} className="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center hover:bg-slate-100 transition-colors shadow-sm">
                      <span className="material-symbols-outlined text-xl">arrow_back</span>
                    </button>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">{selectedIntern.name}'s Vault</h2>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                        {docs.filter(d => d.user?._id === selectedIntern._id).length} Documents
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                        setForm(p => ({ ...p, userId: selectedIntern._id }));
                        setUploadModal(true);
                    }} 
                    className="btn-primary px-4 py-2 text-xs flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span> Add File
                  </button>
                </div>

                {/* Intern's Files Grid */}
                <div className="rounded-3xl border border-transparent shadow-sm flex-1 flex flex-col min-h-0 theme-mint bg-white animate-in fade-in duration-500">
                  <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {docs.filter(d => d.user?._id === selectedIntern._id).map(d => (
                            <div key={d._id} className="bg-slate-50 rounded-2xl border border-slate-200 p-5 hover:border-primary/40 transition-colors group relative">
                                {d.status === 'pending' && <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-rose-500 rounded-full shadow-sm shadow-rose-500/50"></span>}
                                <div className="flex items-start justify-between mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-white text-blue-600 flex items-center justify-center shadow-sm">
                                        <span className="material-symbols-outlined">description</span>
                                    </div>
                                    <button onClick={() => setDeletingId(d._id)} className="text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100">
                                        <span className="material-symbols-outlined text-lg">delete</span>
                                    </button>
                                </div>
                                <h3 className="font-bold text-slate-900 text-xs mb-1 truncate pr-4" title={d.name}>{d.name}</h3>
                                <p className="text-[10px] font-medium text-slate-500 mb-4 truncate">{d.category}</p>
                                <div className="flex items-center justify-between pt-3 border-t border-slate-200/60">
                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{d.size} · {format(new Date(d.createdAt), 'MMM d')}</span>
                                    <button 
                                        onClick={() => handleDownload(d)}
                                        disabled={downloadingId === d._id}
                                        className="text-primary text-[11px] font-bold flex items-center gap-1 hover:underline disabled:opacity-50"
                                    >
                                        {downloadingId === d._id ? 'WAIT...' : 'DOWNLOAD'} 
                                    </button>
                                </div>

                                {deletingId === d._id && (
                                    <div className="absolute inset-0 bg-white/95 backdrop-blur-[2px] rounded-2xl flex flex-col items-center justify-center p-4 z-20 animate-in fade-in zoom-in duration-200">
                                        <p className="text-[11px] font-bold text-slate-800 mb-3">Delete this file?</p>
                                        <div className="flex gap-2">
                                            <button onClick={() => setDeletingId(null)} className="px-3 py-1.5 rounded-lg text-[10px] font-bold text-slate-500 hover:bg-slate-100 transition-colors">CANCEL</button>
                                            <button onClick={() => deleteDoc(d._id)} className="px-3 py-1.5 rounded-lg text-[10px] font-bold bg-rose-500 text-white hover:bg-rose-600 transition-colors shadow-sm shadow-rose-200">DELETE</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                        {docs.filter(d => d.user?._id === selectedIntern._id).length === 0 && (
                          <div className="col-span-full text-center py-12">
                              <span className="material-symbols-outlined text-4xl text-slate-200 mb-2 block">folder_open</span>
                              <p className="text-sm font-bold text-slate-500">Folder is empty.</p>
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Sidebar Area - Context Panel */}
          <div className="w-full xl:w-80 flex flex-col gap-6 shrink-0 overflow-y-auto custom-scrollbar pr-1">
            
            {/* Pending Documents */}
            {stats.pending > 0 && (
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 shrink-0">
                    <div className="rounded-2xl border border-transparent p-3 mb-5 flex items-center gap-3 shadow-sm shadow-slate-200/50 theme-blue">
                        <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center border border-rose-100">
                            <span className="material-symbols-outlined text-[18px]">pending_actions</span>
                        </div>
                        <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Action Required</h3>
                    </div>

                    <div className="space-y-3">
                        {docs.filter(d => d.status === 'pending').slice(0,4).map(d => (
                            <div key={d._id} className="group flex items-center gap-3 p-3 rounded-2xl border border-transparent hover:border-slate-100 hover:bg-slate-50 transition-all cursor-pointer">
                                <div className="w-10 h-10 rounded-xl bg-white text-rose-400 flex items-center justify-center shadow-sm border border-slate-50 group-hover:scale-110 transition-transform">
                                    <span className="material-symbols-outlined text-[20px]">error</span>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-[11px] font-bold text-slate-800 truncate">{d.name}</p>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight truncate">{d.user?.name}</p>
                                </div>
                                <span className="material-symbols-outlined text-slate-300 group-hover:text-rose-500 transition-colors">arrow_forward</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Templates */}
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 shrink-0">
                <div className="rounded-2xl border border-transparent p-3 mb-5 flex items-center gap-3 shadow-sm shadow-slate-200/50 theme-orange">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center border border-indigo-100">
                        <span className="material-symbols-outlined text-[18px]">content_copy</span>
                    </div>
                    <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">HR Templates</h3>
                </div>

              <div className="space-y-3">
                {[
                  { name: 'Standard NDA v2.1.pdf', size: '120 KB' },
                  { name: 'Internship Agreement.docx', size: '45 KB' },
                  { name: 'Performance Eval Form.xlsx', size: '28 KB' }
                ].map((t, i) => (
                  <div key={i} className="group flex items-center gap-3 p-3 rounded-2xl border border-transparent hover:border-slate-100 hover:bg-slate-50 transition-all cursor-pointer">
                    <div className="w-10 h-10 rounded-xl bg-white text-indigo-400 flex items-center justify-center shadow-sm border border-slate-50 group-hover:scale-110 transition-transform">
                      <span className="material-symbols-outlined text-[20px]">description</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-slate-800 truncate">{t.name}</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">{t.size}</p>
                    </div>
                    <span className="material-symbols-outlined text-slate-300 group-hover:text-indigo-500 transition-colors">download</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>

      <Modal isOpen={uploadModal} onClose={() => setUploadModal(false)} title="Upload to Vault">
        <form onSubmit={handleUpload} className="space-y-5">
          <div>
            <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Intern Association</label>
            <select className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none border border-transparent focus:border-primary/20" value={form.userId} onChange={e => setForm(p => ({ ...p, userId: e.target.value }))} required>
              <option value="">Select intern...</option>
              {interns.map(i => <option key={i._id} value={i._id}>{i.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">Document Category</label>
            <select className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none border border-transparent focus:border-primary/20" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500 block mb-2">File</label>
            <div
              onClick={() => fileRef.current.click()}
              className={`border-2 border-dashed ${file ? 'border-primary/40 bg-primary/5' : 'border-slate-200 bg-slate-50'} rounded-2xl p-8 text-center cursor-pointer hover:border-primary/40 transition-colors`}
            >
              <span className={`material-symbols-outlined text-4xl mb-2 block ${file ? 'text-primary' : 'text-slate-300'}`}>
                  {file ? 'task' : 'cloud_upload'}
              </span>
              <p className={`text-sm font-bold ${file ? 'text-primary' : 'text-slate-500'}`}>{file ? file.name : 'Click to browse files'}</p>
              <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">Max size 10MB</p>
              <input ref={fileRef} type="file" className="hidden" onChange={e => setFile(e.target.files[0])} />
            </div>
          </div>
          <div className="pt-2">
            <button type="submit" disabled={uploading} className="w-full btn-primary py-3 text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2">
                {uploading ? <><div className="spinner" /> Processing...</> : 'Upload to Vault'}
            </button>
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
}
