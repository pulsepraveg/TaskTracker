import React, { useEffect, useState } from "react";
import { RxDashboard } from "react-icons/rx";
import {
  MdAddCircleOutline,
  MdAddTask,
  MdOutlineTaskAlt,
  MdOutlineViewAgenda,
  MdSwapHoriz,
} from "react-icons/md";
import { FaAngleDown, FaAngleRight } from "react-icons/fa";
import { CgMenu } from "react-icons/cg";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { toggleSideBarMenu } from "../store/slice/navbarSlice";
import { TbUsers } from "react-icons/tb";
import { IoAddCircleOutline, IoGitNetworkOutline } from "react-icons/io5";

const Sidebar = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [openSubMenus, setOpenSubMenus] = useState({});
  const userData = useSelector((state) => state.auth.userData);
  const selectedWorkspaceName = userData?.selected_workspace?.name || "";

  const dispatch = useDispatch();
  const location = useLocation();

  const isMobileMenuOpen = useSelector(
    (state) => state.navbar.isMobileMenuOpen
  );
  const isSideBarOpen = useSelector((state) => state.navbar.isSideBarOpen);

  const isActive = (currPath) => {
    return currPath === location.pathname ? "bg-gray-100" : "";
  };


  useEffect(() => {
    console.log(userData.selected_workspace?.id)
  },[userData])

  const navItems = [
    { icon: <RxDashboard />, label: "Dashboard", href: "/dashboard", isVisible: true, },
    {
      icon: <MdAddCircleOutline />,
      label: "Add",
      href: "/add", // ✅ Main link for second icon
      isVisible: true,
      // subItems: [
      //   { icon: <TbUsers />, label: "Projects", href: "/project/add" },
      //   { icon: <TbUsers />, label: "Operations", href: "/operation/add" },
      //   { icon: <TbUsers />, label: "Budget Item", href: "/budget-item/add" },
      //   { icon: <TbUsers />, label: "Meetings", href: "/meeting/add" },
      //   { icon: <TbUsers />, label: "Tasks", href: "/task/add" },
      // ],
    },
    {
      icon: <TbUsers />,
      label: "Meetings",
      href: "/project/view", // ✅ Main link for second icon
      isVisible: userData.selected_workspace?.id === 4 ? false : false,
    },
    {
      icon: <MdOutlineTaskAlt />,
      label: "Tasks",
      href: "/list", // ✅ Main link for second icon
      isVisible: true,
      // subItems: [
      //   { icon: <MdAddTask />, label: "Add", href: "/add" },
      //   { icon: <MdOutlineViewAgenda />, label: "List", href: "/list" },
      // ],
    },
  ];

  useEffect(() => {
    navItems.forEach((item, index) => {
      if (item.subItems) {
        const isSubItemActive = item.subItems.some((sub) =>
          location.pathname.startsWith(sub.href)
        );
        if (isSubItemActive) {
          setOpenSubMenus((prev) => ({ ...prev, [index]: true }));
        }
      }
      setIsSidebarCollapsed(true);
    });
  }, [location.pathname]);

  const toggleSubMenu = (index) => {
    setOpenSubMenus((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const handleSideBarMenu = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
    dispatch(toggleSideBarMenu());
  };

  return (
    <div className="h-screen flex sticky top-0 flex-col md:flex-row bg-gray-100 text-gray-800 z-20">
      <aside
        className={`bg-white shadow-lg pl-4 pt-5 md:pt-0 flex flex-col items-center md:items-stretch transition-all duration-300 ${isSidebarCollapsed ? "w-20" : "w-64"
          } ${isMobileMenuOpen ? "block absolute bottom-0 top-0" : "hidden"
          } md:block`}
      >
        {/* Header Section */}
        <div
          className={`justify-between items-center mb-6 ${isMobileMenuOpen ? "hidden" : "flex"
            } md:flex`}
        >
          <div className="flex items-center gap-2 text-center">
            {!isSidebarCollapsed && (
              <>
                {!selectedWorkspaceName.toLowerCase().includes("sbmu") && (
                  <img
                    src="/logo.png"
                    alt="Workspace Logo"
                    className={`h-14 md:h-16 object-contain transition-all duration-300 ${isSidebarCollapsed ? "mx-auto" : ""}`}
                  />
                )}
                <div className="hidden sm:block text-left">
                  <h1 className="text-xl md:text-2xl font-bold text-[#2f2e5c] leading-tight tracking-wide flex h-[64px] items-center">
                    {selectedWorkspaceName}
                  </h1>
                </div>
              </>
            )}
          </div>
          <button onClick={handleSideBarMenu} className="flex items-center m-auto mt-6 h-full cursor-pointer">
            <CgMenu className="text-xl mr-3" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="space-y-2 w-full md:pt-0 pt-12">
          {navItems.map((item, index) => (
            <div key={index}>
              <Link
                to={item.href || "#"}
                className={`flex items-center justify-between rounded hover:bg-gray-100 font-medium border-y-2 border-l-2 border-white hover:border-indigo-200 ${isActive(
                  item.href
                )} ${!item.isVisible && "hidden"}`}
                onClick={(e) => {
                  if (item.subItems) {
                    if (!item.href) e.preventDefault();
                    toggleSubMenu(index);
                  }
                  if (isMobileMenuOpen) {
                    dispatch(toggleMobileMenu());
                  }
                }}
              >
                <div className="relative group flex items-center gap-4 z-[9999] py-2 px-4">
                  <span className="text-xl">{item.icon}</span>
                  {!isSidebarCollapsed ? (
                    <span>{item.label}</span>
                  ) : (
                    <div className="absolute left-full top-1/2 transform -translate-y-1/2 border-l-0 border-2 border-indigo-200 whitespace-nowrap bg-gray-100 text-black text-md rounded-r pr-2 py-[6.25px] opacity-0 pointer-events-none transition-all duration-300 z-[9999] group-hover:opacity-100 group-hover:translate-x-2">
                      {item.label}
                    </div>
                  )}
                </div>

                {!isSidebarCollapsed && item.subItems && (
                  <span>
                    {openSubMenus[index] ? <FaAngleDown /> : <FaAngleRight />}
                  </span>
                )}
              </Link>
              {item.subItems && openSubMenus[index] && !isSidebarCollapsed && (
                <ul className="ml-10 mt-1 space-y-1">
                  {item.subItems.map((subItem, subIndex) => (
                    <li key={subIndex}>
                      <Link
                        to={subItem.href}
                        onClick={() => {
                          if (isMobileMenuOpen) {
                            dispatch(toggleMobileMenu());
                          }
                        }}
                        className={`flex items-center gap-4 py-1 px-2 rounded hover:bg-gray-100 font-medium ${isActive(
                          subItem.href
                        )}`}
                      >
                        <span className="text-xl">{subItem.icon}</span>
                        {subItem.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </nav>
      </aside>
    </div>
  );
};

export default Sidebar;
