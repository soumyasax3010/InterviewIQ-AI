import { createSlice } from '@reduxjs/toolkit';

// Holds the locally-parsed resume so the Interview Generator and later
// stages (e.g. the AI Interview workspace) can read it without re-parsing.
// Resume Analysis is fully offline — this slice stores heuristic output only.
const resumeSlice = createSlice({
  name: 'resume',
  initialState: null,
  reducers: {
    setParsedResume: (_state, action) => action.payload,
    clearParsedResume: () => null,
  },
});

export const { setParsedResume, clearParsedResume } = resumeSlice.actions;
export default resumeSlice.reducer;
