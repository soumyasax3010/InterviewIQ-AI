import { combineReducers } from '@reduxjs/toolkit';
import transcriptionReducer from './redux/transcriptionSlice';
import aiResponseReducer from './redux/aiResponseSlice';
import historyReducer from './redux/historySlice';
import resumeReducer from './redux/resumeSlice';
import interviewConfigReducer from './redux/interviewConfigSlice';

const rootReducer = combineReducers({
  transcription: transcriptionReducer,
  aiResponse: aiResponseReducer,
  history: historyReducer,
  resume: resumeReducer,
  interviewConfig: interviewConfigReducer,
});

export default rootReducer;
