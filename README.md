# 20251030-main1 Quiz System

This project is a quiz system designed to be integrated into a learning management system (LMS) such as Moodle using SCORM. It allows users to take quizzes, track their scores, and record their attempts.

## Project Structure

- **src/index.html**: The main webpage of the application, containing the basic structure of the quiz system along with references to CSS and JavaScript files.
  
- **src/js/app.js**: The main logic of the application, responsible for loading questions, handling user responses, calculating scores, and interacting with the SCORM API.

- **src/js/scorm_api_wrapper.js**: A wrapper for the SCORM API, providing functionality to communicate with the LMS, including initialization and getting/setting learner data.

- **src/js/questions-parser.js**: Responsible for parsing the questions from `data/questions.csv` and converting them into a format usable by the application.

- **src/css/styles.css**: Contains the styling for the application, defining the appearance and layout of the webpage.

- **data/questions.csv**: Contains the quiz questions and options stored in CSV format.

- **imsmanifest.xml**: The SCORM course package manifest, defining the structure and content of the course, and providing interaction information with the LMS.

- **package.json**: The npm configuration file that lists the project's dependencies and scripts.

## Installation

1. Clone the repository to your local machine.
2. Navigate to the project directory.
3. Install the necessary dependencies using npm:
   ```
   npm install
   ```

## Usage

1. Open `src/index.html` in a web browser to access the quiz system.
2. Follow the on-screen instructions to take the quiz.
3. The system will record your attempts and scores, which can be tracked in the LMS.

## License

This project is licensed under the MIT License.