import mongoose from "mongoose";

const post_Schema = new mongoose.Schema(
  {
    content: { type: String, required: true },
    author: { type: String, required: true },
    post: { type: mongoose.Schema.Types.ObjectId, ref: "Post" },
  },
  { timestamps: true },
);

export default mongoose.model("Comment", post_Schema, "comment");
