require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');


connectDB();


app.listen(PORT = 3000, () => {
  console.log(`server is running on the PORT:${PORT}`);
})