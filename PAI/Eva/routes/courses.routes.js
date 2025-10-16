const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const auth = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

router.post('/', auth, checkRole('admin'), async (req, res) => {
    const { title, description, category, price } = req.body;
    try {
        const newCourse = new Course({
            title,
            description,
            category,
            price,
            createdBy: req.user.id
        });

        const course = await newCourse.save();
        res.json(course);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.get('/', async (req, res) => {
    const { search = '', page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const searchQuery = { 
        $or: [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { category: { $regex: search, $options: 'i' } }
        ]
    };

    try {
        const courses = await Course.find(searchQuery)
            .limit(parseInt(limit))
            .skip(skip);

        const totalCourses = await Course.countDocuments(searchQuery);

        res.json({
            courses,
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCourses / parseInt(limit))
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.put('/:id', auth, checkRole('admin'), async (req, res) => {
    const { title, description, category, price } = req.body;
    try {
        let course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ msg: 'Course not found' });
        

        const updatedCourse = await Course.findByIdAndUpdate(
            req.params.id,
            { $set: { title, description, category, price } },
            { new: true }
        );

        res.json(updatedCourse);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.delete('/:id', auth, checkRole('admin'), async (req, res) => {
    try {
        let course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ msg: 'Course not found' });
        
        await Course.findByIdAndDelete(req.params.id);

        res.json({ msg: 'Course removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;