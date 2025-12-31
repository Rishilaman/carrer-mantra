import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { GoogleGenerativeAI } from '@google/generative-ai';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
import mammoth from 'mammoth';
import Tesseract from 'tesseract.js';

// Import MongoDB models
import User from './models/User.js';
import Suggestion from './models/Suggestion.js';
import Admin from './models/Admin.js';
import Job from './models/Job.js';
import Application from './models/Application.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected successfully');
    // Create default admin after MongoDB connection
    createDefaultAdmin();
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    console.log('💡 Make sure MongoDB is running on your system');
    console.log('💡 Try: net start MongoDB (Windows) or brew services start mongodb (Mac)');
  });

// Create default admin function
const createDefaultAdmin = async () => {
  try {
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@careermantra.ai';

    const existingAdmin = await Admin.findOne({ username: adminUsername });
    if (!existingAdmin) {
      // Create admin with plain password, let the pre-save hook handle hashing
      const adminData = {
        username: adminUsername,
        email: adminEmail,
        password: adminPassword
      };

      const admin = new Admin(adminData);
      await admin.save();
      console.log(`✅ Default admin created: username=${adminUsername}, password=${adminPassword}`);
    } else {
      console.log('✅ Default admin already exists');
    }
  } catch (error) {
    console.error('❌ Error creating default admin:', error.message);
    // Try to create admin without pre-save hook
    try {
      const bcrypt = await import('bcryptjs');
      const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
      const hashedPassword = await bcrypt.default.hash(adminPassword, 10);

      await Admin.create({
        username: process.env.ADMIN_USERNAME || 'admin',
        email: process.env.ADMIN_EMAIL || 'admin@careermantra.ai',
        password: hashedPassword,
        role: 'admin'
      });
      console.log('✅ Default admin created (fallback method)');
    } catch (fallbackError) {
      console.error('❌ Fallback admin creation failed:', fallbackError.message);
    }
  }
};

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid token.' });
  }
};

// Register endpoint
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, role, phoneNumber } = req.body;
    console.log('📝 Register Request:', { name, email, role, phoneNumber }); // DEBUG LOG

    if (!name || !email || !password || !phoneNumber) {
      console.log('❌ Missing fields:', { name: !!name, email: !!email, phone: !!phoneNumber });
      return res.status(400).json({ error: 'All fields are required.' });
    }

    // Check if user exists (email or phone)
    const existingUser = await User.findOne({
      $or: [{ email }, { phoneNumber }]
    });

    if (existingUser) {

      if (existingUser.phoneNumber === phoneNumber) {
        return res.status(400).json({ error: 'User already exists with this phone number.' });
      }
    }

    // Create user
    const userRole = role && ['student', 'recruiter'].includes(role) ? role : 'student';

    // OTP System Disabled per user request
    const user = new User({
      name,
      email,
      password,
      role: userRole,
      phoneNumber,
      isVerified: true // Auto-verify
    });

    await user.save();

    // Generate Token immediately
    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'User registered successfully.',
      token,
      user: { ...user._doc, password: 'hidden' }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed.', details: error.message });
  }
});

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    // Generate token
    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: { id: user._id, email: user.email, name: user.name, role: user.role }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});



// Admin Login endpoint
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find admin
    const admin = await Admin.findOne({ username });
    if (!admin) {
      return res.status(400).json({ error: 'Invalid username or password.' });
    }

    // Check password
    const validPassword = await admin.comparePassword(password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid username or password.' });
    }

    // Generate token
    const token = jwt.sign({
      id: admin._id,
      username: admin.username,
      role: 'admin'
    }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        role: 'admin'
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// Admin Dashboard - Get all users
app.get('/api/admin/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin only.' });
    }

    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users.' });
  }
});

// Admin Dashboard - Get all suggestions
app.get('/api/admin/suggestions', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin only.' });
    }

    const suggestions = await Suggestion.find().sort({ createdAt: -1 });
    res.json(suggestions);
  } catch (error) {
    console.error('Error fetching suggestions:', error);
    res.status(500).json({ error: 'Failed to fetch suggestions.' });
  }
});

