import Post from "../models/post.model.js";
import slugify from "slugify";
import HttpError from "../utils/HttpError.js";

export const createPostService = async (
  postData,
  userId,
  userRole,
  imageFile,
) => {
  try {
    const { title, content, tags, published } = postData;

    if (!title || !content) {
      throw new HttpError(400, "Title and content are required");
    }

    // Generate slug from title
    const slug = slugify(title, { lower: true, strict: true });

    // Check if slug already exists
    const existingPost = await Post.findOne({ slug });
    if (existingPost) {
      throw new HttpError(400, "A post with this title already exists");
    }

    // Only admins can publish posts, users' posts default to unpublished
    let isPublished = false;
    if (userRole === "admin" && (published === true || published === "true")) {
      isPublished = true;
    }

    const post = new Post({
      title,
      content,
      slug,
      tags: tags || [],
      author: userId,
      published: isPublished,
      image: imageFile ? imageFile.filename : null,
    });

    await post.save();
    return post;
  } catch (err) {
    throw err;
  }
};

export const getAllPostsService = async (filters = {}, showAll = false) => {
  try {
    const { published = true, author, tag } = filters;
    const query = {};

    // If showAll is true (admin), don't filter by published status
    if (!showAll && published !== undefined) {
      query.published = published;
    }

    if (author) {
      query.author = author;
    }

    if (tag) {
      query.tags = tag;
    }

    const posts = await Post.find(query).populate("author", "firstName email");
    return posts;
  } catch (err) {
    throw err;
  }
};

export const getPostBySlugService = async (slug) => {
  try {
    const post = await Post.findOne({ slug }).populate(
      "author",
      "firstName email",
    );
    if (!post) {
      throw new HttpError(404, "Post not found");
    }
    return post;
  } catch (err) {
    throw err;
  }
};

export const updatePostService = async (
  postId,
  postData,
  userId,
  userRole,
  imageFile,
) => {
  try {
    const post = await Post.findById(postId);

    if (!post) {
      throw new HttpError(404, "Post not found");
    }

    // Check if user is author or admin
    if (post.author.toString() !== userId && userRole !== "admin") {
      throw new HttpError(403, "You are not authorized to update this post");
    }

    const { title, content, tags, published } = postData;

    if (title) {
      post.title = title;
      post.slug = slugify(title, { lower: true, strict: true });

      // Check if new slug already exists
      const existingPost = await Post.findOne({
        slug: post.slug,
        _id: { $ne: postId },
      });
      if (existingPost) {
        throw new HttpError(400, "A post with this title already exists");
      }
    }

    if (content) post.content = content;
    if (tags) post.tags = tags;

    // Only admins can publish/unpublish posts
    if (userRole === "admin" && published !== undefined) {
      post.published = published === true || published === "true";
    }

    // Update image if new one is provided
    if (imageFile) {
      post.image = imageFile.filename;
    }

    await post.save();
    return post;
  } catch (err) {
    throw err;
  }
};

export const deletePostService = async (postId, userId, userRole) => {
  try {
    const post = await Post.findById(postId);

    if (!post) {
      throw new HttpError(404, "Post not found");
    }

    // Check if user is author or admin
    if (post.author.toString() !== userId && userRole !== "admin") {
      throw new HttpError(403, "You are not authorized to delete this post");
    }

    await Post.findByIdAndDelete(postId);
    return { message: "Post deleted successfully" };
  } catch (err) {
    throw err;
  }
};
