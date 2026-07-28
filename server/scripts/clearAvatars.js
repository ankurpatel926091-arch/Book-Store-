const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/bookstore').then(async () => {
  await mongoose.connection.db.collection('users').updateMany({}, { $set: { profileImage: '' } });
  console.log('Reset profile images');
  process.exit();
});
