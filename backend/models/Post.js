import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;

// Likes and comments live inside the post, so we only need two collections.
const likeSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: "User", required: true },
    username: { type: String, required: true },
  },
  { _id: false }
);

const commentSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: "User", required: true },
    username: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

const postSchema = new mongoose.Schema(
  {
    author: { type: ObjectId, ref: "User", required: true },
    username: { type: String, required: true },
    text: { type: String, trim: true, maxlength: 1000, default: "" },
    image: {
      // The picture itself. Left out of normal searches to keep the feed fast.
      data: { type: Buffer, select: false },
      contentType: String,
    },
    likes: [likeSchema],
    comments: [commentSchema],
  },
  { timestamps: true }
);

// A post needs text or an image. Either one is enough.
postSchema.pre("validate", function () {
  if (!this.text && !this.image?.contentType) {
    this.invalidate("text", "Please add some text or an image");
  }
});

// Helps MongoDB quickly find the newest posts first.
postSchema.index({ createdAt: -1, _id: -1 });

export default mongoose.model("Post", postSchema);