// Admin Dashboard - Update suggestion status
app.put('/api/admin/suggestions/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin only.' });
    }

    const { status } = req.body;
    const suggestion = await Suggestion.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!suggestion) {
      return res.status(404).json({ error: 'Suggestion not found.' });
    }

    res.json(suggestion);
  } catch (error) {
    console.error('Error updating suggestion:', error);
    res.status(500).json({ error: 'Failed to update suggestion.' });
  }
});

// Admin CRUD - Delete User
app.delete('/api/admin/users/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin only.' });
    }

    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ message: 'User deleted successfully.' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user.' });
  }
});

// Admin CRUD - Update User
app.put('/api/admin/users/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin only.' });
    }

    const { name, email } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user.' });
  }
});

// Admin CRUD - Delete Suggestion
app.delete('/api/admin/suggestions/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin only.' });
    }

    const deleted = await Suggestion.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Suggestion not found.' });
    }

    res.json({ message: 'Suggestion deleted successfully.' });
  } catch (error) {
    console.error('Error deleting suggestion:', error);
    res.status(500).json({ error: 'Failed to delete suggestion.' });
  }
});

// Admin CRUD - Create User
app.post('/api/admin/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin only.' });
    }

    const { name, email, password } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email.' });
    }

    // Generate random phone number if not provided (required by schema)
    const phoneNumber = req.body.phoneNumber || `999${Date.now().toString().slice(-7)}`;
    const user = new User({ name, email, password, phoneNumber });
    await user.save();

    res.json({ id: user._id, email: user.email, name: user.name, createdAt: user.createdAt });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Failed to create user.' });
  }
});

// Admin Stats
app.get('/api/admin/stats', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin only.' });
    }

    const users = await User.find().select('-password').sort({ createdAt: -1 });
    const suggestions = await Suggestion.find().sort({ createdAt: -1 });

    const stats = {
      totalUsers: users.length,
      totalSuggestions: suggestions.length,
      pendingSuggestions: suggestions.filter(s => s.status === 'pending').length,
      reviewedSuggestions: suggestions.filter(s => s.status === 'reviewed').length,
      implementedSuggestions: suggestions.filter(s => s.status === 'implemented').length,
      recentUsers: users.slice(0, 5),
      recentSuggestions: suggestions.slice(0, 5)
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats.' });
  }
});

// Career Q&A Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, systemPrompt } = req.body;
    console.log('📨 Chat request received'); // Debug log

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'Gemini API key not configured. Please add GEMINI_API_KEY to your .env file.'
      });
    }

    // Build conversation history for Gemini
    const lastMessage = messages[messages.length - 1];
    const conversationHistory = messages.slice(0, -1).map(msg =>
      `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`
    ).join('\n');

    const prompt = `${systemPrompt}\n\n${conversationHistory ? conversationHistory + '\n' : ''}User: ${lastMessage.content}\nAssistant:`;

    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const result = await model.generateContent(prompt);

    res.json({
      message: result.response.text()
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      error: error.message || 'An error occurred while processing your request.'
    });
  }
});

// File Upload endpoint for resume extraction
app.post('/api/upload-resume', upload.single('file'), async (req, res) => {
  try {
    console.log('📂 Upload request received');
    if (!req.file) {
      console.log('❌ No file in request');
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const file = req.file;
    console.log(`📄 Processing file: ${file.originalname} (${file.mimetype}, ${file.size} bytes)`);
    let extractedText = '';

    // Extract text based on file type
    if (file.mimetype === 'application/pdf') {
      const pdfData = await pdfParse(file.buffer);
      extractedText = pdfData.text;
    } else if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      extractedText = result.value;
    } else if (file.mimetype === 'application/msword') {
      return res.status(400).json({
        error: 'Please convert .doc files to .docx or PDF format for better compatibility'
      });
    } else if (file.mimetype === 'text/plain') {
      extractedText = file.buffer.toString('utf-8');
    } else if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      console.log('🖼️ Processing image for OCR...');
      try {
        const { data: { text } } = await Tesseract.recognize(file.buffer, 'eng', {
          logger: m => console.log(m) // Log OCR progress
        });
        extractedText = text;
        console.log('✅ OCR completed successfully.');
      } catch (ocrError) {
        console.error('❌ OCR Failed:', ocrError);
        throw new Error('OCR Failed: ' + ocrError.message);
      }
    } else {
      return res.status(400).json({ error: 'Unsupported file type' });
    }

    res.json({ text: extractedText });
  } catch (error) {
    console.error('Error extracting text:', error);
    res.status(500).json({
      error: 'Failed to extract text from file. Please try pasting the text directly.'
    });
  }
});

