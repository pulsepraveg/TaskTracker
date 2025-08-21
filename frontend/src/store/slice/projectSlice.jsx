import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "../../utils/axiosInstance";

export const getAllProjects = createAsyncThunk("getAllProjects", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get("/projects/");
        console.log(response.data)
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getProjects error");
    }
});

export const getProjects = createAsyncThunk("getProjects", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get("/projects/1/");
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getProjects error");
    }
});

export const milestoneStatusUpdate = createAsyncThunk("milestoneStatusUpdate", async (data, { rejectWithValue }) => {
    try {
        const response = await axios.post("/milestone-updates/", data, {
            headers: {
                'Content-Type': 'multipart/form-data', // ✅ OK to set here
            },
        });
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "milestoneStatusUpdate error");
    }
});


export const addMilestone = createAsyncThunk("addMilestone", async (data, { rejectWithValue }) => {
    try {
        const response = await axios.post("/milestones/", data);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "addMilestone error");
    }
});

export const editMilestone = createAsyncThunk("editMilestone", async ({ id, data }, { rejectWithValue }) => {
    try {
        const response = await axios.patch(`/milestones/${id}/`, data);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "editMilestone error");
    }
});

export const editMilestoneStatusUpdate = createAsyncThunk("editMilestoneStatusUpdate", async ({ id, data }, { rejectWithValue }) => {
    try {
        const response = await axios.patch(`/milestone-updates/${id}/`, data, {
            headers: {
                'Content-Type': 'multipart/form-data', // ✅ OK to set here
            },
        });
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "editMilestoneStatusUpdate error");
    }
});

const projectSlice = createSlice({
    name: "projects",
    initialState: {
        error: "",
        data: [],
    },
    extraReducers: builder => {
        builder

            // getProjects
            .addCase(getProjects.pending, (state) => {
                state.error = "";
            })
            .addCase(getProjects.fulfilled, (state, action) => {
                state.data = action.payload;
            })
            .addCase(getProjects.rejected, (state, action) => {
                state.error = action.payload;
            })

    }
})

export default projectSlice.reducer;