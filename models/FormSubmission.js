const mongoose = require('mongoose');

const formSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  region: String,
  state: String,
  city: String,
  collections: String,
  product: String,
  form_name: String,
  subject: String,
  message: String,
  submittedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('FormSubmission', formSchema);

