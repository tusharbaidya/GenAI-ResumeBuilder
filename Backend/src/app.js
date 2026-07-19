const express = require('express');
const authRouter = require('./routes/auth.routes');
const interviewRoutes = require('./routes/interview.routes');
const cookieParser = require('cookie-parser');
const cors = require('cors');


const app = express();


app.use(express.json()); // ye ek middleware hai
app.use(cookieParser());
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));


/* using all the prefix here */
app.use('/api/auth', authRouter); // prefix to use api
app.use('/api/interview', interviewRoutes);


module.exports = app;