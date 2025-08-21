# 🍲 Recipe API (Node.js + Express + MongoDB)

A RESTful API to manage recipes with **CRUD operations, search, pagination, and data import**.  
Built using **Express.js, MongoDB (Mongoose), and CORS**.  

---

## 🚀 Features
- Import recipes from a JSON file (`us_recipes.json`)  
- CRUD operations (Create, Read, Update, Delete)  
- Search recipes by `title`, `cuisine`, `rating`, `calories`, `total_time`  
- Pagination & sorting (by rating)  
- MongoDB schema with nested `nutrients` object  
- CORS enabled for frontend access  

---

## 🛠 Tech Stack
- **Backend**: Node.js, Express.js  
- **Database**: MongoDB + Mongoose  
- **Middleware**: CORS, dotenv  
- **File Handling**: fs  

---

## 📂 Project Structure

│── app.js # Main server file
│── us_recipes.json # Sample dataset
│── package.json
│── .env # Environment variables
│── .gitignore



---

## ⚙️ Installation

1. **Clone the repository**
   ```bash
   git clone (https://github.com/Vinaykumar5890/Securin-Backend)

   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables in .env**
   ``` bash
   PORT=5000
   MONGO_URL=mongodb://127.0.0.1:27017/recipesdb
   ```

4. **Start the Server**
   ```bash
   node app.js
   ```

5 **Or with nodemon:**
```bash
npm run dev
```

   
