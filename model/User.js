const mongoose = require('mongoose');
const passportLocalMongoose = require('passport-local-mongoose');

const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    username: { type: String, unique: true },
});

userSchema.plugin(passportLocalMongoose, {
    saltRounds: 8
});

module.exports = mongoose.model('User', userSchema);
