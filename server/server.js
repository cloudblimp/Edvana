import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import connectDB from './configs/mongodb.js'
import { clerkWebhooks, stripeWebhooks } from './controllers/webhooks.js'
import educatorRouter from './routes/educatorRoutes.js'
import { clerkMiddleware } from '@clerk/express'
import connectCloudinary from './configs/cloudinary.js'
import courseRouter from './routes/courseRoute.js'
import userRouter from './routes/userRoutes.js'


//Initialize Express
// server/server.js

// ... (imports remain the same)

//Initialize Express
const app = express()

// --- CORRECT MIDDLEWARE & ROUTE ORDER ---

// 1. Apply CORS middleware first to handle preflight requests
app.use(cors({
  origin: "http://localhost:5173"
}));

// 2. Define special webhook routes that need a raw body BEFORE the global json parser
app.post('/stripe', express.raw({ type: 'application/json' }), stripeWebhooks);

// 3. Apply the Clerk webhook route with its own json parser
app.post('/clerk', express.json(), clerkWebhooks);

// 4. Apply the global express.json() parser for all upcoming API routes
app.use(express.json());

// 5. Apply Clerk authentication middleware to protect your API routes
app.use(clerkMiddleware());

// 6. Now, define your protected API routes
app.get('/', (req,res) => res.send("API WORKING"));
app.use('/api/educator', educatorRouter);
app.use('/api/course', courseRouter);
app.use('/api/user', userRouter);

// --- END OF MIDDLEWARE & ROUTE ORDER ---

// connect database
await connectDB();
await connectCloudinary();

//PORT
const PORT = process.env.PORT || 5000;

app.listen(PORT, ()=>{
    console.log(`Server is running on port ${PORT}`);
});