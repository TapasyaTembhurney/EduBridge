import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import api from "../api/axios";
import Loader from "../components/Loader";
import { matchVolunteerToChild } from "../features/children/childSlice";

const ChildDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [child, setChild] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);

  const loadChild = async () => {
    setLoading(true);
    const { data } = await api.get(`/children/${id}`);
    setChild(data.data);
    setFormData({
      name: data.data.name || "",
      age: data.data.age || "",
      grade: data.data.grade || "",
      guardianName: data.data.guardianName || "",
      guardianPhone: data.data.guardianPhone || "",
      address: data.data.address || "",
      familyIncomeLevel: data.data.familyIncomeLevel || "",
      status: data.data.status || "pending",
      subjectsNeeded: data.data.subjectsNeeded?.join(", ") || "",
      needsDescription: data.data.needsDescription || "",
    });
    setLoading(false);
  };

  useEffect(() => {
    loadChild();
  }, [id]);

  const handleMatchSelf = async () => {
    await dispatch(matchVolunteerToChild({ childId: id, volunteerId: user._id }));
    loadChild();
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const payload = {
        ...formData,
        age: Number(formData.age),
        subjectsNeeded: formData.subjectsNeeded
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await api.put(`/children/${id}`, payload);
      await loadChild();
      setIsEditing(false);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update child record");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (!child) return <p>Child not found.</p>;

  if (isEditing) {
    return (
      <div className="bg-white rounded-lg shadow p-6 max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Edit Child Record</h1>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Name"
            className="border rounded px-3 py-2"
          />
          <input
            name="age"
            type="number"
            value={formData.age}
            onChange={handleChange}
            placeholder="Age"
            className="border rounded px-3 py-2"
          />
          <input
            name="grade"
            value={formData.grade}
            onChange={handleChange}
            placeholder="Grade"
            className="border rounded px-3 py-2"
          />
          <input
            name="guardianName"
            value={formData.guardianName}
            onChange={handleChange}
            placeholder="Guardian Name"
            className="border rounded px-3 py-2"
          />
          <input
            name="guardianPhone"
            value={formData.guardianPhone}
            onChange={handleChange}
            placeholder="Guardian Phone"
            className="border rounded px-3 py-2"
          />
          <select
            name="familyIncomeLevel"
            value={formData.familyIncomeLevel}
            onChange={handleChange}
            className="border rounded px-3 py-2"
          >
            <option value="">Select Income Level</option>
            <option value="low">Low</option>
            <option value="lower-middle">Lower Middle</option>
            <option value="middle">Middle</option>
          </select>
          <select             
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="border rounded px-3 py-2">
              <option value="pending">Pending</option>
              <option value="matched">Matched</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
          </select>
          <input
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Address"
            className="border rounded px-3 py-2 col-span-2"
          />
          <input
            name="subjectsNeeded"
            value={formData.subjectsNeeded}
            onChange={handleChange}
            placeholder="Subjects (comma separated)"
            className="border rounded px-3 py-2 col-span-2"
          />
          <textarea
            name="needsDescription"
            value={formData.needsDescription}
            onChange={handleChange}
            placeholder="Describe the child's needs"
            className="border rounded px-3 py-2 col-span-2"
            rows={3}
          />
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleUpdate}
            disabled={saving}
            className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button
            onClick={() => setIsEditing(false)}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300 transition"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6 max-w-2xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{child.name}</h1>
          <p className="text-gray-500 mb-4">Age {child.age} • {child.grade || "Grade N/A"}</p>
        </div>
        <button
          onClick={() => setIsEditing(true)}
          className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded hover:bg-gray-200 transition text-sm"
        >
          Edit
        </button>
      </div>
      <div className="grid grid-cols-2 gap-4 text-sm mb-4">
        <div>
          <p className="text-gray-500">Guardian</p>
          <p className="font-medium">{child.guardianName}</p>
        </div>
        <div>
          <p className="text-gray-500">Guardian Phone</p>
          <p className="font-medium">{child.guardianPhone}</p>
        </div>
        <div>
          <p className="text-gray-500">Address</p>
          <p className="font-medium">{child.address}</p>
        </div>
        <div>
          <p className="text-gray-500">Income Level</p>
          <p className="font-medium">{child.familyIncomeLevel}</p>
        </div>
      </div>
      <p className="text-gray-500 text-sm mb-1">Subjects Needed</p>
      <p className="mb-4">{child.subjectsNeeded?.join(", ") || "Not specified"}</p>
      <p className="text-gray-500 text-sm mb-1">Needs Description</p>
      <p className="mb-4">{child.needsDescription || "No additional details."}</p>
      <p className="text-gray-500 text-sm mb-1">Status</p>
      <p className="mb-4 font-medium capitalize">{child.status}</p>
      {child.matchedVolunteer ? (
        <p className="text-primary-700 font-medium">
          Matched Volunteer: {child.matchedVolunteer.name} ({child.matchedVolunteer.email})
        </p>
      ) : (
        <button
          onClick={handleMatchSelf}
          className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition"
        >
          Volunteer for this Child
        </button>
      )}
    </div>
  );
};

export default ChildDetail;