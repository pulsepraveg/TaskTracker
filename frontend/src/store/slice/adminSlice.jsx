import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "../../utils/axiosInstance";

export const getCurrentUsers = createAsyncThunk("getCurrentUsers", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get("/users/");
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getCurrentUsers error");
    }
});

export const getRoles = createAsyncThunk("getRoles", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get("/roles/");
        console.log(response.data)
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getRoles error");
    }
});

export const getDepartment = createAsyncThunk("getDepartment", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get("/departments/");
        console.log(response.data)
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getDepartment error");
    }
});

const adminSlice = createSlice({
    name: "admin",
    initialState: {
        error: "",
        userData: [],
        usersData: [],
        loading: false
    },
    extraReducers: builder => {
        builder
            // getCurrentUsers
            .addCase(getCurrentUsers.pending, (state) => {
                state.error = "";
            })
            .addCase(getCurrentUsers.fulfilled, (state, action) => {
                state.usersData = action.payload;
            })
            .addCase(getCurrentUsers.rejected, (state, action) => {
                state.error = action.payload;
            })

    }
})

export default adminSlice.reducer;