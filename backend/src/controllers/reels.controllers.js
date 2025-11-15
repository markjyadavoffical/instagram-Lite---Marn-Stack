import { asyncHandler } from "../helpers/asyncHandler.js";
import { uploadoncloudinary } from "../helpers/cloudinary.js";
import { Reel } from "../models/Reel.models.js";

const uploadReel = asyncHandler(async (req, res) => {
  try {
    
    if (!req.file) {
      throw new ApiError(400, "No video file uploaded");
    }

    const { title, category = 'General' } = req.body;

    if (!title) {
      throw new ApiError(400, "Title is required");
    }

    // Upload to Cloudinary using your helper
    const cloudinaryResult = await uploadoncloudinary(req.file.path, 'reels');

    // Create new reel
    const newReel = await Reel.create({
      title,
      videoUrl: cloudinaryResult.secure_url,
      thumbnail: cloudinaryResult.secure_url.replace('/video/upload/', '/video/upload/w_300,h_200,c_crop/') + '.jpg', // Simple thumb
      category,
      uploader: req.user.id,
    });

    // Populate uploader
    await newReel.populate('uploader', 'username profilePic');

    res.status(201).json(
      new ApiResponse(201, newReel, "Reel uploaded successfully")
    );
  } catch (error) {
    throw new ApiError(500, "Something went wrong", [error.message]);
  }
});



const getReels = asyncHandler(async (req, res) => {
  try {
    const { followed, category, limit = 10, page = 1 } = req.query;
    const skip = (page - 1) * parseInt(limit);

    let query = {};
    if (category) query.category = category;
    if (followed && req.user) {
      const user = await User.findById(req.user.id).select('following');
      if (user && user.following.length > 0) {
        query.uploader = { $in: user.following };
      } else {
        query.uploader = null; // No followed, empty
      }
    }

    const reels = await Reel.find(query)
      .populate('uploader', 'username profilePic')
      .populate('likes', 'username') // Optional, for count
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json(
      new ApiResponse(200, reels, "Reels fetched successfully")
    );
  } catch (error) {
    throw new ApiError(500, "Something went wrong", [error.message]);
  }
});




const getReel = asyncHandler(async (req, res) => {
  try {
    if (!req.params.id) {
      throw new ApiError(400, "Reel ID is required");
    }

    let reel = await Reel.findById(req.params.id)
      .populate('uploader', 'username profilePic')
      .populate('likes', 'username');

    if (!reel) {
      throw new ApiError(404, "Reel not found");
    }

    // Increment views
    reel.views += 1;
    await reel.save();

    // Populate comments
    await reel.populate({
      path: 'comments',
      populate: { path: 'user', select: 'username profilePic' },
      options: { sort: { createdAt: -1 } }
    });

    res.status(200).json(
      new ApiResponse(200, reel, "Reel fetched successfully")
    );
  } catch (error) {
    throw new ApiError(500, "Something went wrong", [error.message]);
  }
});


const toggleLike = asyncHandler(async (req, res) => {
  try {
    if (!req.params.id) {
      throw new ApiError(400, "Reel ID is required");
    }

    const reel = await Reel.findById(req.params.id);

    if (!reel) {
      throw new ApiError(404, "Reel not found");
    }

    const userId = req.user.id;
    const isLiked = reel.likes.includes(userId);

    if (isLiked) {
      // Unlike
      reel.likes = reel.likes.filter(like => like.toString() !== userId);
    } else {
      // Like
      reel.likes.push(userId);
    }

    await reel.save();

    // Repopulate for response
    await reel.populate('likes', 'username');

    res.status(200).json(
      new ApiResponse(200, { 
        likesCount: reel.likes.length, 
        isLiked: !isLiked 
      }, isLiked ? "Unliked successfully" : "Liked successfully")
    );
  } catch (error) {
    throw new ApiError(500, "Something went wrong", [error.message]);
  }
});



const addComment = asyncHandler(async (req, res) => {
  try {
    const { text } = req.body;
    if (!req.params.id) {
      throw new ApiError(400, "Reel ID is required");
    }
    if (!text || text.trim().length < 1) {
      throw new ApiError(400, "Comment text is required");
    }

    const comment = await Comment.create({
      text: text.trim(),
      user: req.user.id,
      reel: req.params.id,
    });

    // Add to reel comments
    const reel = await Reel.findById(req.params.id);
    if (!reel) {
      throw new ApiError(404, "Reel not found");
    }
    reel.comments.push(comment._id);
    await reel.save();

    // Populate
    await comment.populate('user', 'username profilePic');

    res.status(201).json(
      new ApiResponse(201, comment, "Comment added successfully")
    );
  } catch (error) {
    throw new ApiError(500, "Something went wrong", [error.message]);
  }
});


const getComments = asyncHandler(async (req, res) => {
  try {
    if (!req.params.id) {
      throw new ApiError(400, "Reel ID is required");
    }

    const { limit = 20, page = 1 } = req.query;
    const skip = (page - 1) * parseInt(limit);

    const comments = await Comment.find({ reel: req.params.id })
      .populate('user', 'username profilePic')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json(
      new ApiResponse(200, comments, "Comments fetched successfully")
    );
  } catch (error) {
    throw new ApiError(500, "Something went wrong", [error.message]);
  }
});


export {uploadReel , getReels, getReel , toggleLike, addComment, getComments}