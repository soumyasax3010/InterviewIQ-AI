import { createSlice } from '@reduxjs/toolkit';

// Holds the Interview Generator selections (company, role, interview types,
// difficulty) so the Interview workspace can read them without passing them
// through the URL. Cleared alongside the resume when a new session starts.
const interviewConfigSlice = createSlice({
  name: 'interviewConfig',
  initialState: null,
  reducers: {
    setInterviewConfig: (_state, action) => action.payload,
    clearInterviewConfig: () => null,
  },
});

export const { setInterviewConfig, clearInterviewConfig } = interviewConfigSlice.actions;
export default interviewConfigSlice.reducer;
