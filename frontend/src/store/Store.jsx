import { configureStore } from "@reduxjs/toolkit";
import navbarReducer from "./slice/navbarSlice";
import authReducer from "./slice/authSlice";
import taskReducer from "./slice/taskSlice";
import dashboardReducer from "./slice/dashboardSlice";
import projectsReducer from "./slice/projectSlice";

export default configureStore({
    reducer:{
        navbar: navbarReducer,
        auth: authReducer,
        task: taskReducer,
        dashboard: dashboardReducer,
        projects: projectsReducer,
    }
});