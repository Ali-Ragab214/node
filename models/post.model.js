import mongoose from "mongoose";

const post_Schema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    tags: [String],
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    published: { type: Boolean, default: false },
    image: { type: String, default: null }, // URL or filename of the image
  },

  { timestamps: true },
);
export default mongoose.model("Post", post_Schema, "post");
