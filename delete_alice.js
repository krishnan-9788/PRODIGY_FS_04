const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./server/models/User');

dotenv.config();

const deleteUser = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const result = await User.deleteOne({ username: 'Alice' });
        console.log('Result:', result);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

deleteUser();
