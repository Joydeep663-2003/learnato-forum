import React, { useState } from 'react';

export default function PostView({ post, onAddReply, onUpvote, onMarkAnswered }) {
  const [reply, setReply] = useState('');

  const handleReply = e => {
    e.preventDefault();
    if (!reply) return;
    onAddReply(post._id, { content: reply });
    setReply('');
  };

  return (
    <div className="post-item">
      <h2>{post.title}</h2>
      <p>{post.content}</p>
      <p><strong>Author:</strong> {post.author || 'Anonymous'}</p>
      <button onClick={() => onUpvote(post._id)}>Upvote ({post.votes || 0})</button>
      {!post.answered && <button onClick={() => onMarkAnswered(post._id)}>Mark as Answered</button>}

      <hr/>
      <h4>Replies:</h4>
      <div className="posts-list">
        {post.replies?.map((r, i) => <div key={i} className="post-item"><p>{r.content}</p><p><em>{r.author || 'Anonymous'}</em></p></div>)}
      </div>

      <form className="forum-form" onSubmit={handleReply}>
        <textarea placeholder="Write a reply..." value={reply} onChange={e=>setReply(e.target.value)}/>
        <button type="submit">Reply</button>
      </form>
    </div>
  );
}
