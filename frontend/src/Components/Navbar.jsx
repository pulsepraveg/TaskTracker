import React, { useEffect, useRef, useState } from "react";
import { MdKeyboardArrowDown } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { toggleMobileMenu } from "../store/slice/navbarSlice";
import { Link, useNavigate } from "react-router-dom";
import { deleteNotification, getNotification } from "../store/slice/taskSlice";
import { format } from "date-fns";
import UserProfilePanel from "./ResComponents/UserProfilePanel";
import ChangePasswordPanel from "./ResComponents/ChangePasswordPanel";
import sbmLogo from "/logo2.png";
import gsrtcLogo from "/logo.png";
import defaultLogo from "/logo.png";
import { IoGitNetworkOutline } from "react-icons/io5";


const Navbar = () => {
  const [isProfileCollapsed, setIsProfileCollapsed] = useState(false);
  const [isNotifCollapsed, setIsNotifCollapsed] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showProfilePanel, setShowProfilePanel] = useState(false);
  const [showPasswordPanel, setShowPasswordPanel] = useState(false);
  const dispatch = useDispatch();
  const isMobileMenuOpen = useSelector((state) => state.navbar.isMobileMenuOpen);
  const isSideBarOpen = useSelector((state) => state.navbar.isSideBarOpen);
  const userData = useSelector((state) => state.auth.userData);
  const [initial, setInitial] = useState();
  const navigate = useNavigate();
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    navigate("/");
  };

  const handleGetNotification = async () => {
    const res = await dispatch(getNotification());
    if (!getNotification.rejected.match(res)) {
      setNotifications(res.payload || []);
    }
  };

  const handleRedirectToTask = async (taskId, id) => {
    const res = dispatch(deleteNotification(id));
    if (!deleteNotification.rejected.match(res)) {
      navigate(`/view/${taskId}`);
    }
  };

  const getWorkspaceLogo = (name = "") => {
    const lower = name.toLowerCase();
    if (lower.includes("gsrtc")) return gsrtcLogo;
    if (lower.includes("sbmu") || lower.includes("swachh")) return sbmLogo;
    return defaultLogo;
  };

  const selectedWorkspaceName = userData?.selected_workspace?.name || "";

  const logoSrc = getWorkspaceLogo(selectedWorkspaceName);


  useEffect(() => {
    setInitial(
      `${userData.first_name?.charAt(0) || ""}${userData.last_name?.charAt(0) || ""}`.toUpperCase()
    );
  }, [userData]);

  useEffect(() => {
    handleGetNotification();

    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileCollapsed(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifCollapsed(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);




  return (
    <nav className="bg-white sticky top-0 z-25">
      <div className="mx-auto px-2 sm:px-6 lg:px-8">
        <div className="relative flex h-16 items-center justify-between">
          {/* Mobile menu toggle */}
          <div className="absolute inset-y-0 left-0 flex items-center sm:hidden">
            <button
              type="button"
              onClick={() => dispatch(toggleMobileMenu())}
              className="relative inline-flex items-center justify-center rounded-md p-2 text-gray hover:text-gray-500 focus:outline-none cursor-pointer"
            >
              <svg
                className={`${!isMobileMenuOpen ? "block" : "hidden"} size-6`}
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
              <svg
                className={`${isMobileMenuOpen ? "block" : "hidden"} size-6`}
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Logo area */}
          <div className="flex items-center gap-2">
            {/* Desktop: visible only when sidebar is open on sm and up */}
            <div className={`items-center gap-2 text-center flex md:ml-0 ml-10 ${isSideBarOpen ? "flex" : "hidden"}`}>
              <img src={logoSrc} alt="Workspace Logo" className="h-14 md:h-16 object-contain" />
              <div className="text-left">
                <h1 className="text-xl md:text-2xl font-bold text-[#2f2e5c] leading-tight tracking-wide">
                  {selectedWorkspaceName}
                </h1>
              </div>
            </div>

            {/* Mobile: visible only on small screens */}
            {/* <div className="flex sm:hidden items-center gap-2 ml-10">
                <img src={logoSrc} alt="Workspace Logo" className="h-10 object-contain" />
              <h1 className="text-lg font-bold text-[#2f2e5c]">{selectedWorkspaceName}</h1>
            </div> */}
          </div>


          {/* Right section: notifications + profile */}
          <div className="flex flex-1 items-center justify-end space-x-4 pr-2">
            {
              userData?.workspaces?.length > 1 && (
                <Link
                  className="text-lg text-gray-600 hover:text-gray-800 p-1"
                  to="/workspace"
                >
                  <IoGitNetworkOutline />
                </Link>
              )
            }
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setIsNotifCollapsed((prev) => !prev)}
                className="relative rounded-full p-1 text-gray-600 hover:text-gray-800 focus:outline-none cursor-pointer"
              >
                <svg className="size-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"
                  />
                </svg>
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-semibold px-1.5 py-[1px] rounded-full">
                    {notifications.length}
                  </span>
                )}
              </button>
              {isNotifCollapsed && (
                <div className="absolute right-[-55px] mt-4 w-80 max-h-96 overflow-hidden bg-white shadow-xl rounded-lg ring-1 ring-black/10 z-50 animate-fade-in">
                  <div className="px-4 py-3 border-b border-gray-200 font-semibold text-gray-800 text-base bg-gray-50">
                    Notifications
                  </div>
                  <ul className="divide-y divide-gray-100 max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
                    {notifications.length > 0 ? (
                      notifications.map((n) => (
                        <li
                          key={n.id}
                          className="px-4 py-3 hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                          onClick={() => handleRedirectToTask(n.task, n.id)}
                        >
                          <p
                            dangerouslySetInnerHTML={{ __html: n.message }}
                            className="text-sm text-gray-700 font-medium"
                          ></p>
                          <p className="text-xs text-gray-500 mt-1">
                            {format(new Date(n.created_at), "dd-MM-yyyy hh:mm a")}
                          </p>
                        </li>
                      ))
                    ) : (
                      <li className="px-4 py-4 text-sm text-gray-500 text-center">No notifications found.</li>
                    )}
                  </ul>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setIsProfileCollapsed((v) => !v)}
                className="relative flex items-center rounded-full focus:outline-none cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-blue-400 text-white flex items-center justify-center font-semibold text-sm">
                  {initial}
                </div>
                <MdKeyboardArrowDown className="ml-1 text-xl" />
              </button>

              {isProfileCollapsed && (
                <div className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black/5">
                  <Link
                    to="#"
                    onClick={() => {
                      setIsProfileCollapsed(false);
                      setShowProfilePanel(true);
                    }}
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                  >
                    Your Profile
                  </Link>
                  <Link
                    onClick={() => {
                      setIsProfileCollapsed(false);
                      setShowPasswordPanel(true);
                    }}
                    to="#"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                  >
                    Change Password
                  </Link>
                  <a
                    onClick={logout}
                    className="cursor-pointer block px-4 py-2 text-gray-700 hover:bg-gray-100"
                  >
                    Sign out
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showProfilePanel && (
        <UserProfilePanel user={userData} onClose={() => setShowProfilePanel(false)} />
      )}

      {showPasswordPanel && (
        <ChangePasswordPanel onClose={() => setShowPasswordPanel(false)} />
      )}
    </nav>
  );
};

export default Navbar;
