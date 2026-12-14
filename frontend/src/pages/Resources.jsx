import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import {
  fetchResources,
  uploadResource,
} from "../features/resources/resourceSlice";
import Loader from "../components/Loader";

const Resources = () => {
  const dispatch = useDispatch();

  const { list, loading } = useSelector((state) => state.resources);

  const [showForm, setShowForm] = useState(false);

  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    dispatch(fetchResources());
  }, [dispatch]);


  const onSubmit = async (data) => {
    const formData = new FormData();

    formData.append("title", data.title);
    formData.append("description", data.description || "");
    formData.append("subject", data.subject || "");
    formData.append("gradeLevel", data.gradeLevel || "");

    if (data.file && data.file[0]) {
      formData.append("file", data.file[0]);
    }

    try {
      await dispatch(uploadResource(formData)).unwrap();

      alert("Resource uploaded successfully!");

      reset();
      setShowForm(false);

    } catch (error) {
      alert(error || "Resource upload failed.");
    }
  };


  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Learning Resources
        </h1>

        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition"
        >
          {showForm ? "Cancel" : "+ Upload Resource"}
        </button>
      </div>

      {/* Upload Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white rounded-lg shadow p-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            type="text"
            placeholder="Title"
            {...register("title", {
              required: "Title is required",
            })}
            className="border rounded px-3 py-2"
          />

          <input
            type="text"
            placeholder="Subject"
            {...register("subject")}
            className="border rounded px-3 py-2"
          />

          <input
            type="text"
            placeholder="Grade Level"
            {...register("gradeLevel")}
            className="border rounded px-3 py-2"
          />

          <input
            type="file"
            accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png"
            {...register("file", {
              required: "Please select a file",
            })}
            className="border rounded px-3 py-2"
          />

          <textarea
            placeholder="Description"
            {...register("description")}
            className="border rounded px-3 py-2 md:col-span-2"
            rows={2}
          />

          <button
            type="submit"
            disabled={loading}
            className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 md:col-span-2 disabled:opacity-50"
          >
            {loading ? "Uploading..." : "Upload"}
          </button>
        </form>
      )}

      {/* Resources */}
      {loading ? (
        <Loader />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {list.map((r) => (
            <div
              key={r._id}
              className="bg-white rounded-lg shadow p-5 hover:shadow-md transition"
            >
              <h3 className="font-semibold text-gray-800">
                {r.title}
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                {r.subject || "No subject"} •{" "}
                {r.gradeLevel || "No grade level"}
              </p>

              <p className="text-sm text-gray-600 mt-2">
                {r.description || "No description available."}
              </p>

              <p className="text-xs text-gray-400 mt-3">
                Uploaded by {r.uploadedBy?.name || "Unknown"} •{" "}
                {r.downloads || 0} downloads
              </p>


              {/* File Actions */}

              {r.fileUrl && (
                <div className="flex gap-2 mt-4">

                  {r.fileType?.startsWith("image/") ? (
                    <a
                      href={r.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-green-600 text-white text-sm px-3 py-2 rounded hover:bg-green-700"
                    >
                      View Image
                    </a>
                  ) : (
                    <>
                      <a
                        href={r.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-gray-600 text-white text-sm px-3 py-2 rounded hover:bg-gray-700"
                      >
                        View File
                      </a>

                      <a
                        href={r.downloadUrl || r.fileUrl}
                        className="bg-blue-600 text-white text-sm px-3 py-2 rounded hover:bg-blue-700"
                      >
                        Download
                      </a>
                    </>
                  )}

                </div>
              )}


            </div>
          ))}

          {list.length === 0 && (
            <p className="text-gray-500">
              No resources shared yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default Resources;