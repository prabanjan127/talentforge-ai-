import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";

const API = import.meta.env.VITE_API_URL || "";

async function authFetch(url, token, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...(opts.headers || {}) },
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(e.error || "Request failed");
  }
  return res.json();
}

function ResultBox({ text }) {
  if (!text) return null;
  return <div className="prose prose-sm max-w-none whitespace-pre-wrap bg-gray-50 border rounded p-4 mt-4 text-sm">{text}</div>;
}

export default function Dashboard() {
  const { token, user } = useAuth();
  const [tab, setTab] = useState("resume");
  const [resume, setResume] = useState("");
  const [jd, setJd] = useState("");
  const [role, setRole] = useState("Software Engineer");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");
  const [history, setHistory] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState([]);

  const fetchHistory = async () => {
    try {
      const data = await authFetch(`${API}/api/applications`, token);
      setHistory(data);
    } catch (e) { console.error(e); }
  };
  useEffect(() => { if (token) fetchHistory(); }, [token]);

  const callAI = async (endpoint) => {
    setLoading(true); setOutput("");
    try {
      const data = await authFetch(`${API}/api/ai/${endpoint}`, token, {
        method: "POST",
        body: JSON.stringify({ resume, jobDescription: jd, targetRole: role }),
      });
      setOutput(data.output);
      fetchHistory();
    } catch (e) { setOutput("Error: " + e.message); }
    finally { setLoading(false); }
  };

  const sendMock = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatInput("");
    const newHistory = [...chatHistory, { role: "user", parts: [{ text: userMsg }] }];
    // optimistic
    setChatHistory([...newHistory, { role: "model", parts: [{ text: "..." }] }]);
    try {
      // Gemini expects history excluding last user message
      const historyForApi = chatHistory.map(h => ({ role: h.role, parts: h.parts }));
      const data = await authFetch(`${API}/api/ai/mock-interview`, token, {
        method: "POST",
        body: JSON.stringify({ message: userMsg, history: historyForApi, resume, jobDescription: jd, targetRole: role }),
      });
      setChatHistory([...newHistory, { role: "model", parts: [{ text: data.output }] }]);
    } catch (e) {
      setChatHistory([...newHistory, { role: "model", parts: [{ text: "Error: " + e.message }] }]);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <div className="border rounded-xl p-4 bg-white">
          <h2 className="font-semibold mb-3">Candidate Profile — {user?.email}</h2>
          <div className="grid gap-3">
            <input value={role} onChange={e=>setRole(e.target.value)} placeholder="Target Role" className="border rounded px-3 py-2" />
            <textarea value={resume} onChange={e=>setResume(e.target.value)} placeholder="Paste your resume (or key achievements)..." rows={6} className="border rounded px-3 py-2 text-sm" />
            <textarea value={jd} onChange={e=>setJd(e.target.value)} placeholder="Paste Job Description..." rows={6} className="border rounded px-3 py-2 text-sm" />
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            <button onClick={()=>callAI('resume-review')} disabled={loading} className="px-4 py-2 bg-violet-600 text-white rounded disabled:opacity-50">Resume Review</button>
            <button onClick={()=>callAI('cover-letter')} disabled={loading} className="px-4 py-2 bg-black text-white rounded disabled:opacity-50">Cover Letter</button>
            <button onClick={()=>callAI('gap-analysis')} disabled={loading} className="px-4 py-2 bg-gray-800 text-white rounded disabled:opacity-50">Gap Analysis</button>
            <button onClick={()=>setTab('mock')} className="px-4 py-2 border rounded">Mock Interview</button>
          </div>
          {loading && <p className="text-sm text-violet-600 mt-3 animate-pulse">Gemini is thinking...</p>}
          <ResultBox text={output} />
        </div>

        {tab==='mock' && (
          <div className="border rounded-xl p-4 bg-white">
            <h3 className="font-semibold mb-2">Mock Interview Chat</h3>
            <p className="text-xs text-gray-500 mb-3">Gemini uses custom AI Studio instructions as a strict hiring manager. Start by saying "Hi, I'm ready".</p>
            <div className="h-64 overflow-y-auto border rounded p-3 space-y-2 bg-gray-50">
              {chatHistory.length===0 && <p className="text-sm text-gray-400">No messages yet. Send a greeting to start.</p>}
              {chatHistory.map((m,i)=>(
                <div key={i} className={`p-2 rounded text-sm ${m.role==='user' ? 'bg-white border ml-8' : 'bg-violet-50 mr-8'}`}>
                  <b className="text-xs">{m.role==='user'?'You':'Interviewer'}:</b> <span className="whitespace-pre-wrap">{m.parts[0].text}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-3">
              <input value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>e.key==='Enter' && sendMock()} placeholder="Your answer..." className="flex-1 border rounded px-3 py-2" />
              <button onClick={sendMock} className="px-4 py-2 bg-violet-600 text-white rounded">Send</button>
            </div>
          </div>
        )}
      </div>

      <div className="border rounded-xl p-4 bg-white h-fit">
        <h3 className="font-semibold mb-3">History (Firestore)</h3>
        {history.length===0 ? <p className="text-sm text-gray-400">No saved analyses yet.</p> : (
          <div className="space-y-3 max-h-[70vh] overflow-y-auto">
            {history.map(h=>(
              <div key={h.id} className="border rounded p-3 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium capitalize">{h.type}</span>
                  <button onClick={async()=>{ await authFetch(`${API}/api/applications/${h.id}`, token, {method:'DELETE'}); fetchHistory();}} className="text-xs text-red-600">Delete</button>
                </div>
                <p className="text-xs text-gray-500">{new Date(h.createdAt).toLocaleString()}</p>
                <p className="line-clamp-3 text-xs mt-1 whitespace-pre-wrap">{h.output?.slice(0,200)}...</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
