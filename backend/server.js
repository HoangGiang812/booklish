// server.js
require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

// 🔴 Phải có hai dòng này trước khi mount routes
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());            // <-- body parser JSON
app.use(express.urlencoded({ extended: true }));

// Kết nối Mongo
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bookish';
mongoose.connect(MONGO_URI).then(() => console.log('Mongo connected')).catch(console.error);

// Mount auth routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/public', require('./routes/public'));

// Error handler
app.use((err, req, res, next) => {
  console.error('ERR:', err);
  res.status(500).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
