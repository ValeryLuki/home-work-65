# 🧩 Робота з MongoDB та Express
## 📋 Опис проєкту

Цей проєкт реалізує Node.js + Express сервер із підключенням до MongoDB.
Передбачено повний набір CRUD-операцій (створення, читання, оновлення, видалення) для колекції users.

## ⚙️ Використані технології

Node.js

Express.js

MongoDB 

Helmet — для безпеки HTTP-заголовків

dotenv — для зберігання змінних середовища

Postman — для тестування API

### 📂 Структура проєкту
project/
├── config/
│   └── db.js          # Підключення до MongoDB
├── routes/
│   └── data.js        # CRUD маршрути
│   └── auth.js        # (опціонально) маршрути авторизації
├── server.js          # Головний файл сервера
├── .env               # Конфігураційні змінні
├── .gitignore
└── README.md

### ⚡ Запуск проєкту

Встанови залежності:

npm install


Створи файл .env з таким вмістом:

MONGO_URI=mongodb://localhost:27017/test63
SESSION_SECRET=keyboard cat
PORT=3000


Запусти сервер:

npm run dev


або

node server.js


Сервер буде доступний за адресою:

http://localhost:3000

### 🧪 Перевірка через Postman
➕ Додати користувача

POST http://localhost:3000/data/users

{
  "name": "Valeria",
  "email": "valeria@example.com"
}

📋 Отримати всіх користувачів

GET http://localhost:3000/data/users

✏️ Оновити користувача за ID

PATCH http://localhost:3000/data/users/ID

{
  "email": "newmail@example.com"
}

❌ Видалити користувача за ID

DELETE http://localhost:3000/data/users/ID

🧹 Видалити кількох користувачів за фільтром

DELETE http://localhost:3000/data/users

{
  "filter": { "name": "Valeria" }
}
