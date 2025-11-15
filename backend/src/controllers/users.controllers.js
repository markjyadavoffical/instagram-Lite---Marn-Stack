import { ApiResponse } from "../helpers/apiError.js";
import { ApiError } from "../helpers/apiResponse.js";
import { asyncHandler } from "../helpers/asyncHandler.js";
import { generateToken } from "../helpers/genarateToken.js";
import { User } from "../models/Users.models.js";


const rister = asyncHandler(async(req, res) => {

   try {
     const {username, email, password} = req.body;
 
     if(!username || !email || !password){
         throw new ApiError(400, "All fields are required")
     }
     const existingUser = await User.findOne({ $or: [{ email }, { username }] });
 
     if (existingUser) {
         throw new ApiError(400, "User already exists");
     }
     const user = await User.create({
       username,
       email,
       password,
     });
 
 
     if(user){
         res.status(201).json(
            new ApiResponse(201, {_id: user._id, username: user.username, email: user.email, token: generateToken(res, user._id)}, "User registered successfully")
         )
     }else{
         throw new ApiError(400, "Invalid user data")
     }
 
   } catch (error) {
     throw new ApiError(500, "Something went wrong", [error.message])
   }
})



const LoginUser  = asyncHandler(async(req, res) => {
    const {email, password} = req.body;

    if(!email || !password){
        throw new ApiError(400, "All fields are required")
    }

    const user = await User.findOne({email})

    if(user && await user.matchPassword(password)){
        res.status(200).json(
            new ApiResponse(200, {_id: user._id, username: user.username, email: user.email, token: generateToken(res, user._id)}, "User logged in successfully")
        )
    }else{
        throw new ApiError(400, "Invalid email or password")
    }
})


const LogoutUser  = asyncHandler(async(req, res) => {
       res.clearCookie('jwt', { httpOnly: true });
       res.status(200).json(
        new ApiResponse(200, "User logged out successfully")
       )
})



const getProfile = asyncHandler(async(req, res) => {
      try {
    const user = await User.findById(req.user.id)
      .populate('followers', 'username profilePic')
      .populate('following', 'username profilePic');
    
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    res.json(
        new ApiResponse(200,{
      _id: user._id,
      username: user.username,
      email: user.email,
      profilePic: user.profilePic,
      followers: user.followers,
      following: user.following,
    }, "User profile fetched successfully")
    );
  } catch (error) {
    console.error(error);
    throw new ApiError(500, "Something went wrong", [error.message])
  }

})


const followUser = asyncHandler(async(req, res) => {
    try {
    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user.id);

    if (!userToFollow || !currentUser) {
      throw new ApiError(404, "User not found");
    }

    if (userToFollow._id.toString() === currentUser._id.toString()) {
      return res.status(400).json({ message: 'Cannot follow yourself' });
    }

    // Check if already following
    const isFollowing = currentUser.following.some(
      (followId) => followId.toString() === userToFollow._id.toString()
    );

    if (isFollowing) {
      // Unfollow
      currentUser.following.pull(userToFollow._id);
      userToFollow.followers.pull(currentUser._id);
      await currentUser.save();
      await userToFollow.save();
      res.json({ message: 'Unfollowed', action: 'unfollow' });
    } else {
      // Follow
      currentUser.following.push(userToFollow._id);
      userToFollow.followers.push(currentUser._id);
      await currentUser.save();
      await userToFollow.save();
      res.json({ message: 'Followed', action: 'follow' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }

})


const getallUsers = asyncHandler(async(req, res) => {
    try {
    const { search } = req.query; // Optional search by username
    const query = search ? { username: { $regex: search, $options: 'i' } } : {};
    
    const users = await User.find(query)
      .select('username email profilePic followers following')
      .populate('followers', 'username')
      .populate('following', 'username')
      .limit(20); // Limit for performance

    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
})

export {rister, LoginUser, LogoutUser, getProfile, followUser, getallUsers}