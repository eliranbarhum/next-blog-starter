'use client';
import { useState, useEffect } from 'react';

interface Comment {
  id: string;
  user_name: string;
  content: string;
  created_at: string;
}

export default function Comments({ slug }: { slug: string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [comment, setComment] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [status, setStatus] = useState('');

  async function fetchComments() {
    const res = await fetch(`/api/comments?slug=${encodeURIComponent(slug)}`);
    if (res.ok) setComments(await res.json());
  }

  useEffect(() => { fetchComments(); }, [slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('Sending...');

    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, name, email, content: comment, honeypot }),
    });

    const data = await res.json();

    if (!res.ok) {
      setStatus(data.error || 'Error sending comment.');
      return;
    }

    setStatus('Comment posted successfully.');
    setName('');
    setEmail('');
    setComment('');
    await fetchComments();
  };

  return (
    <div className="mt-20 border-t border-[var(--border)] pt-10">
      <h2 className="text-2xl font-bold mb-8 text-[var(--foreground)] tracking-tight">Discussion</h2>

      <div className="space-y-6 mb-12">
        {comments.length > 0 ? (
          comments.map((c) => (
            <div key={c.id} className="bg-[var(--surface-2)] p-6 rounded-2xl border border-[var(--border)]">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold text-blue-500">
                  {c.user_name || 'Anonymous'}
                </span>
                <span className="text-xs text-[var(--muted)]">
                  {new Date(c.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="text-[var(--foreground)]/85 leading-relaxed">{c.content}</p>
            </div>
          ))
        ) : (
          <p className="text-[var(--muted)] italic">No comments yet. Be the first to start the discussion.</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 bg-[var(--surface-2)] p-8 rounded-3xl border border-[var(--border)]">
        <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">Join the conversation</h3>

        {/* Honeypot — hidden from real users, bots fill it in */}
        <input
          type="text"
          name="website"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          aria-hidden="true"
          className="hidden"
        />

        <input
          type="text"
          placeholder="Your name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-[var(--background)] border border-[var(--border-strong)] rounded-xl p-4 text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--muted)] outline-none transition-all"
        />
        <input
          type="email"
          placeholder="Your email address"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full bg-[var(--background)] border border-[var(--border-strong)] rounded-xl p-4 text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--muted)] outline-none transition-all"
        />
        <textarea
          placeholder="Write your comment..."
          required
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full bg-[var(--background)] border border-[var(--border-strong)] rounded-xl p-4 text-[var(--foreground)] placeholder:text-[var(--muted)] h-32 focus:border-[var(--muted)] outline-none transition-all"
        />
        <div className="flex items-center justify-between">
          <button
            type="submit"
            className="bg-[var(--foreground)] text-[var(--background)] font-bold py-3 px-8 rounded-full hover:opacity-90 transition-opacity"
          >
            Post Comment
          </button>
          {status && <span className="text-sm text-[var(--muted)]">{status}</span>}
        </div>
      </form>
    </div>
  );
}
