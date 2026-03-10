import { Router } from "express";
import { signup, login, getUserById, signupGoogle,shareProfile,updateProfile, updatePassword } from './auth.service.js'
import { RoleEnums, SuccessResponse } from "../../common/index.js";
import { auth } from "../../common/middleware/auth.js";
import { validation } from "../../common/middleware/validation.js";
import { loginSchema, shareProfileSchema, signUpSchema, updatePasswordSchema, updateProfileSchema  } from "./validationSchema.js"
import { multer_local ,multer_host} from "../../common/middleware/multer.js";
import { multer_enum } from "../../common/enums/multer.enum.js";
import { authorization } from "../../common/middleware/authorization.js";
import { countViews } from "../../common/middleware/views.js";


const router = Router()


router.post('/signup', multer_local({custom_types :multer_enum.image}).single("attachment"), validation(signUpSchema),signup)



router.post('/login', async (req, res) => {


  let loginUser = await login(req.body) // protocol , host  (dynamic)
  return SuccessResponse({ res, message: "user login", status: 200, data: loginUser })
})


router.get('/get-user-by-id', auth, authorization([RoleEnums.user]), countViews, async (req, res) => {


  let userData = await getUserById(req.userId)
  res.json({
    user: userData,
    count: req.count_views
  })
})


router.get('/get-access-from-refresh', async (req, res) => {

  let { authorization } = req.headers
  let data = await refreshToken(authorization)
  res.json(data)

})



router.post('/signup/gmail', async (req, res) => {

  let data = await signupGoogle(req.body)

})




router.get('/share-profile/:id',validation(shareProfileSchema),shareProfile )
router.patch('/update-profile',auth,validation(updateProfileSchema),updateProfile )
router.patch('/update-password',auth,validation(updatePasswordSchema),updatePassword )



export default router

