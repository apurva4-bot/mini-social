import Post from "../models/Post.js";

const POSTS_PER_PAGE = 10;

// Turns a database post into the shape our frontend needs.
const formatPost = (post) => ({
  _id: post._id,
  author: post.author,
  username: post.username,
  text: post.text,
  imageUrl: post.image?.contentType ? `/api/posts/${post._id}/image` : null,
  likes: post.likes,
  likesCount: post.likes.length,
  comments: post.comments,
  commentsCount: post.comments.length,
  createdAt: post.createdAt,
});

const postNotFound = (res) => res.status(404).json({ message: "Post not found" });

export const createPost = async (req, res) => {
  const post = await Post.create({
    author: req.user._id,
    username: req.user.username,
    text: req.body?.text,
    image: req.file && { data: req.file.buffer, contentType: req.file.mimetype },
  });

  res.status(201).json({ post: formatPost(post) });
};

// Example: /api/posts?page=2&sort=liked
export const getPosts = async (req, res) => {
  const page = Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), 100000);
  const skip = (page - 1) * POSTS_PER_PAGE;
  const newestFirst = { createdAt: -1, _id: -1 };

  // Which list to count when sorting by most liked or most commented.
  const listToCount = { liked: "$likes", commented: "$comments" }[req.query.sort];

  // We ask for one extra post, just to know if there is another page.
  const limit = POSTS_PER_PAGE + 1;
  let posts;

  if (listToCount) {
    posts = await Post.aggregate([
      { $project: { "image.data": 0 } },
      { $addFields: { total: { $size: listToCount } } },
      { $sort: { total: -1, ...newestFirst } },
      { $skip: skip },
      { $limit: limit },
    ]);
  } else {
    posts = await Post.find().sort(newestFirst).skip(skip).limit(limit).lean();
  }

  res.json({
    posts: posts.slice(0, POSTS_PER_PAGE).map(formatPost),
    page,
    hasMore: posts.length > POSTS_PER_PAGE,
  });
};

export const getPostImage = async (req, res) => {
  const post = await Post.findById(req.params.id).select("+image.data");
  if (!post?.image?.data) return postNotFound(res);

  res.set({
    "Content-Type": post.image.contentType,
    "Cache-Control": "public, max-age=86400", // the browser keeps it for a day
    "X-Content-Type-Options": "nosniff",
  });
  res.send(post.image.data);
};

// First tap likes the post, second tap removes the like.
export const toggleLike = async (req, res) => {
  const { id } = req.params;
  const { _id: user, username } = req.user;

  // Add the like only if this user has not liked the post yet.
  let post = await Post.findOneAndUpdate(
    { _id: id, "likes.user": { $ne: user } },
    { $push: { likes: { user, username } } },
    { returnDocument: "after" }
  );

  // Nothing matched, so the like is already there. Remove it.
  if (!post) {
    post = await Post.findByIdAndUpdate(
      id,
      { $pull: { likes: { user } } },
      { returnDocument: "after" }
    );
  }

  if (!post) return postNotFound(res);
  res.json({ post: formatPost(post) });
};

export const addComment = async (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";

  if (!text || text.length > 300) {
    return res.status(400).json({ message: "Comment must be 1 to 300 characters long" });
  }

  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { user: req.user._id, username: req.user.username, text } } },
    { returnDocument: "after" }
  );

  if (!post) return postNotFound(res);
  res.status(201).json({ post: formatPost(post) });
};