// Resume Analyzer endpoint
app.post('/api/analyze-resume', async (req, res) => {
  try {
    const { resumeText } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'Gemini API key not configured.'
      });
    }

    const prompt = `You are an expert resume reviewer and career coach. Analyze resumes and provide:
1. A detailed analysis of strengths and weaknesses
2. Specific improvement suggestions
3. An overall score out of 100
4. Feedback on formatting, content, keywords, and impact

Format your response as JSON with these fields:
{
  "score": <number 0-100>,
  "analysis": "<detailed analysis>",
  "suggestions": "<specific improvements>"
}

Please analyze this resume:

${resumeText}`;

    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // Try to parse JSON response
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        res.json(parsed);
      } else {
        res.json({
          score: 75,
          analysis: response,
          suggestions: 'See analysis above for detailed suggestions.'
        });
      }
    } catch (parseError) {
      res.json({
        score: 75,
        analysis: response,
        suggestions: 'See analysis above for detailed suggestions.'
      });
    }
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      error: error.message || 'An error occurred while analyzing the resume.'
    });
  }
});

// Career Roadmap Generator endpoint
app.post('/api/generate-roadmap', async (req, res) => {
  try {
    const { currentRole, targetRole, experience, skills } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'Gemini API key not configured.'
      });
    }

    const prompt = `You are an expert career advisor. Create detailed career roadmaps with:
1. Step-by-step progression path
2. Skills to develop at each stage
3. Estimated timeline
4. Recommended resources

Format your response as JSON with these fields:
{
  "steps": [
    {
      "title": "<step title>",
      "description": "<description>",
      "actions": ["<action 1>", "<action 2>"]
    }
  ],
  "timeline": "<estimated timeline>",
  "resources": "<recommended resources>"
}

Create a career roadmap:
Current Role: ${currentRole}
Target Role: ${targetRole}
Experience: ${experience || 'Not specified'}
Current Skills: ${skills || 'Not specified'}`;

    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // Try to parse JSON response
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        res.json(parsed);
      } else {
        res.json({
          steps: [
            {
              title: 'Career Roadmap',
              description: response,
              actions: []
            }
          ],
          timeline: 'See details above',
          resources: 'Customized based on your goals'
        });
      }
    } catch (parseError) {
      res.json({
        steps: [
          {
            title: 'Career Roadmap',
            description: response,
            actions: []
          }
        ],
        timeline: 'See details above',
        resources: 'Customized based on your goals'
      });
    }
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      error: error.message || 'An error occurred while generating the roadmap.'
    });
  }
});

// Submit Suggestion endpoint
app.post('/api/submit-suggestion', async (req, res) => {
  try {
    const { suggestion, email } = req.body;

    if (!suggestion || !suggestion.trim()) {
      return res.status(400).json({ error: 'Suggestion is required' });
    }

    // Save suggestion to MongoDB
    const newSuggestion = new Suggestion({
      suggestion: suggestion.trim(),
      email: email || 'anonymous'
    });

    await newSuggestion.save();

    console.log('📝 New Suggestion Saved:', newSuggestion);

    res.json({
      success: true,
      message: 'Thank you for your suggestion!'
    });
  } catch (error) {
    console.error('Error submitting suggestion:', error);
    res.status(500).json({
      error: 'Failed to submit suggestion. Please try again.'
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', app: 'Career Mantra AI' });
});

// Protected route example
app.get('/api/user/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json({ id: user._id, email: user.email, name: user.name });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ==========================================
// JOB BOARD & RECRUITER ROUTES
// ==========================================

// Create Job (Recruiter only)
app.post('/api/jobs', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'recruiter' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Recruiters only.' });
    }

    const { title, company, location, type, description, requirements, salary } = req.body;
    const job = new Job({
      title,
      company,
      location,
      type,
      description,
      requirements: requirements ? requirements.split(',').map(req => req.trim()) : [],
      salary,
      postedBy: req.user.id
    });

    await job.save();
    res.json(job);
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ error: 'Failed to create job.' });
  }
});

