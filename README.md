JS_Chat_App

Realtime Chat app using PostgreSQL, React, NodeJS, ExpressJS, and SocketIO. Can Log in or register with an account and text other people with an account. Can also form group chats. If group chats or users fail to appear, refreshing the page may be necessary.  

All the env variables are provided in the JS_ChatApp/server/.eve.example file, please replace variables with appropriate values.

Database is stored locally, please install PostgreSQL and create the following data tables to store data on your end:
1) to install PostgreSQL (on Mac):
    - brew install postgresql
    - brew services start postgresql
2) create database:
    - createdb chatdb
3) tables to create (run each CREATE command individually):
    - CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    - CREATE TABLE private_messages (
    id SERIAL PRIMARY KEY,
    sender_id INT REFERENCES users(id) ON DELETE CASCADE,
    receiver_id INT REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    - CREATE TABLE groups (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    - CREATE TABLE group_members (
    group_id INT REFERENCES groups(id) ON DELETE CASCADE,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY(group_id, user_id)
    );

    - CREATE TABLE group_messages (
    id SERIAL PRIMARY KEY,
    group_id INT REFERENCES groups(id) ON DELETE CASCADE,
    sender_id INT REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );


To install dependencies and run server and fronted, run commands in terminal:
- "npm install"
- "npm run install-all"
- "npm start"


Go to localhost:5173 to register and chat away!