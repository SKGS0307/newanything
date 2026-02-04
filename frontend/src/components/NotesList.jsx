const NotesList = ({ notes, onEdit, onDelete }) => {
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-4">
      {notes.map((note) => (
        <div
          key={note.id}
          className="bg-white border border-slate-200/80 rounded-xl p-4 hover:shadow-lg hover:border-blue-200 transition-all duration-150"
        >
          <div className="flex justify-between items-start mb-3 gap-3">
            <h3 className="text-base md:text-lg font-semibold text-slate-900 flex-1">
              {note.title}
            </h3>
            <div className="flex gap-2 ml-4">
              <button
                onClick={() => onEdit(note)}
                className="text-xs md:text-sm font-medium px-3 py-1 rounded-full border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800 transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(note.id)}
                className="text-xs md:text-sm font-medium px-3 py-1 rounded-full border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-800 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
          
          {note.content && (
            <p className="text-sm text-slate-700 mb-3 whitespace-pre-wrap">
              {note.content}
            </p>
          )}
          
          {note.created_at && (
            <div className="flex items-center justify-between text-xs text-slate-500">
              <p>Created: {formatDate(note.created_at)}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default NotesList;
