import { configureStore } from '@reduxjs/toolkit';
import rootReducer from './reducers';
import { setInterviewConfig } from './redux/interviewConfigSlice';
import { setParsedResume } from './redux/resumeSlice';

function redactInterviewFocus(config) {
  if (!config) return config;
  return {
    ...config,
    ...(config.requirementFocus ? { requirementFocus: '[redacted]' } : {}),
    ...(config.storyFocus ? { storyFocus: '[redacted]' } : {}),
  };
}

const store = configureStore({
  reducer: rootReducer,
  devTools: {
    actionSanitizer: (action) => {
      if (setParsedResume.match(action)) return { ...action, payload: '[redacted]' };
      if (setInterviewConfig.match(action)) return { ...action, payload: redactInterviewFocus(action.payload) };
      return action;
    },
    stateSanitizer: (state) => ({
      ...state,
      resume: state.resume ? '[redacted]' : state.resume,
      interviewConfig: redactInterviewFocus(state.interviewConfig),
    }),
  },
});

export default store;
