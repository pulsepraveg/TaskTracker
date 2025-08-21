import React, { useEffect, useState } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { check, getCurrentUser } from "../store/slice/authSlice";

const ProtectedRoute = () => {
  const dispatch = useDispatch();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);

  const handleGetUser = async () => {
    const res = await dispatch(getCurrentUser());
  }

  useEffect(() => {
    handleGetUser();
  }, [])

  useEffect(() => {
    const access = localStorage.getItem("access_token");
    const refresh = localStorage.getItem("refresh_token");

    const verifyToken = async () => {
      if (access) {
        setIsAuthenticated(true);
        setChecking(false);
      } else if (refresh) {
        try {
          const response = await dispatch(check({ refresh })).unwrap();
          if (response.access) {
            setIsAuthenticated(true);
          } else {
            setIsAuthenticated(false);
          }
        } catch (error) {
          setIsAuthenticated(false);
        } finally {
          setChecking(false);
        }
      } else {
        setIsAuthenticated(false);
        setChecking(false);
      }
    };

    verifyToken();
  }, [dispatch]);

  if (checking) return <div className="text-center py-10">Checking Auth...</div>;

  return isAuthenticated ? <Outlet /> : <Navigate to="/" replace />;
};

export default ProtectedRoute;
