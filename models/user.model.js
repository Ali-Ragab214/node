import mongoose from "mongoose";

const user_Schema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: { type: String, required: true },
    role: { type: String, enum: ["user", "author", "admin"], default: "user" },
    balance: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

export default mongoose.model("User", user_Schema, "user");
