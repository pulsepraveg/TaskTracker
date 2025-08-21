import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "../../utils/axiosInstance";

export const addTask = createAsyncThunk("addtask", async (data, { rejectWithValue }) => {
    try {
        const response = await axios.post("/tasks/", data);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "add task error");
    }
});

export const addTaskAttachment = createAsyncThunk("addTaskAttachment", async ({ ID, file }, { rejectWithValue }) => {
    try {
        const response = await axios.post(`/tasks/${ID}/attachments/`, file, {
            headers: {
                'Content-Type': 'multipart/form-data', // ✅ OK to set here
            },
        });
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "addTaskAttachment error");
    }
});

export const getTasks = createAsyncThunk("getTasks", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get("/tasks/");
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "get task error");
    }
});

export const getTaskById = createAsyncThunk("getTaskById", async (id, { rejectWithValue }) => {
    try {
        const response = await axios.get(`/tasks/${id}/details/`);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getTaskById error");
    }
});

export const getCategories = createAsyncThunk("getCategories", async (id, { rejectWithValue }) => {
    try {
        const response = await axios.get(`/categories/`);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getTaskById error");
    }
});

export const updateTask = createAsyncThunk("updateTask", async ({ data, id }, { rejectWithValue }) => {
    try {
        const response = await axios.put(`/tasks/${id}/`, data);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "add task error");
    }
});

export const deleteTask = createAsyncThunk("deleteTask", async (id, { rejectWithValue }) => {
    try {
        const response = await axios.delete(`/tasks/${id}/`);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "add task error");
    }
});

export const addStatusUpdate = createAsyncThunk("addStatusUpdate", async ({ id, data }, { rejectWithValue }) => {
    try {
        const response = await axios.post(`/tasks/${id}/update/`, data, {
            headers: {
                'Content-Type': 'multipart/form-data', // ✅ OK to set here
            },
        });
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "addStatusUpdate");
    }
});

export const addSubTask = createAsyncThunk("addSubTask", async ({ id, data }, { rejectWithValue }) => {
    try {
        const response = await axios.post(`/tasks/${id}/subtasks/`, data);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "add task error");
    }
});

export const getNotification = createAsyncThunk("getNotification", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get(`/notifications/`);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getNotification error");
    }
});

export const deleteNotification = createAsyncThunk("deleteNotification", async (id, { rejectWithValue }) => {
    try {
        const response = await axios.post(`/notifications/${id}/mark_as_read/`);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "deleteNotification error");
    }
});

export const statusUpdateForSubTask = createAsyncThunk("statusUpdateForSubTask", async ({ data, id }, { rejectWithValue }) => {
    try {
        const response = await axios.post(`/subtasks/${id}/update/`, data, {
            headers: {
                'Content-Type': 'multipart/form-data', // ✅ OK to set here
            },
        });
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "statusUpdateForSubTask error");
    }
});

export const changeStatus = createAsyncThunk("changeStatus", async ({ id, data }, { rejectWithValue }) => {
    try {
        const response = await axios.post(`/tasks/${id}/change_status/`, data);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "changeStatus error");
    }
});

export const approveStatus = createAsyncThunk("approveStatus", async ({ id }, { rejectWithValue }) => {
    try {
        const response = await axios.post(`/tasks/${id}/approve/`);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "approveStatus error");
    }
});

export const updateSupervisor = createAsyncThunk("updateSupervisor", async ({ data, id }, { rejectWithValue }) => {
    try {
        const response = await axios.patch(`/tasks/${id}/`, data);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "updateSupervisor error");
    }
});

export const getAttachments = createAsyncThunk("getAttachments", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get(`/serve-pdf/186240307050_a10VhnY.pdf`);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getAttachments error");
    }
});

export const getPriority = createAsyncThunk("getPriority", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get(`/priorities/`);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getPriority error");
    }
});

export const getTaskType = createAsyncThunk("getTaskType", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get(`/task-types/`);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getTaskType error");
    }
});

export const getImpactArea = createAsyncThunk("getImpactArea", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get(`/impact-area/`);
        return response.data;
    } catch (error) {
        console.log(error);
        return rejectWithValue(error.response?.data || "getImpactArea error");
    }
});

const taskSlice = createSlice({
    name: "task",
    initialState: {
        loading: false,
        error: "",
        data: [],
        sortedData: [],
    },
    reducers: {
        setSortedTasks: (state, action) => {
            state.sortedData = action.payload; // full array of sorted tasks
        },
        setSortedTaskIds: (state, action) => {
            state.sortedData = action.payload.map((task) => task.id); // only IDs
            sessionStorage.setItem("sortedTaskIds", JSON.stringify(action.payload.map((task) => task.id)));
        },
    },
    extraReducers: builder => {
        builder
            // add task
            .addCase(addTask.pending, (state) => {
                state.error = "";
            })
            .addCase(addTask.fulfilled, (state, action) => {
                state.data = action.payload;
            })
            .addCase(addTask.rejected, (state, action) => {
                state.error = action.payload;
            })

            // get task
            .addCase(getTasks.pending, (state) => {
                state.loading = true;     // 👈 Start loading
                state.error = "";
            })
            .addCase(getTasks.fulfilled, (state, action) => {
                state.loading = false;    // 👈 Stop loading
                state.data = action.payload;
            })
            .addCase(getTasks.rejected, (state, action) => {
                state.loading = false;    // 👈 Stop loading
                state.error = action.payload;
            })


            // getTaskById
            .addCase(getTaskById.pending, (state) => {
                state.error = "";
            })
            .addCase(getTaskById.fulfilled, (state, action) => {
                state.data = action.payload;
            })
            .addCase(getTaskById.rejected, (state, action) => {
                state.error = action.payload;
            })

            // addStatusUpdate
            .addCase(addStatusUpdate.pending, (state) => {
                state.error = "";
            })
            .addCase(addStatusUpdate.fulfilled, (state, action) => {
                state.data = action.payload;
            })
            .addCase(addStatusUpdate.rejected, (state, action) => {
                state.error = action.payload;
            })
    }
})

export const { setSortedTasks, setSortedTaskIds } = taskSlice.actions;
export default taskSlice.reducer;