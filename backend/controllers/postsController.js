const Post = require('../models/Post');

exports.createPost = async (req, res) => {
  try {
    const { title, content, author } = req.body;
    if (!title || !content) return res.status(400).json({ error: 'Title and content required' });
    const post = new Post({ title, content, author });
    await post.save();
    if (req.io) req.io.emit('newPost', post);
    res.status(201).json(post);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getPosts = async (req, res) => {
  try {
    const sort = req.query.sort === 'votes' ? { votes: -1 } : { createdAt: -1 };
    const posts = await Post.find().sort(sort);
    res.json(posts);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json(post);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.addReply = async (req, res) => {
  try {
    const { content, author } = req.body;
    if (!content) return res.status(400).json({ error: 'Reply content required' });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    post.replies.push({ content, author });
    await post.save();
    const reply = post.replies[post.replies.length - 1];
    if (req.io) req.io.emit('newReply', { postId: post._id, reply });
    res.json(post);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.upvote = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    post.votes += 1;
    await post.save();
    if (req.io) req.io.emit('upvote', { postId: post._id, votes: post.votes });
    res.json({ postId: post._id, votes: post.votes });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.markAnswered = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    post.answered = true;
    await post.save();
    if (req.io) req.io.emit('answered', { postId: post._id });
    res.json(post);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
};
