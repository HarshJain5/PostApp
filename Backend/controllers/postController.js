const postSchema = require('../models/postScema')


// Sirf post ka owner hi use edit/delete kar sakta hai.
// Purani posts (jinme createdBy nahi hai) ke liye author naam se match.
function isOwner(post, user){
    if(post.createdBy){
        return post.createdBy.toString() === user._id.toString()
    }
    return post.author === user.username
}


exports.createPost = async(req,res)=>{
    try{
        const { name, desc, author } = req.body || {};
        const post = req.file?.path
        // const post = req.file.buffer  //for memory storage

        if (!name || !post || !desc || !author) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }
        await postSchema.create({name,post,desc,author,createdBy:req.user._id})
        return res.status(201).json({
            success:true,
            message:"contact saves sucessfully"
        })
    }
    catch(error){
        return res.status(500).json({
                success: false,
                message: error.message
            })
    }
}

exports.updatePost = async(req,res)=>{
    try{
        let existing = await postSchema.findById(req.params.id);
        if(!existing){
            return res.status(404).json({
                success:false,
                message:"no post found with specified id"
            })
        }
        if(!isOwner(existing, req.user)){
            return res.status(403).json({
                success:false,
                message:"you can only edit your own posts"
            })
        }

        let updateData = { ...req.body };
        delete updateData.createdBy;
        if (req.file) {
            updateData.post = req.file.path || req.file.originalname;
        }

        let data = await postSchema.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
        if(!data){
            return res.status(404).json({
                success:false,
                message:"no post found with specified id"
            })
        }
        return res.status(200).json({
            success:true,
            message:"post updated sucessfully",
            data
        })
    }
    catch(error){
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

exports.deletePost = async(req,res)=>{
    try{
        let existing = await postSchema.findById(req.params.id);
        if(!existing){
            return res.status(404).json({
                success:false,
                message:"no post found with specified id"
            })
        }
        if(!isOwner(existing, req.user)){
            return res.status(403).json({
                success:false,
                message:"you can only delete your own posts"
            })
        }

        let data = await postSchema.findByIdAndDelete(req.params.id);
        if(!data){
            return res.status(404).json({
                success:false,
                message:"no post found with specified id"
            })
        }
        return res.status(200).json({
            success:true,
            message:"post deleted sucessfully",
            data
        })
    }
    catch(error){
        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

exports.allPosts = async(req,res)=>{
    try{
        let data = await postSchema.find()
        if(data.length===0){
            return res.status(404).json({
                success:false,
                message:"No posts found"
            })
        }
        return res.status(200).json({
            success:true,
            message:"posts fetched successfully",
            count:data.length,
            data
        })
    }
    catch(error){
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }
}

exports.singlePost = async(req,res)=>{
    try{
        let data = await postSchema.findById(req.params.id)
        if(!data){
            return res.status(404).json({
                success:false,
                message:"No posts found"
            })
        }
        return res.status(200).json({
            success:true,
            message:"posts fetched successfully",
            count:data.length,
            data
        })
    }
    catch(error){
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }
}