import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchPosts, createPost, toggleLike } from "../features/posts/postSlice";
import Loader from "../components/Loader";

const Feed = () => {
  const dispatch = useDispatch();
  const { list, loading } = useSelector((state) => state.posts);
  const { user } = useSelector((state) => state.auth);
  const [content, setContent] = useState("");

  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  const handlePost = (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    dispatch(createPost({ content }));
    setContent("");
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Community Feed</h1>

      <form onSubmit={handlePost} className="bg-white rounded-lg shadow p-4 mb-6">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share an update, story, or a shoutout with the community..."
          className="w-full border rounded px-3 py-2 mb-3"
          rows={3}
        />
        <button type="submit" className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition">
          Post
        </button>
      </form>

      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-4">
          {list.map((post) => {
            const liked = post.likes?.includes(user?._id);
            return (
              <div key={post._id} className="bg-white rounded-lg shadow p-4">
                <p className="font-medium text-gray-800">{post.author?.name}</p>
                <p className="text-xs text-gray-400 mb-2">{new Date(post.createdAt).toLocaleString()}</p>
                <p className="text-gray-700 mb-3">{post.content}</p>
                <div className="flex items-center gap-4 text-sm">
                  <button
                    onClick={() => dispatch(toggleLike(post._id))}
                    className={liked ? "text-primary-600 font-medium" : "text-gray-500"}
                  >
                    👍 {post.likes?.length || 0} Like{liked ? "d" : ""}
                  </button>
                  <span className="text-gray-500">💬 {post.comments?.length || 0} Comments</span>
                </div>
              </div>
            );
          })}
          {list.length === 0 && <p className="text-gray-500">No posts yet. Be the first to share something!</p>}
        </div>
      )}
    </div>
  );
};

export default Feed;
