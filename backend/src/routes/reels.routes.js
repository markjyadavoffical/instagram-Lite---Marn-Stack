import express, { Router } from "express";
import { authVarfiy } from "../middlewere/authVierfy.js";
import { upload } from "../middlewere/multer.js";
import { addComment, getComments, getReel, getReels, toggleLike, uploadReel } from "../controllers/reels.controllers.js";


const router = Router()

router.route("/upload").post(authVarfiy, upload, uploadReel)
router.route("/").get(getReels)
router.route('/:id').get(getReel)
router.route("/:id/like").put(authVarfiy, toggleLike)
router.route('/:id/comments').post(authVarfiy, addComment)
router.route('/:id/comments').get(getComments)


export default router;