const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const pool = require('./db');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json()); // for JSON (Postman)
app.use(express.urlencoded({ extended: true })); // for Shopify forms

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// // Create table if not exists
// const initDb = async () => {
//   await pool.query(`
//     CREATE TABLE IF NOT EXISTS contact_forms (
//       id SERIAL PRIMARY KEY,
//       name TEXT,
//       email TEXT,
//       phone TEXT,
//       region TEXT,
//       message TEXT,
//       submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//     );
//   `);
// };
// initDb();

// Create table if not exists
const initDb = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS contact_forms (
      id SERIAL PRIMARY KEY,
      name TEXT,
      email TEXT,
      phone TEXT,
      region TEXT,
      state TEXT,
      city TEXT,
      collections TEXT,
      product TEXT,
      form_name TEXT,
      subject TEXT,
      message TEXT,
      submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
};

initDb();

const alterDb = async () => {
  await pool.query(`
    ALTER TABLE contact_forms
      ADD COLUMN IF NOT EXISTS state TEXT,
      ADD COLUMN IF NOT EXISTS city TEXT,
      ADD COLUMN IF NOT EXISTS collections TEXT,
      ADD COLUMN IF NOT EXISTS product TEXT,
      ADD COLUMN IF NOT EXISTS form_name TEXT,
      ADD COLUMN IF NOT EXISTS subject TEXT;
  `);
};

alterDb();


app.post('/api/store-form', async (req, res) => {
  try {
    console.log("📦 Received form data:", req.body);

    const {
      name,
      email,
      phone,
      region,
      state,
      city,
      collections,
      product,
      form_name,
      subject,
      message
    } = req.body;

    await pool.query(
  `INSERT INTO contact_forms (name, email, phone, region, state, city, collections, product, form_name, subject, message)
   VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
  [name, email, phone, region, state, city, collections, product, form_name, subject, message]
);


    res.send({
      success: true,
      message: "Form submitted successfully!",
      data: {
        name,
        email,
        phone,
        region,
        state,
        city,
        collections,
        product,
        form_name,
        
        message
      }
    });
  } catch (err) {
    console.error("❌ Error inserting into DB:", err);
    res.status(500).send({
      success: false,
      message: "Database insert failed",
      error: err.message
    });
  }
});




// Admin panel (basic password check)
app.get('/admin', async (req, res) => {
  if (req.query.password !== process.env.ADMIN_PASSWORD) {
    return res.status(403).send('Unauthorized');
  }

  const result = await pool.query('SELECT * FROM contact_forms ORDER BY submitted_at DESC');
  res.render('admin', { submissions: result.rows });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running at ${PORT}`);
});
