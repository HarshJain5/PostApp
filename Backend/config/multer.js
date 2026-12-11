const multer = require('multer')
const path = require('path')

let storage = multer.diskStorage({
    destination:(req,file,cb)=>{
        cb(null, path.join(__dirname, '..', 'public'))
    },
    filename:(req,file,cb)=>{
        // Original naam se sirf safe image extension lo (path trick se bachao).
        let ext = path.extname(file.originalname || '').toLowerCase()
        if(!['.jpg','.jpeg','.png','.gif','.webp'].includes(ext)){
            ext = '.jpg'
        }
        cb(null, Date.now() + '-' + Math.round(Math.random()*1e9) + ext)
    }
})

function imageOnly(req,file,cb){
    if(file.mimetype && file.mimetype.startsWith('image/')){
        cb(null, true)
    } else {
        cb(null, false)
    }
}

// let storage = multer.memoryStorage()

module.exports = multer({storage: storage, fileFilter: imageOnly, limits: { fileSize: 5*1024*1024 }})
