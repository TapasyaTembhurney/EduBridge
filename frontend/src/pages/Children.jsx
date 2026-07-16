import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { fetchChildren, registerChild } from "../features/children/childSlice";
import Loader from "../components/Loader";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-700",
  matched: "bg-blue-100 text-blue-700",
  "in-progress": "bg-purple-100 text-purple-700",
  completed: "bg-green-100 text-green-700",
};

const Children = () => {
  const dispatch = useDispatch();
  const { list, loading } = useSelector((state) => state.children);
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    dispatch(fetchChildren());
  }, [dispatch]);

  const onSubmit = (data) => {
    const payload = { ...data, subjectsNeeded: data.subjectsNeeded?.split(",").map((s) => s.trim()) };
    dispatch(registerChild(payload));
    reset();
    setShowForm(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Children Needing Help</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition"
        >
          {showForm ? "Cancel" : "+ Register a Child"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <input placeholder="Child's Name" {...register("name", { required: true })} className="border rounded px-3 py-2" />
          <input placeholder="Age" type="number" {...register("age", { required: true })} className="border rounded px-3 py-2" />
          <input placeholder="Grade" {...register("grade")} className="border rounded px-3 py-2" />
          <input placeholder="Guardian Name" {...register("guardianName", { required: true })} className="border rounded px-3 py-2" />
          <input placeholder="Guardian Phone" {...register("guardianPhone", { required: true })} className="border rounded px-3 py-2" />
          <select {...register("familyIncomeLevel")} className="border rounded px-3 py-2">
            <option value="low">Low Income</option>
            <option value="lower-middle">Lower-Middle Class</option>
            <option value="middle">Middle Class</option>
          </select>
          <input placeholder="Address" {...register("address", { required: true })} className="border rounded px-3 py-2 md:col-span-2" />
          <input placeholder="Subjects needed (comma separated)" {...register("subjectsNeeded")} className="border rounded px-3 py-2 md:col-span-2" />
          <textarea placeholder="Describe the child's needs" {...register("needsDescription")} className="border rounded px-3 py-2 md:col-span-2" rows={3} />
          <button type="submit" className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 md:col-span-2">
            Save Child Record
          </button>
        </form>
      )}

      {loading ? (
        <Loader />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {list.map((child) => (
            <Link
              key={child._id}
              to={`/children/${child._id}`}
              className="bg-white rounded-lg shadow p-5 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start">
                <h3 className="font-semibold text-gray-800">{child.name}</h3>
                <span className={`text-xs px-2 py-1 rounded-full ${statusColors[child.status]}`}>
                  {child.status}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1">Age {child.age} • {child.grade || "Grade N/A"}</p>
              <p className="text-sm text-gray-500 mt-1">
                Subjects: {child.subjectsNeeded?.join(", ") || "Not specified"}
              </p>
              {child.matchedVolunteer && (
                <p className="text-xs text-primary-600 mt-2">Matched with {child.matchedVolunteer.name}</p>
              )}
            </Link>
          ))}
          {list.length === 0 && <p className="text-gray-500">No children registered yet.</p>}
        </div>
      )}
    </div>
  );
};

export default Children;
