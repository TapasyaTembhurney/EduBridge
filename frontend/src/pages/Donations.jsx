import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { fetchDonations, createDonation } from "../features/donations/donationSlice";
import Loader from "../components/Loader";

const Donations = () => {
  const dispatch = useDispatch();
  const { list, totalAmount, loading } = useSelector((state) => state.donations);
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    dispatch(fetchDonations());
  }, [dispatch]);

  const onSubmit = (data) => {
    dispatch(createDonation(data));
    reset();
    setShowForm(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Donations</h1>
          <p className="text-gray-500 text-sm">Total raised: ₹{totalAmount}</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition"
        >
          {showForm ? "Cancel" : "+ Make a Donation"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <select {...register("type", { required: true })} className="border rounded px-3 py-2">
            <option value="money">Money</option>
            <option value="books">Books</option>
            <option value="stationery">Stationery</option>
            <option value="clothes">Clothes</option>
            <option value="other">Other</option>
          </select>
          <input type="number" placeholder="Amount (if money)" {...register("amount")} className="border rounded px-3 py-2" />
          <textarea placeholder="Description" {...register("description")} className="border rounded px-3 py-2 md:col-span-2" rows={2} />
          <button type="submit" className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 md:col-span-2">
            Submit Donation
          </button>
        </form>
      )}

      {loading ? (
        <Loader />
      ) : (
        <div className="bg-white rounded-lg shadow divide-y">
          {list.map((d) => (
            <div key={d._id} className="p-4 flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-800 capitalize">{d.type} — {d.donor?.name}</p>
                <p className="text-sm text-gray-500">{d.description}</p>
              </div>
              <div className="text-right">
                {d.type === "money" && <p className="font-semibold text-primary-700">₹{d.amount}</p>}
                <p className="text-xs text-gray-400 capitalize">{d.status}</p>
              </div>
            </div>
          ))}
          {list.length === 0 && <p className="text-gray-500 p-4">No donations recorded yet.</p>}
        </div>
      )}
    </div>
  );
};

export default Donations;
