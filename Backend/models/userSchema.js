const { Schema, model } = require("mongoose");

let userSchema = new Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minLength: [2, "username should be at least 2 characters long"]
    },
    password: {
        type: String,
        required: true,
        minLength: [4, "password should be at least 4 characters long"]
    },
    role: {
        type: String,
        enum: ["admin","user"],
        default: "user"
    }
}, { versionKey: false, timestamps: true });

module.exports = model("User", userSchema);
