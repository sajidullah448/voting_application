const mongoose=require('mongoose');
const bcrypt = require('bcrypt');
const userschema=new mongoose.Schema({
   name: {
    type: String,
    required: true, 
   
  },
  age: {
    type: Number,
    required: true,
  },
  mobile:{
    type:String,
  },
  Email:{
    type:String
  },
  address:{
    type:String,
    required:true
  },
  Cardnumber:{
    type:Number,
    required:true,
    unique:true
  },
  password:{
    type:String,
    required:true
  },
  Role:{
    type:String,
    enum:['voter','admin'],
    default:'voter'
  },
  isvoted:{
    type:Boolean,
    default:false
  }
});

userschema.pre('save', async function (next) {
  const person = this;

  // Hash the password only if it has been modified (or is new)
  if (!person.isModified('password')) return next();

  try {
    // Generate salt
    const salt = await bcrypt.genSalt(10);

    // Hash the password
    const hashedPassword = await bcrypt.hash(person.password, salt);

    // Replace plain password with hashed one
    person.password = hashedPassword;

    next();
  } catch (err) {
    return next(err);
  }
});

userschema.methods.comparePassword = async function (candidatePassword) {
  try {
    // Use bcrypt to compare the provided password with the hashed password
    const isMatch = await bcrypt.compare(candidatePassword, this.password);
    return isMatch;
  } catch (err) {
    throw err;
  }
};

const User=mongoose.model('User',userschema);
module.exports=User;