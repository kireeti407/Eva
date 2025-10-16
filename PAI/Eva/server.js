const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/Pai';

mongoose.connect(MONGO_URI)
    .then(() => console.log('MongoDB Connected...'))
    .catch(err => {
        console.error('MongoDB connection error:', err);
        process.exit(1); 
    });

app.use(express.json()); 

const authRoutes = require('./routes/auth.routes');
const courseRoutes = require('./routes/courses.routes');
const enrollmentRoutes = require('./routes/enrollments.routes');


app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);

app.get('/', (req, res) => res.send('SkillSphere API Running'));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));