const express = require('express');
const router = express.Router();
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const auth = require('../middleware/auth');

router.post('/enroll/:courseId', auth, async (req, res) => {
    try {
        const course = await Course.findById(req.params.courseId);
        if (!course) return res.status(404).json({ msg: 'Course not found' });

        const userId = req.user.id;
        const courseId = req.params.courseId;
        const existingEnrollment = await Enrollment.findOne({ user: userId, course: courseId });
        if (existingEnrollment) {
            return res.status(400).json({ msg: 'Already enrolled in this course' });
        }

        const newEnrollment = new Enrollment({
            user: userId,
            course: courseId
        });

        await newEnrollment.save();
        res.status(201).json({ msg: 'Successfully enrolled', enrollment: newEnrollment });
    } catch (err) {
        console.error(err.message);
        if (err.code === 11000) {
            return res.status(400).json({ msg: 'Already enrolled in this course' });
        }
        res.status(500).send('Server Error');
    }
});
router.get('/my-courses', auth, async (req, res) => {
    try {
        const enrollments = await Enrollment.find({ user: req.user.id })
            .populate('course', ['title', 'description', 'category', 'price']);
        
        const courses = enrollments.map(enrollment => enrollment.course);
        
        res.json(courses);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;