const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const api = {
  async getPosts(sort) {
    try {
      const url = sort ? `${API_URL}/posts?sort=${sort}` : `${API_URL}/posts`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Failed to fetch posts: ${res.statusText}`);
      return await res.json();
    } catch (err) {
      console.error(err);
      throw err;
    }
  },

  async getPost(id) {
    try {
      const res = await fetch(`${API_URL}/posts/${id}`);
      if (!res.ok) throw new Error(`Failed to fetch post: ${res.statusText}`);
      return await res.json();
    } catch (err) {
      console.error(err);
      throw err;
    }
  },

  async createPost(post) {
    try {
      const res = await fetch(`${API_URL}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(post),
      });
      if (!res.ok) throw new Error(`Failed to create post: ${res.statusText}`);
      return await res.json();
    } catch (err) {
      console.error(err);
      throw err;
    }
  },

  async addReply(id, reply) {
    try {
      const res = await fetch(`${API_URL}/posts/${id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reply),
      });
      if (!res.ok) throw new Error(`Failed to add reply: ${res.statusText}`);
      return await res.json();
    } catch (err) {
      console.error(err);
      throw err;
    }
  },

  async upvote(id) {
    try {
      const res = await fetch(`${API_URL}/posts/${id}/upvote`, { method: "POST" });
      if (!res.ok) throw new Error(`Failed to upvote: ${res.statusText}`);
      return await res.json();
    } catch (err) {
      console.error(err);
      throw err;
    }
  },

  async markAnswered(id) {
    try {
      const res = await fetch(`${API_URL}/posts/${id}/answered`, { method: "POST" });
      if (!res.ok) throw new Error(`Failed to mark answered: ${res.statusText}`);
      return await res.json();
    } catch (err) {
      console.error(err);
      throw err;
    }
  },
};

export default api;
