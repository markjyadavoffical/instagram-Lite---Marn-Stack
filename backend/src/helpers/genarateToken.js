import jwt from "jsonwebtoken";


const generateToken = (req, res, userid) => {


    const token = jwt.sign({userid}, process.env.JWT_SECRET,{
         expiresIn: req.body.remember ? 365 * 24 + 'h' : '24h'
    })

      res.cookie('jwt', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV !== 'development',
    sameSite: 'strict',
    maxAge: req.body.remember ? 365 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000
  });
}


export {generateToken}