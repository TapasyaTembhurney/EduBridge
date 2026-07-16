import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { fetchResources, uploadResource } from "../features/resources/resourceSlice";
import Loader from "../components/Loader";

const Resources = () => {
  const dispatch = useDispatch();
  const { list, loading } = useSelector((state) => state.resources);
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    dispatch(fetchResources());
  }, [dispatch]);

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("subject", data.subject);
    formData.append("gradeLevel", data.gradeLevel);
    formData.append("file", data.file[0]);
    dispatch(uploadResource(formData));
    reset();
    setShowForm(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Learning Resources</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition"
        >
          {showForm ? "Cancel" : "+ Upload Resource"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <input placeholder="Title" {...register("title", { required: true })} className="border rounded px-3 py-2" />
          <input placeholder="Subject" {...register("subject")} className="border rounded px-3 py-2" />
          <input placeholder="Grade Level" {...register("gradeLevel")} className="border rounded px-3 py-2" />
          <input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.png" {...register("file", { required: true })} className="border rounded px-3 py-2" />
          <textarea placeholder="Description" {...register("description")} className="border rounded px-3 py-2 md:col-span-2" rows={2} />
          <button type="submit" className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 md:col-span-2">
            Upload
          </button>
        </form>
      )}

      {loading ? (
        <Loader />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {list.map((r) => (
            <a
              key={r._id}
              href={r.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="bg-white rounded-lg shadow p-5 hover:shadow-md transition"
            >
              <h3 className="font-semibold text-gray-800">{r.title}</h3>
              <p className="text-sm text-gray-500 mt-1">{r.subject} • {r.gradeLevel}</p>
              <p className="text-sm text-gray-600 mt-2">{r.description}</p>
              <p className="text-xs text-gray-400 mt-3">
                Uploaded by {r.uploadedBy?.name} • {r.downloads} downloads
              </p>
            </a>
          ))}
          {list.length === 0 && <p className="text-gray-500">No resources shared yet.</p>}
        </div>
      )}
    </div>
  );
};

export default Resources;
