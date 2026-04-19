# TaxTracker 💰

TaxTracker is a high-performance, secure, and aesthetically pleasing web-based platform designed to streamline tax filing and financial management for individual taxpayers. Built with a focus on modern UI/UX principles (Glassmorphism) and robust data validation, it simplifies the complex process of tracking transactions and submitting Form 9C.

●	Designed and developed RESTful APIs for user authentication and transaction management

●	Implemented secure session handling with inactivity-based auto logout

●	Built validation logic to ensure data accuracy and reliable request handling

●	Developed workflows for Form 90C tax filing (draft and submission)

●	Tested APIs using Postman, ensuring consistent and correct request-response behavior

●	Integrated Base64-based document upload handling

Prerequisites
A modern web browser (Chrome, Firefox, or Edge).

A local backend server running on http://localhost:6600 (consistent with the app's fetch calls).

Setup
Ensure all files are placed in the project root.

The application uses ESM Import Maps in index.html, so no heavy node_modules installation is required for development.

Serve the directory using a local web server (e.g., Live Server).

npm install react 
npm install react-dom
npm install react-router-dom
npm install country-state-city
npm install tailwindcss@3.4.17

then

npm start
