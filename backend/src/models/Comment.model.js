import mongoose from "mongoose";


const commentSchemna = new mongoose.Schema({
    text: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reel: { type: mongoose.Schema.Types.ObjectId, ref: 'Reel', required: true }
}, {timestamps: true})



export const Comment = mongoose.model("Comment", commentSchemna)