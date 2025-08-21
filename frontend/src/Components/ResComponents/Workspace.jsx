import React, { useEffect, useState } from "react";
import Navbar from "../Navbar";
import Sidebar from "../Sidebar";
import { useDispatch, useSelector } from "react-redux";
import { getCurrentUser, getWorkspaces, setUserWorkspace } from "../../store/slice/authSlice";
import sbmLogo from "/logo2.png";
import gsrtcLogo from "/logo.png";
import { useNavigate } from "react-router-dom";
import { toggleMobileMenu } from "../../store/slice/navbarSlice";

export default function Workspace() {
  const dispatch = useDispatch();
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const userData = useSelector((state) => state.auth.userData);

  const navigate = useNavigate();

  const handleGetWorkspaces = async () => {
    const res = await dispatch(getWorkspaces());
    if (getWorkspaces.rejected.match(res)) {
      console.error("Failed to fetch workspaces:", res.payload);
    } else {
      const formatted = res.payload.map((item) => {
        let logo = "/default-logo.png";

        if (item.name?.toLowerCase().includes("gsrtc")) {
          logo = gsrtcLogo;
        } else if (
          item.name?.toLowerCase().includes("sbmu") ||
          item.name?.toLowerCase().includes("swachh")
        ) {
          logo = sbmLogo;
        }

        return {
          id: item.id,
          name: item.name,
          users: item.members?.length || 0,
          logo,
        };
      });

      setWorkspaces(formatted);
    }
  };

  const handleSetWorkspace = async (data) => {
    const res = await dispatch(setUserWorkspace(data));
    if (setUserWorkspace.rejected.match(res)) {
      console.error("Failed to set workspace:", res.payload);
    } else {
      dispatch(getCurrentUser());
      navigate("/list");
    }
  };

  // Fetch workspaces on mount
  useEffect(() => {
    handleGetWorkspaces();
    dispatch(toggleMobileMenu());
  }, [dispatch]);

  // Auto-set workspace and redirect if only one
  useEffect(() => {
    if (userData?.workspaces?.length === 1) {
      const onlyWorkspaceId = userData.workspaces[0].id;
      handleSetWorkspace({ selected_workspace: onlyWorkspaceId });
    }
  }, [userData]);

  // Update selected index when userData or workspaces change
  useEffect(() => {
    if (workspaces.length && userData?.selected_workspace?.id) {
      const index = workspaces.findIndex(
        (w) => w.id === userData.selected_workspace.id
      );
      if (index !== -1) setSelectedIndex(index);
    }
  }, [userData?.selected_workspace, workspaces]);

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">Workspace</h1>
            </div>

            {workspaces.length > 1 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {workspaces.map((workspace, index) => {
                  const isSelected = index === selectedIndex;

                  return (
                    <div
                      key={workspace.id}
                      onClick={() => {
                        setSelectedIndex(index);
                        handleSetWorkspace({ selected_workspace: workspace.id });
                      }}
                      className={`group relative cursor-pointer rounded-2xl p-4 transition-all duration-300 border shadow-md hover:shadow-xl backdrop-blur-sm ${isSelected
                          ? "bg-blue-100/50 border-blue-400 ring-2 ring-blue-300"
                          : "bg-white/60 hover:bg-white border-gray-200"
                        }`}
                    >
                      {isSelected && (
                        <div className="absolute top-2 right-2 flex items-center gap-1 text-xs font-semibold text-blue-600">
                          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                          Selected
                        </div>
                      )}

                      <div className="w-full max-w-[80px] h-16 mx-auto mb-2 flex items-center justify-center">
                        <img
                          src={workspace.logo}
                          alt={workspace.name}
                          className="max-h-12 w-auto object-contain"
                        />
                      </div>


                      <div className="text-center text-lg font-semibold text-gray-800">
                        {workspace.name}
                      </div>

                      <div className="text-center text-sm text-gray-500 mt-1">
                        {workspace.users} Users
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500">Redirecting to your workspace...</p>
            )}
          </div>
        </main>

      </div>
    </div>
  );
}
