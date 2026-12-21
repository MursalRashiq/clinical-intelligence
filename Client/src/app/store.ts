import { configureStore } from '@reduxjs/toolkit';
import patientReducer from '../features/patientSlice';
import authReducer from '../features/authSlice';

export const store = configureStore({
  reducer: {
    patient: patientReducer,
    auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
