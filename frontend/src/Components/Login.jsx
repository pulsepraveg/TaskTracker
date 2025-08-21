import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { login, check } from "../store/slice/authSlice";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";

const Login = () => {
  const [data, setData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false); // ✅ New state for button loading

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const access = localStorage.getItem("access_token");
    const refresh = localStorage.getItem("refresh_token");

    const checkAuth = async () => {
      if (access) {
        navigate("/list", { replace: true });
      } else if (refresh) {
        try {
          const res = await dispatch(check({ refresh })).unwrap();
          if (res.access) {
            localStorage.setItem("access_token", res.access);
            navigate("/list", { replace: true });
          }
        } catch {
          // Not authenticated
        }
      }
    };

    checkAuth();
  }, [dispatch, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true); // ✅ Start loading
    try {
      const res = await dispatch(login(data));
      if (login.rejected.match(res)) {
        toast.error("Invalid Login Credentials");
      } else {
        navigate("/list");
        toast.success(`Welcome ${res.payload.first_name} ${res.payload.last_name}`);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false); // ✅ Stop loading
    }
  };

  return (
    <div className="h-[100svh] flex pt-[5vw] justify-center bg-blue-50 px-4">
      <div className="w-full max-w-md">
        {/* Logo Section */}
        <div className="justify-center gap-4 mb-10 text-center">
          <img src="/logo.png" alt="GSRTC Logo" className="h-20 md:h-24 object-contain m-auto" />
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-[#2f2e5c] tracking-wide">GSRTC</h1>
            <p className="text-sm md:text-base text-gray-500 font-medium mt-1">
              Gujarat State Road Transport Corporation
            </p>
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <h2 className="text-3xl font-bold text-center mb-6 text-gray-800">Login</h2>

          <form onSubmit={handleLogin}>
            {/* Email Field */}
            <div className="mb-4">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email address
              </label>
              <input
                type="email"
                id="email"
                value={data.email}
                onChange={(e) => setData({ ...data, email: e.target.value })}
                placeholder="you@example.com"
                autoComplete="username"
                className="w-full px-4 py-2 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Password Field */}
            <div className="mb-4 relative">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                value={data.password}
                onChange={(e) => setData({ ...data, password: e.target.value })}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full px-4 py-2 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-9 text-xl text-gray-500 hover:text-gray-700 focus:outline-none"
              >
                {showPassword ? <AiFillEyeInvisible /> : <AiFillEye />}
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading} // ✅ Disable button while loading
              className={`mt-2 w-full ${
                loading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
              } text-white font-semibold py-2 px-4 rounded-md shadow-sm transition-colors duration-200`}
            >
              {loading ? "Signing in" : "Sign in"} {/* ✅ Dynamic text */}
            </button>
          </form>

          <Toaster />
        </div>
      </div>
    </div>
  );
};

export default Login;
