const express=require('express');
const router=express.Router();
const User=require('./../model/user');
const {jwtAuthMiddleware, generateToken}=require('./../jwt');

// POST: Add a new person
router.post('/signup', async (req, res) => {
  try {
    const data = req.body;
    const newUser = new User(data);
    const response = await newUser.save();
    console.log('Data saved');
    const payload = {
  id: response.id,
}
const token=generateToken(payload);
console.log("Token ",token);
    res.status(200).json({response:response,token:token});
  } catch (err) {
    console.log('Internal server error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login Route
router.post('/login',async(req,res)=>{
  try{
const {Cardnumber,password}=req.body
const user=await User.findOne({Cardnumber:Cardnumber});

if(!user || !(await user.comparePassword(password))){
  return res.status(401).json({error:'invlaid username or password'})
}
const payload={
  id:user.id,
}
const token=generateToken(payload);
res.json({token:token});
  }
  catch(err){
console.error('Internal server error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
})

// Profile route
router.get('/profile', jwtAuthMiddleware, async (req, res) => {
    try {
        const userData = req.user;
        console.log("User Data: ", userData);

        const userId = userData.id;
        const user = await Person.findById(userId);

        res.status(200).json(user);
    } catch(err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
})

//PUT:update person data==================
router.put('/profile/password', async (req, res) => {
  try {
    const userId = req.user; 
    const {currentPassword,newPassword}=req.body;
    const user=await User.findById(userId);
   if(!(await user.comparePassword(currentPassword))){
  return res.status(401).json({error:'invlaid password'})
}
user.password=newPassword;
await user.save();

    console.log('password updated');
    res.status(200).json({message:'password updated'});
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});




module.exports=router