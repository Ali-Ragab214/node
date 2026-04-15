import {
  createPostService,
  getAllPostsService,
  getPostBySlugService,
  updatePostService,
  deletePostService,
  getTotalUserBalance,
} from "../services/post.service.js";
import HttpError from "../utils/HttpError.js";

// Create a new post
export const createPost = async (req, res, next) => {
  try {
    const post = await createPostService(
      req.body,
      req.user.id,
      req.user.role,
      req.file,
    );
    res.status(201).json({
      message: "Post created successfully",
      post,
    });
  } catch (err) {
    next(err);
  }
};

// Get all posts with optional filters
export const getAllPosts = async (req, res, next) => {
  try {
    const { published, author, tag } = req.query;
    const filters = {};

    if (published !== undefined) {
      filters.published = published === "true";
    }
    if (author) {
      filters.author = author;
    }
    if (tag) {
      filters.tag = tag;
    }

    const posts = await getAllPostsService(filters);
    res.status(200).json({
      message: "Posts retrieved successfully",
      count: posts.length,
      posts,
    });
  } catch (err) {
    next(err);
  }
};

// Get all posts for admin (published and unpublished)
export const getAllPostsAdmin = async (req, res, next) => {
  try {
    const { author, tag } = req.query;
    const filters = {};

    // Admin sees all posts regardless of published status
    if (author) {
      filters.author = author;
    }
    if (tag) {
      filters.tag = tag;
    }

    const posts = await getAllPostsService(filters, true); // true = show all

    // Get total user balance
    const totalBalance = await getTotalUserBalance();

    res.status(200).json({
      message: "All posts retrieved successfully",
      count: posts.length,
      posts,
      stats: {
        totalUserBalance: totalBalance,
        totalPosts: posts.length,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Get all posts for a specific user (author)
export const getUserPosts = async (req, res, next) => {
  try {
    const filters = { author: req.user.id };

    // Author can see all their own posts regardless of published status
    const posts = await getAllPostsService(filters, true); // true = show all
    res.status(200).json({
      message: "User posts retrieved successfully",
      count: posts.length,
      posts,
    });
  } catch (err) {
    next(err);
  }
};

// Get post by slug
export const getPostBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const post = await getPostBySlugService(slug);
    res.status(200).json({
      message: "Post retrieved successfully",
      post,
    });
  } catch (err) {
    next(err);
  }
};

// Update a post
export const updatePost = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const post = await updatePostService(
      postId,
      req.body,
      req.user.id,
      req.user.role,
      req.file,
    );
    res.status(200).json({
      message: "Post updated successfully",
      post,
    });
  } catch (err) {
    next(err);
  }
};

// Delete a post
export const deletePost = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const result = await deletePostService(postId, req.user.id, req.user.role);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};
