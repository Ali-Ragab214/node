import Comment from "../models/comment.model.js";
import Post from "../models/post.model.js";
import HttpError from "../utils/HttpError.js";

// Create a new comment
export const createCommentService = async (postId, commentData, userId) => {
  try {
    const { content } = commentData;

    if (!content || content.trim() === "") {
      throw new HttpError(400, "Comment content is required");
    }

    // Check if post exists
    const post = await Post.findById(postId);
    if (!post) {
      throw new HttpError(404, "Post not found");
    }

    const comment = new Comment({
      content: content.trim(),
      author: userId,
      post: postId,
    });

    await comment.save();
    await comment.populate("author", "firstName email");
    return comment;
  } catch (err) {
    throw err;
  }
};

// Get all comments for a post
export const getPostCommentsService = async (postId) => {
  try {
    // Check if post exists
    const post = await Post.findById(postId);
    if (!post) {
      throw new HttpError(404, "Post not found");
    }

    const comments = await Comment.find({ post: postId })
      .populate("author", "firstName email")
      .sort({ createdAt: -1 });

    return comments;
  } catch (err) {
    throw err;
  }
};

// Get comment by ID
export const getCommentByIdService = async (commentId) => {
  try {
    const comment = await Comment.findById(commentId).populate(
      "author",
      "firstName email",
    );

    if (!comment) {
      throw new HttpError(404, "Comment not found");
    }

    return comment;
  } catch (err) {
    throw err;
  }
};

// Update comment
export const updateCommentService = async (commentId, commentData, userId) => {
  try {
    const comment = await Comment.findById(commentId);

    if (!comment) {
      throw new HttpError(404, "Comment not found");
    }

    // Check if user is author
    if (comment.author.toString() !== userId) {
      throw new HttpError(403, "You are not authorized to update this comment");
    }

    const { content } = commentData;

    if (!content || content.trim() === "") {
      throw new HttpError(400, "Comment content is required");
    }

    comment.content = content.trim();
    await comment.save();
    await comment.populate("author", "firstName email");

    return comment;
  } catch (err) {
    throw err;
  }
};

// Delete comment
export const deleteCommentService = async (commentId, userId, userRole) => {
  try {
    const comment = await Comment.findById(commentId);

    if (!comment) {
      throw new HttpError(404, "Comment not found");
    }

    // Check if user is author or admin
    if (comment.author.toString() !== userId && userRole !== "admin") {
      throw new HttpError(403, "You are not authorized to delete this comment");
    }

    await Comment.findByIdAndDelete(commentId);
    return { message: "Comment deleted successfully" };
  } catch (err) {
    throw err;
  }
};
