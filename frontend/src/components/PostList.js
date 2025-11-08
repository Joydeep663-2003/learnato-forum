import React from 'react';

export default function PostList({ posts, onSelect, onUpvote }) {
  return (
    <div className="posts-list">
      {posts.length === 0 ? <p>No posts yet</p> :
        posts.map(post => (
          <div key={post._id} className="post-item">
            <h3 onClick={() => onSelect(post._id)}>{post.title}</h3>
            <p>{post.content.slice(0, 80)}...</p>
            <button onClick={() => onUpvote(post._id)}>Upvote ({post.votes || 0})</button>
          </div>
        ))
      }
    </div>
  );
}
