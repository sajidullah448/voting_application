const express = require('express');
const app = express();
const bodyparser = require('body-parser');
app.use(bodyparser.json());
const db=require('./db');
require('dotenv').config();

const userroute=require('./routes/userroute')
app.use('/user',userroute);

const condidateroute=require('./routes/condidateroute');
app.use('/condidate',condidateroute);

const PORT=process.env.PORT || 4000
app.listen(PORT, () => {
  console.log('Server running on port 4000');
});