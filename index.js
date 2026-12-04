const express = require('express');
const fs = require('fs');
const mongoose = require('mongoose');

const {
  insertOne,
  insertMany,
  findAll,
  findFemalesOver30,
  countDocuments,
  deleteManyPersons,
  updateManyPersons
} = require('./Week4Lab');

const app = express();
const PORT = 5000;

// Built-in middleware for parsing form data and JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// MongoDB Connection
const MONGO_URI = 'mongodb+srv://Youruser:yourpassword@cluster0.tqdie1c.mongodb.net/Employee';
mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.log(err));

// --- Exercise 1 & 2: Basic Routes & URL Parameters ---
app.get('/', (req, res) => {
  res.send('Hello! This is my first Express application.');
});

app.get('/about', (req, res) => {
  res.send('This is a basic Express application');
});

app.get('/users/:userId/books/:bookId', (req, res) => {
  res.send(req.params);
});

// --- Exercise 3: Reading & Searching Students.json ---
app.get('/GetStudents', (req, res) => {
  fs.readFile(__dirname + '/Students.json', 'utf8', (err, data) => {
    if (err) {
      return res.status(500).json({
        status: false,
        statusCode: 500,
        message: 'Error reading Students.json'
      });
    }
    res.status(200).json({
      status: true,
      statusCode: 200,
      requestedAt: new Date().toISOString(),
      requestUrl: req.originalUrl,
      requestMethod: req.method,
      studentData: JSON.parse(data)
    });
  });
});

app.get('/GetStudent/:id', (req, res) => {
  fs.readFile(__dirname + '/Students.json', 'utf8', (err, data) => {
    if (err) {
      return res.status(500).json({
        status: false,
        statusCode: 500,
        message: 'Error reading Students.json'
      });
    }
    const students = JSON.parse(data);
    const student = students['Student' + req.params.id];

    if (student) {
      res.status(200).json(student);
    } else {
      res.status(404).json({
        status: false,
        statusCode: 404,
        message: 'Student Not Found',
        requestedAt: new Date().toISOString(),
        requestUrl: req.originalUrl,
        requestMethod: req.method
      });
    }
  });
});

// --- Exercise 3 (Part 2): HTML Form POST ---
app.get('/studentinfo', (req, res) => {
  res.sendFile('Studentinfo.html', { root: __dirname });
});

app.post('/submit-data', (req, res) => {
  const name = req.body.firstName + ' ' + req.body.lastName;
  const age = req.body.myAge;
  const Gender = 'Gender: ' + req.body.gender;
  const qual = 'Qualification: ' + req.body.Qual;

  res.send({
    status: true,
    message: 'Form Details',
    data: {
      name: name,
      age: age,
      gender: Gender,
      qualification: qual
    }
  });
});

// --- MongoDB REST APIs & Portfolio Extensions ---
app.get('/Showform', (req, res) => {
  res.sendFile('PersonForm.html', { root: __dirname });
});

app.post('/insertOne', async (req, res) => {
  try {
    const result = await insertOne(
      req.body.name,
      req.body.age,
      req.body.gender,
      req.body.salary
    );
    res.status(201).json({
      status: true,
      message: 'Person inserted successfully',
      data: result
    });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
});

app.post('/insertMany', async (req, res) => {
  try {
    const result = await insertMany(req.body);
    res.status(201).json({
      status: true,
      message: 'Multiple persons inserted successfully',
      data: result
    });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
});

app.get('/persons', async (req, res) => {
  try {
    const result = await findAll();
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
});

app.get('/femalesOver30', async (req, res) => {
  try {
    const result = await findFemalesOver30();
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
});

app.get('/countPersons', async (req, res) => {
  try {
    const count = await countDocuments();
    res.status(200).json({ totalEmployees: count });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
});

app.put('/updateMany', async (req, res) => {
  try {
    const result = await updateManyPersons(req.body.filter, req.body.update);
    res.status(200).json({
      status: true,
      message: 'Records updated successfully',
      data: result
    });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
});

app.delete('/deleteMany', async (req, res) => {
  try {
    const result = await deleteManyPersons(req.body.filter);
    res.status(200).json({
      status: true,
      message: 'Records deleted successfully',
      data: result
    });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});