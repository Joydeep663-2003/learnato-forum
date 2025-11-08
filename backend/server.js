require('dotenv').config();
const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const Post = require('./models/Post');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGO_URI = process.env.DOCKER === 'true'
  ? process.env.DOCKER_MONGO_URI
  : process.env.LOCAL_MONGO_URI;

if (!MONGO_URI) {
  console.error('MongoDB URI is undefined. Check your .env');
  process.exit(1);
}

(async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected:', MONGO_URI);
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
})();

// HTTP server + Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

io.on('connection', (socket) => {
  console.log('A user connected');

  socket.on('disconnect', () => {
    console.log('A user disconnected');
  });
});

// --- API routes ---

// Get all posts
app.get('/api/posts', async (req, res) => {
  try {
    const sort = req.query.sort === 'votes' ? { votes: -1 } : { createdAt: -1 };
    const posts = await Post.find().sort(sort);
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a single post
app.get('/api/posts/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a new post
app.post('/api/posts', async (req, res) => {
  try {
    const post = await Post.create(req.body);
    io.emit('newPost', post); // notify all clients
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Upvote a post
app.post('/api/posts/:id/upvote', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    post.votes = (post.votes || 0) + 1;
    await post.save();
    io.emit('upvote', { postId: post._id, votes: post.votes });
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a reply
app.post('/api/posts/:id/reply', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    post.replies = post.replies || [];
    post.replies.push(req.body);
    await post.save();
    io.emit('newReply', { postId: post._id, reply: req.body });
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark post as answered
app.post('/api/posts/:id/answered', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    post.answered = true;
    await post.save();
    io.emit('answered', { postId: post._id });
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
