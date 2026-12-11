const express = require('express')
const path = require('path')
const cors = require('cors')
const app = express()
const dotenv = require('dotenv')
const { dbConnect } = require('./config/db')
const postRouter = require('./routes/postRouter')
const userRouter = require('./routes/userRouter')
dotenv.config()

dbConnect().catch((err) => {
  console.log("MongoDB connection failed:", err.message);
});

app.get('/',(req,res)=>{
    res.send("Post Application")
})

//middleware
app.use(cors())
app.use(express.json())
app.use('/public', express.static(path.join(__dirname, 'public')))
app.use('/postapi', postRouter)
app.use('/userapi', userRouter)


app.listen(process.env.PORT, (err) => {
    if (err) throw err;
    console.log(`Server is running on port ${process.env.PORT}`);
})