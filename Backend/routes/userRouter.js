const { Router } = require('express');
const { loginUser, allUsers, singleUser, updateUser, deleteUser, registerUser } = require('../controllers/userController');

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
// router.get('/user', allUsers);
// router.get('/user/:id', singleUser);
// router.put('/user/:id', updateUser);
// router.delete('/user/:id', deleteUser);

module.exports = router;
