const express = require('express');
const Todo = require('../models/Todo');

const router = express.Router();

// GET /todos - получить все задачи
router.get('/', async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json(todos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// POST /todos - создать новое задание
router.post('/', async (req, res) => {
  try {
    const { title, description, completed } = req.body;

    if (!title || typeof title !== 'string') {
      return res.status(400).json({ error: 'Поле title обязательно' });
    }

    const todo = new Todo({
      title,
      description: description || '',
      completed: completed || false
    });

    const saved = await todo.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// GET /todos/:id - получить одно задание по id
router.get('/:id', async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    if (!todo) {
      return res.status(404).json({ error: 'Задача не найдена' });
    }
    res.json(todo);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Некорректный id' });
  }
});

// PUT /todos/:id - обновить одно задание по id
router.put('/:id', async (req, res) => {
  try {
    const { title, description, completed } = req.body;
    const update = {};

    if (title !== undefined) update.title = title;
    if (description !== undefined) update.description = description;
    if (completed !== undefined) update.completed = completed;

    const todo = await Todo.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true, runValidators: true }
    );

    if (!todo) {
      return res.status(404).json({ error: 'Задача не найдена' });
    }

    res.json(todo);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Ошибка при обновлении задачи' });
  }
});

// DELETE /todos/:id - удалить одно задание по id
router.delete('/:id', async (req, res) => {
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id);
    if (!todo) {
      return res.status(404).json({ error: 'Задача не найдена' });
    }
    res.json({ message: 'Задача удалена' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Ошибка при удалении задачи' });
  }
});

module.exports = router;


