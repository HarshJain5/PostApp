const { Schema, model } = require("mongoose");


let postSchema = new Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        minLength:[2," name should be at least 2 characters long"],
        trim: true,
    }, 
    post: {
        type: String,
        required: true,
    },
    desc: {
        type: String,
    },
    author: {
        type: String,
        required: true,
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    }
},{versionKey:false,timestamps:true}
)

module.exports = model("Post", postSchema);