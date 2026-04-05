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

// Virtual field to get full image URL
post_Schema.virtual("imageUrl").get(function () {
  if (!this.image) return null;

  // Check if it's already a full URL
  if (this.image.startsWith("http")) {
    return this.image;
  }

  // Construct full URL for uploaded files
  return `/uploads/${this.image}`;
});

// Include virtuals in JSON responses
post_Schema.set("toJSON", { virtuals: true });

export default mongoose.model("Post", post_Schema, "post");
