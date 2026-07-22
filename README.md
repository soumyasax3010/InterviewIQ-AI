# InterviewIQ AI 🚀

## AI Interview Preparation That Feels Real.

InterviewIQ AI is an AI-powered interview preparation platform that helps software engineers prepare for technical interviews using realistic AI mock interviews, resume analysis, company-specific question generation, and personalized performance insights.

## Features ✨

  - 📄 **Resume Analysis**: Upload a PDF or DOCX resume and get an instant, offline ATS breakdown — parsed skills, technologies, work experience, projects, education, certifications, and a transparent resume score. Your file never leaves the browser.
  - 🧠 **Resume-Aware Interviews**: The parsed resume flows straight into the interview prompt, so the AI asks questions grounded in your real projects, technologies, and experience. Falls back to company + role based questions when no resume is uploaded.
  - 🎙️ **Real-time Transcription**: High-accuracy voice-to-text for both the interviewer and candidate using Azure Cognitive Services.
  - 🤖 **AI-Powered Insights**: Get intelligent suggestions with conversational context awareness, powered by leading models from OpenAI and Google.
  - 🏢 **Company-Specific Interview Generator**: Tailor a mock interview by target company, role, experience, and interview type (DSA, System Design, Behavioral, OOP, DBMS, OS, Networking, HR).
  - 🖼️ **Picture-in-Picture (PiP) Mode**: Keep an eye on the AI feedback log in a separate, floating window so you can focus on the interview.
  - 💻 **Code Formatting**: Clear syntax highlighting for technical discussions makes code easy to read and understand.
  - 📊 **Report & Dashboard**: Review a scored interview report with question-by-question feedback, then track performance trends and skill growth on the analytics dashboard.
  - 🔄 **Latest AI Models**: Support for the newest models, including **Gemini 2.5 Pro** and **Gemini 2.5 Flash**, plus user-added custom models.
  - 📚 **Question History**: Combine multiple questions from the history to ask the AI for a comprehensive analysis.
  - ⏱️ **Silence Detection**: Automatically submits recognized speech after a configurable period of silence for a smoother workflow.
  - ⚙️ **Highly Configurable**: Tailor AI models, API keys, response length, and system prompts to your exact needs.

## Technologies Used 🛠️

  - **Frontend**: Next.js, React, Redux Toolkit, Material-UI
  - **AI Services**: OpenAI GPT, Google Gemini, Azure Cognitive Services (Speech)
  - **Resume Parsing**: pdfjs-dist (PDF), mammoth (DOCX) — fully client-side
  - **Other Libraries**: React Markdown, Highlight.js, Recharts, Microsoft Cognitive Services Speech SDK

## Getting Started 🚀

### Prerequisites

  - Node.js (v18+)
  - npm (v9+)
  - **OpenAI API key**: Get your key from [OpenAI](https://platform.openai.com/docs/overview).
  - **Gemini API key**: Get your key from [Google AI Studio](https://aistudio.google.com/app/apikey).
  - **Azure Speech Service key**: Get a free trial key from [Microsoft Azure](https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account).

> Credentials are entered in the in-app Settings dialog and stored only in your browser's localStorage. No environment variables or server-side keys are required.

### Installation

1.  **Clone the repository**

    ```bash
    git clone https://github.com/hariiprasad/interviewiq-ai.git
    cd interviewiq-ai
    ```

2.  **Install dependencies**

    ```bash
    npm install
    ```

3.  **Run the development server**

    ```bash
    npm run dev
    ```

4.  **Access the application**
    Open your browser to `http://localhost:3000`

## Configuration ⚙️

1.  Open the **Settings** dialog (⚙️ icon in the header).
2.  Enter your API credentials:
      - OpenAI API Key (for OpenAI models)
      - Gemini API Key (for Gemini models)
      - Azure Speech Service Key
      - Azure Region
3.  Configure your preferences:
      - AI Model (choose from built-in OpenAI or Gemini models, or add a custom model ID)
      - AI System Prompt
      - Auto-Submit & Manual modes
      - AI Response Length (concise, medium, lengthy)
      - Silence Timer Duration

## Usage 🖥️

### End-to-end flow

1.  **Landing** — start at the Resume Analysis section.
2.  **Resume Analysis** — upload a PDF/DOCX resume and analyze it offline. The parsed candidate data is stored in Redux.
3.  **Interview Generator** — pick target company, role, experience, and interview types, then generate the interview. Selections are saved to Redux.
4.  **Interview** — start the session. The AI uses your resume + generator selections to ask resume-specific questions and coach your answers.
5.  **Report** — finish the interview to view a scored report with question-by-question feedback.
6.  **Dashboard** — track performance trends, skill growth, and personalized insights.

### Interview workspace panels

1.  **System Audio Panel (Left)** — capture the interviewer's audio (share a Chrome tab with audio), view/edit the transcription, and combine questions from history.
2.  **AI Feedback Log (Center)** — view real-time AI responses with code formatting, browse previous responses, toggle auto-scroll, and open the PiP window.
3.  **Your Mic Panel (Right)** — capture your microphone, toggle manual input mode, and submit your responses to the AI.

## Troubleshooting 🛠️

**Common Issues:**

1.  **Audio Permissions**: Ensure your browser has microphone access. If permissions were denied, refresh the page and allow access when prompted.
2.  **API Errors**:
      - Double-check that your API keys in settings are correct.
      - Verify your internet connection.
      - Ensure the correct API key is provided for the selected AI model (e.g., Gemini key for Gemini models).
3.  **Transcription Issues**: For best results, speak clearly with minimal background noise and verify your Azure Speech Service subscription is active.
4.  **Resume Parsing**: Only text-based PDF and DOCX files are supported. Scanned image PDFs cannot be parsed; upload a text-based file instead.

## Contributing 🤝

We welcome contributions! Please follow these steps:

1.  Fork the repository.
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.

## License 📄

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

## Acknowledgments 🙏

  - OpenAI for their GPT models.
  - Google for the Gemini models.
  - Microsoft Azure for Cognitive Services.
  - The Material-UI team and the broader React community for their fantastic tools.
