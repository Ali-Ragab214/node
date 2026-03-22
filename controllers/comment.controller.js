import {
  createCommentService,
  getPostCommentsService,
  getCommentByIdService,
  updateCommentService,
  deleteCommentService,
} from "../services/comment.service.js";

// Create a new comment
export const createComment = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const comment = await createCommentService(postId, req.body, req.user.id);

    res.status(201).json({
      message: "Comment created successfully",
      comment,
    });
  } catch (err) {
    next(err);
  }
};

// Get all comments for a post
export const getPostComments = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const comments = await getPostCommentsService(postId);

    res.status(200).json({
      message: "Comments retrieved successfully",
      count: comments.length,
      comments,
    });
  } catch (err) {
    next(err);
  }
};

// Get single comment
export const getCommentById = async (req, res, next) => {
  try {
    const { commentId } = req.params;
    const comment = await getCommentByIdService(commentId);

    res.status(200).json({
      message: "Comment retrieved successfully",
      comment,
    });
  } catch (err) {
    next(err);
  }
};

// Update comment
export const updateComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;
    const comment = await updateCommentService(
      commentId,
      req.body,
      req.user.id,
    );

    res.status(200).json({
      message: "Comment updated successfully",
      comment,
    });
  } catch (err) {
    next(err);
  }
};

// Delete comment
export const deleteComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;
    const result = await deleteCommentService(
      commentId,
      req.user.id,
      req.user.role,
    );

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};
