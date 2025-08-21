import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "../../utils/axiosInstance";

export const register = createAsyncThunk("register", async (data, { rejectWithValue }) => {
    try {
        const response = await axios.post("/register", data);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "register error");
    }
});

export const login = createAsyncThunk("login", async (data, { rejectWithValue }) => {
    try {
        const response = await axios.post("/token/", data);
        localStorage.setItem('access_token', response.data.access);
        localStorage.setItem('refresh_token', response.data.refresh);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "login error");
    }
});

export const check = createAsyncThunk("check", async (data, { rejectWithValue }) => {
    try {
        const response = await axios.post("/token/refresh/", data);
        localStorage.setItem('access_token', response.data.access);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "refresh error");
    }
});

export const getCurrentUser = createAsyncThunk("getCurrentUser", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get("/me/");
        console.log(response.data)
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getCurrentUser error");
    }
});

export const setUserWorkspace = createAsyncThunk("setUserWorkspace", async (data, { rejectWithValue }) => {
    try {
        const response = await axios.patch("/users/me/select-workspace/", data);
        console.log(response.data)
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "setUserWorkspace error");
    }
});

export const getWorkspaces = createAsyncThunk("getWorkspaces", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get("/workspaces/");
        console.log("response.data", response.data);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getWorkspaces error");
    }
});

export const getAllUsers = createAsyncThunk("getAllUsers", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get("/users/");
        console.log(response.data)
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getAllUsers error");
    }
});

export const updateUser = createAsyncThunk("updateUser", async (data, { rejectWithValue }) => {
    try {
        const response = await axios.patch("/user/profile/update/", data);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "updateUser error");
    }
});

export const updatePassword = createAsyncThunk("updatePassword", async (data, { rejectWithValue }) => {
    try {
        const response = await axios.post("/change-password/", data);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "updatePassword error");
    }
});

const authSlice = createSlice({
    name: "auth",
    initialState: {
        error: "",
        isAuthenticated: false,
        access_token: "",
        refresh_token: "",
        userData: [],
        usersData: [],
        loading: false
    },
    extraReducers: builder => {
        builder

            // login
            .addCase(login.pending, (state) => {
                state.error = "";
            })
            .addCase(login.fulfilled, (state, action) => {
                state.access_token = action.payload.access;
                state.refresh_token = action.payload.refresh;
            })
            .addCase(login.rejected, (state, action) => {
                state.error = action.payload;
            })

            // check
            .addCase(check.pending, (state) => {
                state.error = "";
            })
            .addCase(check.fulfilled, (state, action) => {
                state.refresh_token = action.payload.refresh;
            })
            .addCase(check.rejected, (state, action) => {
                state.error = action.payload;
            })

            // getCurrentUsers
            .addCase(getCurrentUser.pending, (state) => {
                state.error = "";
            })
            .addCase(getCurrentUser.fulfilled, (state, action) => {
                state.userData = action.payload;
            })
            .addCase(getCurrentUser.rejected, (state, action) => {
                state.error = action.payload;
            })

            // getAllUsers
            .addCase(getAllUsers.pending, (state) => {
                state.error = "";
            })
            .addCase(getAllUsers.fulfilled, (state, action) => {
                state.usersData = action.payload;
            })
            .addCase(getAllUsers.rejected, (state, action) => {
                state.error = action.payload;
            })
    }
})

export default authSlice.reducer;