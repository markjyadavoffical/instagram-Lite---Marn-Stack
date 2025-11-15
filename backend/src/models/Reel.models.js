import mongoose, { Schema } from "mongoose";



const reelShcema = new Schema({
    title: { type: String, required: true },
  videoUrl: { type: String, required: true },
  thumbnail: String,
  category: String,
  uploader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  views: { type: Number, default: 0 },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }]

},
{timestamps: true})



export const Reel = mongoose.model("Reel", reelShcema)