// server/routes/userRoutes.js

import express from 'express';
import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  searchUsers,
  exportUsersToCsv
} from '../controllers/userController.js'
import { upload } from '../config/multerConfig.js'; // Import multer config

const router = express.Router();

router.route('/').post(upload.single('profile'), createUser); // Use multer for profile image
router.route('/').get(getUsers); // GET users (with pagination)
router.route('/search').get(searchUsers); // GET search results
router.route('/export-csv').get(exportUsersToCsv); // GET CSV export

router.route('/:id')
  .get(getUserById)
  .put(upload.single('profile'), updateUser) // PUT update user
  .delete(deleteUser); // DELETE user

export default router;