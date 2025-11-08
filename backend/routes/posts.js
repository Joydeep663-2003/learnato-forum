const express = require('express');
const router = express.Router();
const controller = require('../controllers/postsController');

router.use((req, res, next) => {
  req.io = req.app.get('io');
  next();
});

router.post('/', controller.createPost);
router.get('/', controller.getPosts);
router.get('/:id', controller.getPostById);
router.post('/:id/reply', controller.addReply);
router.post('/:id/upvote', controller.upvote);
router.post('/:id/answered', controller.markAnswered);

module.exports = router;
