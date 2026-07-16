import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import childReducer from "../features/children/childSlice";
import sessionReducer from "../features/sessions/sessionSlice";
import resourceReducer from "../features/resources/resourceSlice";
import postReducer from "../features/posts/postSlice";
import donationReducer from "../features/donations/donationSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    children: childReducer,
    sessions: sessionReducer,
    resources: resourceReducer,
    posts: postReducer,
    donations: donationReducer,
  },
});
