import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchChildren } from "../features/children/childSlice";
import { fetchSessions } from "../features/sessions/sessionSlice";
import { fetchDonations } from "../features/donations/donationSlice";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const StatCard = ({ label, value, to }) => (
  <Link to={to} className="bg-white rounded-lg shadow p-5 hover:shadow-md transition block">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="text-3xl font-bold text-primary-700 mt-1">{value}</p>
  </Link>
);

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { list: children } = useSelector((state) => state.children);
  const { list: sessions } = useSelector((state) => state.sessions);
  const { list: donations, totalAmount } = useSelector((state) => state.donations);

  useEffect(() => {
    dispatch(fetchChildren());
    dispatch(fetchSessions());
    dispatch(fetchDonations());
  }, [dispatch]);

  const statusCounts = ["pending", "matched", "in-progress", "completed"].map((status) => ({
    status,
    count: children.filter((c) => c.status === status).length,
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
      <p className="text-gray-500 mb-6">Here's what's happening on the platform right now.</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Children Registered" value={children.length} to="/children" />
        <StatCard label="Tutoring Sessions" value={sessions.length} to="/sessions" />
        <StatCard label="Donations" value={donations.length} to="/donations" />
        <StatCard label="Total Donated (₹)" value={totalAmount} to="/donations" />
      </div>

      <div className="bg-white rounded-lg shadow p-5">
        <h2 className="font-semibold text-gray-700 mb-4">Children by Status</h2>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={statusCounts}>
            <XAxis dataKey="status" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;
