import React, { useState } from 'react';

export default function NewPostForm({ onCreate }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');

  const handleSubmit = e => {
    e.preventDefault();
    if (!title || !content) return;
    onCreate({ title, content, author });
    setTitle(''); setContent(''); setAuthor('');
  };

  return (
    <form className="forum-form" onSubmit={handleSubmit}>
      <input type="text" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)}/>
      <textarea placeholder="Content" value={content} onChange={e=>setContent(e.target.value)}/>
      <input type="text" placeholder="Your name (optional)" value={author} onChange={e=>setAuthor(e.target.value)}/>
      <button type="submit">Post</button>
    </form>
  );
}
