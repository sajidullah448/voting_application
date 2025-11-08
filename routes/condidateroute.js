const express=require('express');
const router=express.Router();
const Condidate =require('./../model/condidate')
const {jwtAuthMiddleware, generateToken}=require('./../jwt');
const User = require('../model/user');

const checkAdminRole=async (userId)=>{
   try{
 const user=await User.findById(userId);
     if(user.Role==='admin'){
        return true
     }
        
   }catch(err){
return false
   }
}

router.post('/',jwtAuthMiddleware, async (req, res) => {
  try {
    if(!await checkAdminRole(req.user.id))
        return res.status(403).json({message:'user not admin role'})

    const data = req.body;
    const newCondidate = new Condidate(data);
    const response = await newCondidate.save();
    console.log('Data saved');
    res.status(200).json({response:response});
  } catch (err) {
    console.log('Internal server error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


//PUT:update person data==================
router.put('/:condidateID',jwtAuthMiddleware, async (req, res) => {
  try {
    if(!checkAdminRole(req.user.id))
        return res.status(403).json({message:'user not admin role'})

    const condidateID = req.params.condidateID; 
    const updatedcondidateIDData = req.body; 

    const response = await Person.findByIdAndUpdate(condidateID, updatedcondidateIDData, {
      new: true, 
      runValidators: true, 
    });
    if(!response)
        return res.status(403).json({error:'condidate not found'})

    console.log('condidate data updated');
    res.status(200).json(response);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.delete('/:candidateID', jwtAuthMiddleware, async (req, res)=>{
    try{
        if(!checkAdminRole(req.user.id))
            return res.status(403).json({message: 'user does not have admin role'});
        
        const candidateID = req.params.candidateID;

        const response = await Candidate.findByIdAndDelete(candidateID);

        if (!response) {
            return res.status(404).json({ error: 'Candidate not found' });
        }

        console.log('candidate deleted');
        res.status(200).json(response);
    }catch(err){
        console.log(err);
        res.status(500).json({error: 'Internal Server Error'});
    }
});

// let's start voting
router.get('/vote/:candidateID', jwtAuthMiddleware, async (req, res)=>{
    // no admin can vote
    // user can only vote once
    
    candidateID = req.params.candidateID;
    userId = req.user.id;

    try{
        // Find the Candidate document with the specified candidateID
        const candidate = await Condidate.findById(candidateID);
        if(!candidate){
            return res.status(404).json({ message: 'Candidate not found' });
        }

        const user = await User.findById(userId);
        if(!user){
            return res.status(404).json({ message: 'user not found' });
        }
        if(user.Role == 'admin'){
            return res.status(403).json({ message: 'admin is not allowed'});
        }
        if(user.isvoted){
            return res.status(400).json({ message: 'You have already voted' });
        }

        // Update the Candidate document to record the vote
        candidate.vote.push({user: userId})
        candidate.voteCount++;
        await candidate.save();

        // update the user document
        user.isvoted = true
        await user.save();

        return res.status(200).json({ message: 'Vote recorded successfully' });
    }catch(err){
        console.log(err);
        return res.status(500).json({error: 'Internal Server Error'});
    }
});

// vote count 
router.get('/vote/count', async (req, res) => {
    try{
        // Find all candidates and sort them by voteCount in descending order
        const candidate = await Condidate.find().sort({voteCount: 'desc'});

        // Map the candidates to only return their name and voteCount
        const voteRecord = candidate.map((data)=>{
            return {
                party: data.party,
                count: data.voteCount
            }
        });

        return res.status(200).json(voteRecord);
    }catch(err){
        console.log(err);
        res.status(500).json({error: 'Internal Server Error'});
    }
});

// Get List of all candidates with only name and party fields
router.get('/', async (req, res) => {
    try {
        // Find all candidates and select only the name and party fields, excluding _id
        const candidates = await Condidate.find({}, 'name party -_id');

        // Return the list of candidates
        res.status(200).json(candidates);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports=router