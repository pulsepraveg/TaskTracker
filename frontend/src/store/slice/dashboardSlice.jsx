import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "../../utils/axiosInstance";

export const getDashData = createAsyncThunk("getDashData", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get("/dashboard/");
        console.log(response.data)
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getDashData error");
    }
});


const dashboardSlice = createSlice({
    name: "dashboard",
    initialState: {
        error: "",
        data: []
    },
    extraReducers: builder => {
        builder
            .addCase(getDashData.pending, (state) => {
                state.error = "";
            })
            .addCase(getDashData.fulfilled, (state, action) => {
                state.data = action.payload;
            })
            .addCase(getDashData.rejected, (state, action) => {
                state.error = action.payload;
            })

    }
})

export default dashboardSlice.reducer;