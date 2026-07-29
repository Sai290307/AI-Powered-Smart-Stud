const QuizAttempt = require('../models/QuizAttempt');
const Document = require('../models/Document');

exports.saveQuizAttempt = async (req, res) => {
  try {
    const { docId } = req.params;
    const { score, totalQuestions, answers } = req.body;
    const userId = req.user._id;

    // Check if already attempted
    let existingAttempt = await QuizAttempt.findOne({ document: docId, user: userId });
    if (existingAttempt) {
      return res.status(200).json({
        success: true,
        data: existingAttempt,
        message: 'Quiz already attempted'
      });
    }

    const attempt = new QuizAttempt({
      document: docId,
      user: userId,
      score,
      totalQuestions,
      answers
    });

    await attempt.save();

    res.status(201).json({
      success: true,
      data: attempt
    });
  } catch (error) {
    console.error('Save quiz attempt error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

exports.getQuizAttempt = async (req, res) => {
  try {
    const { docId } = req.params;
    const userId = req.user._id;

    const attempt = await QuizAttempt.findOne({ document: docId, user: userId })
      .populate('answers.quiz', 'question options correctAnswer');

    if (!attempt) {
      return res.status(200).json({
        success: true,
        data: null
      });
    }

    res.status(200).json({
      success: true,
      data: attempt
    });
  } catch (error) {
    console.error('Get quiz attempt error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
