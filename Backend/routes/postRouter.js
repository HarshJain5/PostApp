const {Router} = require ('express')
const { createPost, updatePost, deletePost, allPosts, singlePost } = require('../controllers/postController')
const multer = require('../config/multer')
const { aunthenticate } = require('../middleware/protect')
const router = Router()

router.post('/createPost',aunthenticate,multer.single("post"),createPost)
router.get('/post',aunthenticate,allPosts)
router.get('/post/:id',singlePost)
router.put('/post/:id',aunthenticate,multer.single("post"),updatePost)
router.delete('/post/:id',aunthenticate,deletePost)


module.exports = router