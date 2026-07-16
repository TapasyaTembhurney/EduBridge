import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchDonations = createAsyncThunk(
  "donations/fetchAll",
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/donations", { params });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch donations");
    }
  }
);

export const createDonation = createAsyncThunk(
  "donations/create",
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/donations", formData);
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to create donation");
    }
  }
);

const donationSlice = createSlice({
  name: "donations",
  initialState: { list: [], totalAmount: 0, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDonations.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDonations.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.data;
        state.totalAmount = action.payload.totalAmount;
      })
      .addCase(fetchDonations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createDonation.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      });
  },
});

export default donationSlice.reducer;
