require('dotenv').config({ path: require('path').join(__dirname,'..','.env') });
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name:'Dr. Asha Patel', specialization:'Cardiology', consultationFee:800, isAvailable:true },
    { name:'Dr. Rohan Shah', specialization:'Dermatology', consultationFee:500, isAvailable:true },
    { name:'Dr. Meera Desai', specialization:'Pediatrics', consultationFee:650, isAvailable:false }
  ]);
  console.log('Seeded 3 doctors');
  await mongoose.disconnect();
}
seed().catch(err => { console.error(err); process.exit(1); });
