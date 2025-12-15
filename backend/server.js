import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { GoogleGenerativeAI } from "@google/generative-ai";
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
import mammoth from 'mammoth';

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

// In-memory user storage (replace with database in production)
const users = [];



// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);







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
    const { email, password, name } = req.body;

    // Check if user exists
    const existingUser = users.find((u) => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = {
      id: Date.now().toString(),
      email,
      name,
      password: hashedPassword,
      createdAt: new Date()
    };

    users.push(user);

    // Generate token
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = users.find((u) => u.email === email);
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    // Generate token
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// // Career Q&A Chat endpoint
// app.post('/api/chat', async (req, res) => {
//   try {
//     const { messages, systemPrompt } = req.body;

//     if (!process.env.GEMINI_API_KEY) {
//       return res.status(500).json({ 
//         error: 'Gemini API key not configured. Please add GEMINI_API_KEY to your .env file.' 
//       });
//     }

//     // Build conversation history for Gemini
//     const lastMessage = messages[messages.length - 1];
//     const conversationHistory = messages.slice(0, -1).map(msg => 
//       `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`
//     ).join('\n');

//     const prompt = `${systemPrompt}\n\n${conversationHistory ? conversationHistory + '\n' : ''}User: ${lastMessage.content}\nAssistant:`;

//     const response = await ai.models.generateContent({
//       model: 'gemini-1.5-flash',
//       contents: prompt
//     });

//     res.json({ 
//       message: response.text
//     });
//   } catch (error) {
//     console.error('Error:', error);
//     res.status(500).json({ 
//       error: error.message || 'An error occurred while processing your request.' 
//     });
//   }
// });


// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);


// Chat endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ 
        error: 'Gemini API key not configured. Please add GEMINI_API_KEY to your .env file.' 
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash-latest",
    });

    const result = await model.generateContent({
      contents: messages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      }))
    });

    const text = result.response.text();
    res.json({ response: text });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: error.message || "Something went wrong"
    });
  }
});







// File Upload endpoint for resume extraction
app.post('/api/upload-resume', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const file = req.file;
    let extractedText = '';

    // Extract text based on file type
    if (file.mimetype === 'application/pdf') {
      const pdfData = await pdfParse(file.buffer);
      extractedText = pdfData.text;
    } else if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      extractedText = result.value;
    } else if (file.mimetype === 'application/msword') {
      // For older .doc files, return a message
      return res.status(400).json({ 
        error: 'Please convert .doc files to .docx or PDF format for better compatibility' 
      });
    } else if (file.mimetype === 'text/plain') {
      extractedText = file.buffer.toString('utf-8');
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

    const result = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: prompt
    });
    const response = result.text;
    
    // Try to parse JSON response
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        res.json(parsed);
      } else {
        // Fallback if not JSON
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

    const result = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: prompt
    });
    const response = result.text;
    
    // Try to parse JSON response
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        res.json(parsed);
      } else {
        // Fallback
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

    // Store suggestion (in production, save to database)
    const suggestionData = {
      id: Date.now().toString(),
      suggestion: suggestion.trim(),
      email: email || 'anonymous',
      timestamp: new Date().toISOString()
    };

    console.log('📝 New Suggestion Received:', suggestionData);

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
  res.json({ status: 'ok', app: 'Career Mantra AI', users: users.length });
});

// Protected route example
app.get('/api/user/profile', authenticateToken, (req, res) => {
  const user = users.find((u) => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  res.json({ id: user.id, email: user.email, name: user.name });
});

app.listen(PORT, () => {
  console.log(`🚀 Career Mantra AI Backend running on http://localhost:${PORT}`);
  // console.log(`📝 Registered users: ${users.length}`);
});
