const express = require('express');
const { protect } = require('../middleware/auth');
const { upload, uploadFile } = require('../controllers/uploadController');

const router = express.Router();

// Apply auth middleware to protect the upload route
router.post('/', protect, upload.single('file'), uploadFile);

module.exports = router;
