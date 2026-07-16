import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchChildren = createAsyncThunk(
  "children/fetchAll",
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/children", { params });
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch children");
    }
  }
);

export const registerChild = createAsyncThunk(
  "children/register",
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/children", formData);
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to register child");
    }
  }
);

export const matchVolunteerToChild = createAsyncThunk(
  "children/match",
  async ({ childId, volunteerId }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/children/${childId}/match`, { volunteerId });
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to match volunteer");
    }
  }
);

const childSlice = createSlice({
  name: "children",
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchChildren.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchChildren.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchChildren.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(registerChild.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      .addCase(matchVolunteerToChild.fulfilled, (state, action) => {
        const idx = state.list.findIndex((c) => c._id === action.payload._id);
        if (idx !== -1) state.list[idx] = action.payload;
      });
  },
});

export default childSlice.reducer;
