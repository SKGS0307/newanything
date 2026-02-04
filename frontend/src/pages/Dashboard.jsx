import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileAPI, notesAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import NotesList from '../components/NotesList';
import NoteForm from '../components/NoteForm';
import ProfileCard from '../components/ProfileCard';

const Dashboard = () => {
  const [profile, setProfile] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    fetchProfileAndNotes();
  }, []);

  const fetchProfileAndNotes = async () => {
    try {
      setLoading(true);
      const [profileRes, notesRes] = await Promise.all([
        profileAPI.getProfile(),
        notesAPI.getNotes()
      ]);
      setProfile(profileRes.data);
      setNotes(notesRes.data);
      setError('');
    } catch (err) {
      setError('Failed to load profile or notes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNote = async (title, content) => {
    try {
      const newNote = await notesAPI.createNote(title, content);
      setNotes([newNote.data, ...notes]);
      setShowForm(false);
      setSuccessMessage('Note created successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Failed to create note');
    }
  };

  const handleUpdateNote = async (id, title, content) => {
    try {
      const updated = await notesAPI.updateNote(id, title, content);
      setNotes(notes.map(n => n.id === id ? updated.data : n));
      setEditingNote(null);
      setShowForm(false);
      setSuccessMessage('Note updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Failed to update note');
    }
  };

  const handleDeleteNote = async (id) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    try {
      await notesAPI.deleteNote(id);
      setNotes(notes.filter(n => n.id !== id));
      setSuccessMessage('Note deleted successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Failed to delete note');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleEdit = (note) => {
    setEditingNote(note);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingNote(null);
  };

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (note.content && note.content.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-700 border-t-blue-500" />
          <p className="text-sm text-slate-300">Loading your workspace…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 text-white text-lg font-semibold">
              N
            </div>
            <div>
              <h1 className="text-base font-semibold text-white md:text-lg">
                Notes Dashboard
              </h1>
              <p className="text-xs text-slate-400">
                Capture, organize, and manage your personal notes.
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-secondary text-sm bg-slate-800/80 text-slate-100 hover:bg-slate-700"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
            {successMessage}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Profile Section */}
          <div className="space-y-4">
            {profile && <ProfileCard profile={profile} />}
          </div>

          {/* Notes Section */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl shadow-slate-950/40">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white md:text-2xl">
                    My notes
                  </h2>
                  <p className="text-sm text-slate-400">
                    Create, search, and manage your notes in one place.
                  </p>
                </div>
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="btn btn-primary bg-gradient-to-r from-blue-500 to-indigo-500 text-sm text-white hover:from-blue-400 hover:to-indigo-400"
                >
                  {showForm ? 'Cancel' : '+ New Note'}
                </button>
              </div>

              {/* Note Form */}
              {showForm && (
                <div className="mb-6 rounded-2xl border border-blue-500/30 bg-slate-900/80 p-4">
                  <NoteForm
                    note={editingNote}
                    onSubmit={editingNote ? handleUpdateNote : handleCreateNote}
                    onCancel={handleCancel}
                  />
                </div>
              )}

              {/* Search */}
              <div className="mb-6">
                <input
                  type="text"
                  placeholder="Search notes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input bg-slate-900/80 border-slate-700 text-slate-100 placeholder:text-slate-500"
                />
              </div>

              {/* Notes List */}
              {filteredNotes.length > 0 ? (
                <NotesList
                  notes={filteredNotes}
                  onEdit={handleEdit}
                  onDelete={handleDeleteNote}
                />
              ) : (
                <div className="py-12 text-center">
                  <p className="text-lg text-slate-400">
                    {searchTerm ? 'No notes found' : 'No notes yet. Create one to get started!'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
