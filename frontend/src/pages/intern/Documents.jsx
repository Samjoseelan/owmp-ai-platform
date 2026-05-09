import { useEffect, useState } from 'react';
import { documentsAPI } from '../../api';
import PageWrapper from '../../components/PageWrapper';
import LoadingSpinner from '../../components/LoadingSpinner';
import { format } from 'date-fns';
import { downloadFile } from '../../utils/downloadFile';
import toast from 'react-hot-toast';

export default function InternDocuments() {
  const [viewType, setViewType] = useState('board'); // 'board' or 'list'
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    documentsAPI.getAll()
      .then(res => setDocs(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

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

  return (
    <PageWrapper>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-headline font-bold text-2xl text-slate-900 tracking-tight">My Documents</h1>
            <p className="text-slate-500 text-sm mt-1 font-medium">Access your official internship documents and files</p>
          </div>
          
          <div className="bg-slate-100 p-1 rounded-2xl flex items-center gap-1 self-end sm:self-auto">
            <button 
              onClick={() => setViewType('list')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${viewType === 'list' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <span className="material-symbols-outlined text-[18px]">format_list_bulleted</span> List
            </button>
            <button 
              onClick={() => setViewType('board')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${viewType === 'board' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <span className="material-symbols-outlined text-[18px]">grid_view</span> Board
            </button>
          </div>
        </div>

        {loading ? <LoadingSpinner text="Fetching your documents..." /> : (
          <>
            {viewType === 'board' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {docs.map(d => (
                  <div key={d._id} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition-all group">
                    <div className="flex items-start justify-between mb-5">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center transition-transform group-hover:scale-110">
                        <span className="material-symbols-outlined text-2xl">description</span>
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 px-3 py-1 rounded-full">
                        {d.category || 'Other'}
                      </span>
                    </div>
                    
                    <h3 className="font-bold text-slate-900 text-sm mb-1 truncate group-hover:text-primary transition-colors">{d.name || 'Untitled Document'}</h3>
                    <p className="text-xs text-slate-400 font-medium mb-5">
                      Uploaded on {d.createdAt || d.uploadedAt ? format(new Date(d.createdAt || d.uploadedAt), 'MMM d, yyyy') : 'Recently'}
                    </p>
                    
                    <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                      <span className="text-[10px] text-slate-300 font-bold uppercase tracking-tight">
                        {typeof d.size === 'number' ? `${(d.size / 1024).toFixed(1)} KB` : d.size || 'Unknown Size'}
                      </span>
                      <button 
                        onClick={() => handleDownload(d)}
                        disabled={downloadingId === d._id}
                        className="px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 font-bold bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all disabled:opacity-50"
                      >
                        {downloadingId === d._id ? 'Downloading...' : 'Download'} 
                        <span className="material-symbols-outlined text-sm">download</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Document Name</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:table-cell">Category</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hidden lg:table-cell">Uploaded Date</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hidden lg:table-cell">Size</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {docs.map(d => (
                        <tr key={d._id} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                                <span className="material-symbols-outlined text-lg">description</span>
                              </div>
                              <span className="text-[13px] font-bold text-slate-800 truncate max-w-[200px] md:max-w-none">{d.name || 'Untitled Document'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 hidden md:table-cell">
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                              {d.category || 'Other'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-[12px] text-slate-500 font-medium hidden lg:table-cell">
                            {d.createdAt || d.uploadedAt ? format(new Date(d.createdAt || d.uploadedAt), 'MMM d, yyyy') : 'Recently'}
                          </td>
                          <td className="px-6 py-4 text-[12px] text-slate-400 font-bold hidden lg:table-cell uppercase tracking-tight">
                            {typeof d.size === 'number' ? `${(d.size / 1024).toFixed(1)} KB` : d.size || 'N/A'}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button 
                              onClick={() => handleDownload(d)}
                              disabled={downloadingId === d._id}
                              className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-primary hover:text-white flex items-center justify-center transition-all disabled:opacity-50"
                              title="Download"
                            >
                              <span className="material-symbols-outlined text-sm">{downloadingId === d._id ? 'sync' : 'download'}</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            
            {docs.length === 0 && (
              <div className="py-20 text-center bg-slate-50 rounded-[2.5rem] border border-dashed border-slate-200">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-slate-300 text-3xl">folder_off</span>
                </div>
                <h3 className="text-slate-800 font-bold">No documents yet</h3>
                <p className="text-slate-400 text-sm mt-1 max-w-sm mx-auto">Your official documents will appear here once they are uploaded by HR.</p>
              </div>
            )}
          </>
        )}
      </div>
    </PageWrapper>
  );
}
