import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

// ==========================================
// FETCH ALL RESOURCES
// ==========================================
export const fetchResources = createAsyncThunk(
  "resources/fetchAll",

  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/resources", {
        params,
      });

      // Backend returns the array directly
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message ||
          "Failed to fetch resources"
      );
    }
  }
);

// ==========================================
// UPLOAD RESOURCE
// ==========================================
export const uploadResource = createAsyncThunk(
  "resources/upload",

  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await api.post(
        "/resources",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // Backend returns { message, resource }
      return data.resource;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message ||
          "Failed to upload resource"
      );
    }
  }
);

// ==========================================
// SLICE
// ==========================================
const resourceSlice = createSlice({
  name: "resources",

  initialState: {
    list: [],
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder

      // FETCH
      .addCase(fetchResources.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchResources.fulfilled, (state, action) => {
        state.loading = false;

        // Make absolutely sure list is always an array
        state.list = Array.isArray(action.payload)
          ? action.payload
          : [];
      })

      .addCase(fetchResources.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.list = [];
      })

      // UPLOAD
      .addCase(uploadResource.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(uploadResource.fulfilled, (state, action) => {
        state.loading = false;

        if (action.payload) {
          state.list.unshift(action.payload);
        }
      })

      .addCase(uploadResource.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default resourceSlice.reducer;