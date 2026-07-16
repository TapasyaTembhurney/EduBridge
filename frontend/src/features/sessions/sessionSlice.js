import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchSessions = createAsyncThunk(
  "sessions/fetchAll",
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/sessions", { params });
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch sessions");
    }
  }
);

export const createSession = createAsyncThunk(
  "sessions/create",
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/sessions", formData);
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to create session");
    }
  }
);

export const updateSession = createAsyncThunk(
  "sessions/update",
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/sessions/${id}`, updates);
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update session");
    }
  }
);

const sessionSlice = createSlice({
  name: "sessions",
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSessions.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSessions.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchSessions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createSession.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(updateSession.fulfilled, (state, action) => {
        const idx = state.list.findIndex((s) => s._id === action.payload._id);
        if (idx !== -1) state.list[idx] = action.payload;
      });
  },
});

export default sessionSlice.reducer;
