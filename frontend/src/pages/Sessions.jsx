import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { fetchSessions, createSession, updateSession } from "../features/sessions/sessionSlice";
import { fetchChildren } from "../features/children/childSlice";
import Loader from "../components/Loader";

const statusColors = {
  scheduled: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  missed: "bg-gray-100 text-gray-700",
};

const Sessions = () => {
  const dispatch = useDispatch();
  const { list, loading } = useSelector((state) => state.sessions);
  const { list: children } = useSelector((state) => state.children);
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    dispatch(fetchSessions());
    dispatch(fetchChildren());
  }, [dispatch]);

  const onSubmit = (data) => {
    dispatch(createSession(data));
    reset();
    setShowForm(false);
  };

  const markComplete = (id) => {
    dispatch(updateSession({ id, updates: { status: "completed" } }));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Tutoring Sessions</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition"
        >
          {showForm ? "Cancel" : "+ Schedule Session"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <select {...register("child", { required: true })} className="border rounded px-3 py-2">
            <option value="">Select Child</option>
            {children.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <input placeholder="Subject" {...register("subject", { required: true })} className="border rounded px-3 py-2" />
          <input type="datetime-local" {...register("scheduledDate", { required: true })} className="border rounded px-3 py-2" />
          <input type="number" placeholder="Duration (mins)" {...register("durationMinutes")} className="border rounded px-3 py-2" />
          <select {...register("mode")} className="border rounded px-3 py-2">
            <option value="online">Online</option>
            <option value="in-person">In-Person</option>
          </select>
          <textarea placeholder="Notes" {...register("notes")} className="border rounded px-3 py-2 md:col-span-2" rows={2} />
          <button type="submit" className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 md:col-span-2">
            Schedule
          </button>
        </form>
      )}

      {loading ? (
        <Loader />
      ) : (
        <div className="bg-white rounded-lg shadow divide-y">
          {list.map((s) => (
            <div key={s._id} className="p-4 flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-800">
                  {s.child?.name} — {s.subject}
                </p>
                <p className="text-sm text-gray-500">
                  {new Date(s.scheduledDate).toLocaleString()} • {s.durationMinutes} mins • {s.mode}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-1 rounded-full ${statusColors[s.status]}`}>{s.status}</span>
                {s.status === "scheduled" && (
                  <button
                    onClick={() => markComplete(s._id)}
                    className="text-sm text-primary-600 hover:underline"
                  >
                    Mark Complete
                  </button>
                )}
              </div>
            </div>
          ))}
          {list.length === 0 && <p className="text-gray-500 p-4">No sessions scheduled yet.</p>}
        </div>
      )}
    </div>
  );
};

export default Sessions;
