import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { fetchMe } from "../features/auth/authSlice";
import api from "../api/axios";

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  useEffect(() => {
    if (user) reset({ name: user.name, age: user.age, phone: user.phone, bio: user.bio });
  }, [user]);

  const onSubmit = async (data) => {
    await api.put("/users/profile", data);
    dispatch(fetchMe());
  };

  if (!user) return null;

  return (
    <div className="max-w-xl mx-auto bg-white rounded-lg shadow p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">My Profile</h1>
      <p className="text-gray-500 mb-6 text-sm">Role: {user.role}</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
          <input {...register("name")} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
          <input type="number" {...register("age")} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
          <input {...register("phone")} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
          <textarea {...register("bio")} rows={3} className="w-full border rounded px-3 py-2" />
        </div>
        <button type="submit" className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition">
          Save Changes
        </button>
      </form>

      {user.matchedChildren?.length > 0 && (
        <div className="mt-6">
          <h2 className="font-semibold text-gray-700 mb-2">Children I'm Mentoring</h2>
          <ul className="text-sm text-gray-600 list-disc list-inside">
            {user.matchedChildren.map((c) => (
              <li key={c._id}>{c.name} — {c.status}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Profile;
