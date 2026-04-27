const bcrypt = require('bcryptjs');

const test = async () => {
    const password = 'password123';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    console.log('Hash:', hash);
    const isMatch = await bcrypt.compare(password, hash);
    console.log('Match:', isMatch);
    process.exit(0);
};

test();
