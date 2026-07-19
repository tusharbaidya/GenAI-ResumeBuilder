const userModel = require('../models/user.model');
const tokenBlacklistModel = require('../models/blacklists.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

/** jsDocComment
 * @name registerNewUser
 * @description register a new user, expect name, email, password is requried
 * @access public
 */

async function registerNewUser(req, res) {

  const { username, email, password } = req.body

  if (!username || !email || !password) {
    return res.status(400).json({
      message: "Please provide username, email and password"
    })
  }

  const isUserAlreadyExists = await userModel.findOne({
    $or: [{ username }, { email }]
  })

  if (isUserAlreadyExists) {
    return res.status(400).json({
      message: "Account already exists with this email address or username"
    })
  }

  const hash = await bcrypt.hash(password, 10)

  const user = await userModel.create({
    username,
    email,
    password: hash
  })

  const token = jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  )

  res.cookie("token", token)


  res.status(201).json({
    message: "User registered successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email
    }
  })

}

/**
 * @name loginUser
 * @description Login a new user, expect email and password in the req.body
 * @access public
 */

async function loginUser(req, res) {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      })
    }

    const user = await userModel.findOne({ email })

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password"
      })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      return res.status(400).json({
        message: "Invalid email or password"
      })
    }

    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    )

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000 // 1 day
    })

    res.status(200).json({
      message: "User logged in successfully.",
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      }
    })

  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({
      message: "Something went wrong. Please try again later."
    })
  }
}

/**
 * @name logoutUser
 * @description clear token from the cookies and add the token to the blacklists
 * @access public
 */
async function logoutUser(req, res) {

  const token = req.cookies.token;

  if (token) {
    await tokenBlacklistModel.create({ token });
  }

  res.clearCookie("token");

  res.status(200).json({
    message: "User logout successfully"
  })

}

/**
 * @name getMeUser
 * @description get the current logged in user details.
 * @access private
 */
async function getMeUser(req, res) {

  const user = await userModel.findById(req.user.id)

  res.status(200).json({
    message: "User details fetched successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email
    }
  })

}


module.exports = { registerNewUser, loginUser, logoutUser, getMeUser };