// Get All Jobs (Public/Authenticated)
app.get('/api/jobs', authenticateToken, async (req, res) => {
  try {
    const jobs = await Job.find({ status: 'active' }).sort({ createdAt: -1 }).populate('postedBy', 'name email');
    res.json(jobs);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ error: 'Failed to fetch jobs.' });
  }
});

// Apply for a Job (Student)
// APPLY FOR JOB
app.post('/api/jobs/:id/apply', authenticateToken, upload.single('resume'), async (req, res) => {
  try {
    const jobId = req.params.id;
    const applicantId = req.user.id;

    // Check if already applied
    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: applicantId
    });

    if (existingApplication) {
      return res.status(400).json({ error: 'You have already applied for this job.' });
    }

    // Parse Fields (fields come as strings in multipart/form-data)
    const { name, email, phone, skills, qualification, coverLetter, customAnswers } = req.body;

    let parsedSkills = [];
    if (skills) {
      parsedSkills = skills.split(',').map(s => s.trim()).filter(s => s);
    }

    let parsedCustomAnswers = [];
    if (customAnswers) {
      try {
        parsedCustomAnswers = JSON.parse(customAnswers);
      } catch (e) {
        console.error("Error parsing custom answers", e);
      }
    }

    const application = new Application({
      job: jobId,
      applicant: applicantId,
      name,
      email,
      phone,
      qualification,
      skills: parsedSkills,
      coverLetter,
      resumeUrl: req.file ? `/uploads/${req.file.filename}` : null,
      customAnswers: parsedCustomAnswers
    });

    await application.save();
    res.json({ message: 'Application submitted successfully!' });
  } catch (error) {
    console.error('Error applying for job:', error);
    res.status(500).json({ error: 'Failed to apply for job.' });
  }
});

// Get Student Applications
app.get('/api/student/applications', authenticateToken, async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user.id })
      .select('job status createdAt')
      .populate('job', 'title company location');

    res.json(applications);
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ error: 'Failed to fetch applications.' });
  }
});

// Recruiter Dashboard: Get My Jobs
app.get('/api/recruiter/jobs', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'recruiter' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Recruiters only.' });
    }
    const jobs = await Job.find({ postedBy: req.user.id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    console.error('Error fetching recruiter jobs:', error);
    res.status(500).json({ error: 'Failed to fetch jobs.' });
  }
});

// Recruiter Dashboard: Get Applications for a Job
app.get('/api/recruiter/jobs/:jobId/applications', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'recruiter' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Recruiters only.' });
    }

    // Verify job belongs to recruiter
    const job = await Job.findOne({ _id: req.params.jobId, postedBy: req.user.id });
    if (!job) {
      return res.status(404).json({ error: 'Job not found or unauthorized.' });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate('applicant', 'name email')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ error: 'Failed to fetch applications.' });
  }
});

// Recruiter Dashboard: Update Application Status
app.put('/api/recruiter/applications/:appId', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'recruiter' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Recruiters only.' });
    }
    const { status } = req.body;

    const application = await Application.findByIdAndUpdate(
      req.params.appId,
      { status },
      { new: true }
    );
    res.json(application);
  } catch (error) {
    console.error('Error updating application:', error);
    res.status(500).json({ error: 'Failed to update application.' });
  }
});


app.listen(PORT, () => {
  console.log(`🚀 Career Mantra AI Backend running on http://localhost:${PORT}`);
});