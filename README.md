\# SkillBridge AI 🚀

\### AI-Powered Career Guidance and Job Readiness Platform



SkillBridge AI is an AI-powered career guidance platform designed to help job seekers understand their compatibility with job descriptions, identify missing skills, and prepare for interviews.



The platform uses resume analysis, job matching, and Google's Gemini AI to provide personalized career guidance.



\## ✨ Features



\- \*\*Resume Upload:\*\* Upload your resume for automated text extraction and analysis.

\- \*\*Job Matching:\*\* Compare your resume with a job description.

\- \*\*Match Score:\*\* Get a job compatibility score.

\- \*\*Skill Gap Analysis:\*\* Identify matched and missing skills.

\- \*\*AI Learning Roadmap:\*\* Generate a personalized learning roadmap based on missing skills.

\- \*\*Interview Preparation:\*\* Generate interview questions with answers and explanations.

\- \*\*Mock Interview:\*\* Practice interview questions and evaluate your responses.



\## 🛠️ Technologies Used



| Component | Technologies |

|---|---|

| Frontend | React.js, Vite, JavaScript, CSS |

| Backend | Python, FastAPI |

| AI Integration | Google Gemini API |

| Resume Processing | Python |

| API Testing | Swagger UI |

| Version Control | Git and GitHub |



\## 🏗️ Project Architecture



```text

&#x20;             User

&#x20;              |

&#x20;              v

&#x20;       React Frontend

&#x20;              |

&#x20;              v

&#x20;       FastAPI Backend

&#x20;              |

&#x20;      +-------+-------+

&#x20;      |       |       |

&#x20;      v       v       v

&#x20;   Resume   Job     Gemini AI

&#x20;   Parser   Matcher    |

&#x20;      |       |        |

&#x20;      +-------+--------+

&#x20;              |

&#x20;              v

&#x20;      Career Recommendations

&#x20;              |

&#x20;              v

&#x20;         React UI

```



\## 📁 Project Structure



```text

SkillBridge-AI/

│

├── backend/

│   ├── ai\_engine/

│   │   ├── interview\_generator.py

│   │   ├── job\_matcher.py

│   │   ├── mock\_interview.py

│   │   ├── resume\_parser.py

│   │   ├── roadmap\_generator.py

│   │   └── skill\_extractor.py

│   │

│   ├── main.py

│   ├── gemini\_service.py

│   └── requirements.txt

│

├── frontend/

│   ├── public/

│   ├── src/

│   │   ├── App.jsx

│   │   ├── App.css

│   │   ├── index.css

│   │   └── main.jsx

│   ├── package.json

│   └── vite.config.js

│

├── docs/

├── .gitignore

└── README.md

```



\## ⚙️ Installation and Setup



\### 1. Clone the Repository



```bash

git clone https://github.com/vishnuvardhane2/SkillBridge-AI.git

cd SkillBridge-AI

```



\### 2. Backend Setup



Open a terminal:



```bash

cd backend

python -m venv venv

```



Activate the virtual environment on Windows:



```powershell

venv\\Scripts\\activate

```



Install dependencies:



```bash

pip install -r requirements.txt

```



\### 3. Configure Gemini API



Create a `.env` file inside the `backend` folder:



```env

GEMINI\_API\_KEY=your\_gemini\_api\_key

```



Replace the placeholder with your own Gemini API key. Never upload your actual API key to GitHub.



\### 4. Start the Backend



From the backend folder:



```bash

uvicorn main:app --reload

```



Backend URL:



```text

http://127.0.0.1:8000

```



Swagger API documentation:



```text

http://127.0.0.1:8000/docs

```



\### 5. Frontend Setup



Open another terminal:



```bash

cd frontend

npm install

npm run dev

```



Open the local frontend URL displayed in your terminal, usually:



```text

http://localhost:5173

```



\## 🎯 Project Objective



The main objective of SkillBridge AI is to make job preparation more effective by connecting resume analysis, job skill matching, personalized learning recommendations, and interview practice in one platform.



\## 👨‍💻 Developer



\*\*Vishnu Vardhan Gadigala\*\*



\- GitHub: \[vishnuvardhane2](https://github.com/vishnuvardhane2)

\- Project Repository: \[SkillBridge AI](https://github.com/vishnuvardhane2/SkillBridge-AI)



\---



\*SkillBridge AI – Build skills. Bridge gaps. Achieve careers.\*

