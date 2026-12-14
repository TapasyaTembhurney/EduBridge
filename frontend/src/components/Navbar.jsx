import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { useTranslation } from "react-i18next";

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {t , i18n} = useTranslation();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const links = [
    { to: "/", label: t("nav.dashboard") },
    { to: "/children", label: t("nav.children") },
    { to: "/sessions", label: t("nav.sessions") },
    { to: "/resources", label: t("nav.resources") },
    { to: "/ai-quiz", label: "AI Quiz ✨" },
    { to: "/feed", label: t("nav.feedback") },
    { to: "/donations", label: t("nav.donations") },
  ];

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <nav className="bg-primary-700 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-16">
        <Link to="/" className="leading-tight">
          <div className="font-bold text-lg">EduBridge</div>
          <div className="text-xs font-normal text-blue-100">A community education platform</div>
        </Link>

        {user && (
          <div className="hidden md:flex gap-6 text-sm">
            {links.map((link) => (
              <Link key={link.to} to={link.to} className="hover:text-primary-100 transition">
                {link.label}
              </Link>
            ))}
          </div>
        )}

        <div className="flex items-center gap-3">
          {/* <div className="flex gap-1 mr-2">
            <button 
            onClick={() => changeLanguage("en")}
            className={`text-xs px-2 py-1 rounded ${i18n.language === "en" ? "bg-white text text-primary-700" : "text-white"}`}
            >
              EN
            </button>
            <button
            onClick={() => changeLanguage("hi")}
            className={`text-xs px-2 py-1 rounded ${i18n.language === "hi" ? "bg-white text-primary-700" : "text-white"}`}
            >
              हिं
            </button>
          </div> */}

          {user ? (
            <>
              <Link to="/profile" className="text-sm hover:underline">
                {user.name}
              </Link>
              <button
                onClick={handleLogout}
                className="bg-primary-600 hover:bg-primary-500 px-3 py-1.5 rounded text-sm transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm hover:underline">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-white text-primary-700 px-3 py-1.5 rounded text-sm font-medium hover:bg-primary-50 transition"
              >
                Join as Volunteer
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
