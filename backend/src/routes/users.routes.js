import express, { Router } from "express";
import { followUser, getallUsers, getProfile, LoginUser, LogoutUser, rister } from "../controllers/users.controllers.js";
import { authVarfiy } from "../middlewere/authVierfy.js";


const router = Router()


router.route("/rister").post(rister)
router.route("/login").post(LoginUser)
router.route("/logout").post(
    authVarfiy, LogoutUser
)

router.route("/getProfile").get(authVarfiy, getProfile)
router.route('/:id/follow').post(authVarfiy, followUser)
router.route("/").get(getallUsers)

export default router;