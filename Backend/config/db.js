const mongoose = require('mongoose');

exports.dbConnect = async () => {
        await mongoose.connect(process.env.DBURL);
        console.log('MongoDB connected');
    }
