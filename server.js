require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const cors = require('cors');

const todosRouter = require('./src/routes/todos');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://mongo:27017/todos_db';

const PORT = process.env.PORT || 3000;

// Routes
app.use('/todos', todosRouter);

app.get('/', (req, res) => {
  res.json({
    message: 'Todo API is running!',
    database: MONGO_URI,
    endpoints: {
      getAll: 'GET /todos',
      create: 'POST /todos',
      getOne: 'GET /todos/:id',
      update: 'PUT /todos/:id',
      delete: 'DELETE /todos/:id'
    }
  });
});

// Mongo connection

mongoose
  .connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });


