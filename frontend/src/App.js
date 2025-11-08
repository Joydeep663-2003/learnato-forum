import React, { useEffect, useState } from 'react';
import io from 'socket.io-client';
import api from './api';
import PostList from './components/PostList';
import PostView from './components/PostView';
import NewPostForm from './components/NewPostForm';
import './Forum.css';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export default function App() {
  const [posts, setPosts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [sort, setSort] = useState('date');

  useEffect(() => {
    fetchPosts();
    const socket = io(SOCKET_URL);

    socket.on('newPost', post => setPosts(prev => [post, ...prev]));

    socket.on('newReply', ({ postId, reply }) => {
      setPosts(prev => prev.map(p => p._id === postId ? { ...p, replies: [...p.replies, reply] } : p));
      if (selected && selected._id === postId) setSelected(prev => ({ ...prev, replies: [...prev.replies, reply] }));
    });

    socket.on('upvote', ({ postId, votes }) => {
      setPosts(prev => prev.map(p => p._id === postId ? { ...p, votes } : p));
      if (selected && selected._id === postId) setSelected(prev => ({ ...prev, votes }));
    });

    socket.on('answered', ({ postId }) => {
      setPosts(prev => prev.map(p => p._id === postId ? { ...p, answered: true } : p));
      if (selected && selected._id === postId) setSelected(prev => ({ ...prev, answered: true }));
    });

    return () => socket.disconnect();
  }, [selected]);

  useEffect(() => { fetchPosts(); }, [sort]);

  async function fetchPosts() {
    try {
      const data = await api.getPosts(sort === 'votes' ? 'votes' : undefined);
      setPosts(data);
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  }

  async function handleCreatePost(payload) {
    try {
      await api.createPost(payload);
      fetchPosts();
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  }

  async function handleSelect(id) {
    try {
      const p = await api.getPost(id);
      setSelected(p);
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  }

  async function handleAddReply(id, payload) {
    try {
      await api.addReply(id, payload);
      fetchPosts();
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  }

  async function handleUpvote(id) {
    try {
      await api.upvote(id);
      fetchPosts();
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  }

  async function handleMarkAnswered(id) {
    try {
      await api.markAnswered(id);
      fetchPosts();
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  }

  return (
    <div className="forum-container">
      <header className="forum-header">
        <h1>Learnato Discussion Forum</h1>
        <select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="date">Sort: Newest</option>
          <option value="votes">Sort: Top votes</option>
        </select>
      </header>

      <div className="forum-grid">
        <div className="forum-sidebar">
          <NewPostForm onCreate={handleCreatePost}/>
          <PostList posts={posts} onSelect={handleSelect} onUpvote={handleUpvote}/>
        </div>
        <div className="forum-main">
          {selected ? (
            <PostView
              post={selected}
              onAddReply={handleAddReply}
              onUpvote={handleUpvote}
              onMarkAnswered={handleMarkAnswered}
            />
          ) : (
            <div className="post-item empty">Select a post to view details</div>
          )}
        </div>
      </div>
    </div>
  );
}
