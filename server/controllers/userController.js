

import User from '../models/userModel.js';
import { Parser } from 'json2csv';
import fs from 'fs';


const createUser = async (req, res) => {
  const { firstName, lastName, email, mobile, gender, status, location } = req.body;
  const profile = req.file ? req.file.path : null; 

  if (!profile) {
    return res.status(400).json({ message: 'Profile image is required.' });
  }

  try {
    const user = new User({
      firstName, lastName, email, mobile, gender, status, profile, location
    });

    const createdUser = await user.save();
    res.status(201).json({ message: 'User created successfully', user: createdUser });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Email already exists.' });
    }
    if (profile) fs.unlinkSync(profile); 
    res.status(500).json({ message: error.message });
  }
};


const getUsers = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  try {
    const totalUsers = await User.countDocuments();
    const users = await User.find({})
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }); 

    res.json({
      users,
      page,
      pages: Math.ceil(totalUsers / limit),
      total: totalUsers,
      limit,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const updateUser = async (req, res) => {
  const { firstName, lastName, email, mobile, gender, status, location } = req.body;
  const newProfilePath = req.file ? req.file.path : null; 

  try {
    const user = await User.findById(req.params.id);

    if (user) {
      user.firstName = firstName || user.firstName;
      user.lastName = lastName || user.lastName;
      user.email = email || user.email;
      user.mobile = mobile || user.mobile;
      user.gender = gender || user.gender;
      user.status = status || user.status;
      user.location = location || user.location;

      if (newProfilePath) {
        if (user.profile) {
          fs.unlink(user.profile, (err) => {
            if (err) console.error("Error deleting old file:", err);
          });
        }
        user.profile = newProfilePath;
      }
      
      const updatedUser = await user.save();
      res.json({ message: 'User updated successfully', user: updatedUser });
    } else {
      if (newProfilePath) fs.unlinkSync(newProfilePath); 
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    if (newProfilePath) fs.unlinkSync(newProfilePath);
    res.status(500).json({ message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (user) {
      if (user.profile) {
        fs.unlink(user.profile, (err) => {
          if (err) console.error("Error deleting file:", err);
        });
      }
      res.json({ message: 'User removed' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const searchUsers = async (req, res) => {
  const query = req.query.q;

  if (!query) {
    return res.status(400).json({ message: 'Search query is required' });
  }

  try {
    const users = await User.find({
      $or: [
        { firstName: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
      ],
    });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const exportUsersToCsv = async (req, res) => {
  try {
    const users = await User.find({}).select('-__v -createdAt -updatedAt'); // Exclude metadata

    const fields = ['firstName', 'lastName', 'email', 'mobile', 'gender', 'status', 'location'];
    const opts = { fields };
    const parser = new Parser(opts);
    const csv = parser.parse(users);

    res.header('Content-Type', 'text/csv');
    res.attachment('users_data.csv');
    res.send(csv);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  searchUsers,
  exportUsersToCsv
};