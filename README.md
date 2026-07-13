# Client Lead Management System (Mini CRM)

A modern, secure, and responsive **Client Lead Management System (Mini CRM)** built using the **MERN Stack (MongoDB, Express.js, React.js, Node.js)**. This application helps businesses efficiently manage client leads by storing, tracking, updating, and organizing customer information through an intuitive admin dashboard.

## Project Overview

This CRM application was developed as part of **Future Interns – Full Stack Web Development Internship (Task 2)**. It simulates a real-world customer relationship management system, allowing administrators to manage leads, update their status, add follow-up notes, and monitor lead progress through a secure dashboard.

## Features

- Secure Admin Login with JWT Authentication
- Add, View, Edit, and Delete Client Leads
- Track Lead Status (New, Contacted, Converted)
- Add Follow-up Notes for Each Lead
- Dashboard with Lead Statistics
- Search and Filter Leads
- Responsive Design for Desktop and Mobile
- RESTful API Integration
- MongoDB Database for Data Storage
- Protected Admin Routes
- Modern and User-Friendly Interface
- Error Handling and Form Validation

## Tech Stack

### Frontend
- React.js
- JavaScript (ES6+)
- HTML5
- CSS3
- Axios
- React Router

### Backend
- Node.js
- Express.js

### Database
- MongoDB
- Mongoose

### Authentication
- JWT (JSON Web Token)
- bcryptjs

## Project Structure

```text
LeadFlow-CRM/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── README.md
└── .env
```

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/chintapatla-sudheer934/FUTURE_FS_02.git
```

### 2. Navigate to the project folder

```bash
cd FUTURE_FS_02
```

### 3. Install Backend Dependencies

```bash
cd server
npm install
```

### 4. Install Frontend Dependencies

```bash
cd ../client
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the **server** folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### 6. Start the Backend Server

```bash
cd server
npm run dev
```

### 7. Start the Frontend

```bash
cd client
npm run dev
```

### 8. Open your browser and visit

```
http://localhost:5173
```

## Screenshots

Add screenshots of your CRM application after deployment.

- Login Page
  <img width="1912" height="902" alt="Screenshot 2026-07-13 174553" src="https://github.com/user-attachments/assets/9f8146b7-d40b-49f4-ac34-cf46badacbcd" />





- Admin Dashboard
  <img width="1896" height="906" alt="Screenshot 2026-07-13 174614" src="https://github.com/user-attachments/assets/74ad1876-0727-43a8-8f0f-cd904c7df3a8" />





- Lead Management Page
 <img width="1896" height="896" alt="Screenshot 2026-07-13 174645" src="https://github.com/user-attachments/assets/03a1ea88-f822-45e5-a042-22d71629406a" />





- Add Lead Form
<img width="1890" height="903" alt="Screenshot 2026-07-13 174659" src="https://github.com/user-attachments/assets/24d0354f-c460-4286-bead-8cb560b4f4ba" />





- Lead Details Page
  <img width="1862" height="898" alt="Screenshot 2026-07-13 174725" src="https://github.com/user-attachments/assets/def1fd28-317c-4860-a0fc-100e7bead482" />





- Analytics Dashboard
<img width="1885" height="890" alt="Screenshot 2026-07-13 174736" src="https://github.com/user-attachments/assets/1a1010d4-ed95-4b5d-8584-b9f507dec8e8" />





## Live Demo

Add your deployed project link here.

```
https://future-3ghykj102-sudheer1182026.vercel.app/login
```

## GitHub Repository

```
https://github.com/chintapatla-sudheer934/FUTURE_FS_02.git
```

## Author

**Chinthapatla Sudheer**

- GitHub:https://github.com/chintapatla-sudheer934/FUTURE_FS_02.git
- LinkedIn: https://www.linkedin.com/in/chintapatla-sudheer-naidu-b04353349/
- Email: chintapatlasudheernaidu@gmail.com

## License

This project is created for educational and portfolio purposes as part of the **Future Interns Full Stack Web Development Internship – Task 2 (2026)**.

Feel free to use the project structure for learning and personal development.

---

⭐ If you found this project helpful, consider giving it a star on GitHub!
#
