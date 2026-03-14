const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');

const app = express();
const db = new Database('sample.db');
app.use(express.json()); // 解析 Content-Type: application/json 的請求 把JSON字串轉成JS物件放進req.body
app.use(express.urlencoded({ extended: true })); //解析Content-Type為application/x-www-form-urlencoded的請求，也就是傳統HTML表單格式
app.use(cors());

// get 回傳所有學生資料
app.get('/student', (req, res) => {
  const users = db.prepare('SELECT * FROM student').all();
  res.json(users);
});

// post 新增學生資料
app.post('/student', (req, res) => {
  const { name, age, score, email } = req.body;

  // 檢查必填
  if (!name || !email) {
    return res.status(400).json({
      result: 'fail',
      message: '必填 name 、必填 email',
    });
  }
  
  // 檢查格式
  if (typeof name !== 'string') {
    return res.status(400).json({ result: 'fail', message: 'name 必須是文字' });
  }

  if (typeof age !== 'number' || age < 0) {
    return res
      .status(400)
      .json({ result: 'fail', message: 'age 必須是正整數' });
  }

  if (typeof score !== 'number' || score < 0 || score > 100) {
    return res
      .status(400)
      .json({ result: 'fail', message: 'score 必須是 0~100 的數字' });
  }

  try {
    const stmt = db.prepare(
      'INSERT INTO student (name, age, score, email) VALUES (?, ?, ?, ?)',
    );
    const result = stmt.run(name, age, score, email);
    // 新增成功
    res.status(201).json({
      result: 'success',
      message: '新增成功',
      id: result.lastInsertRowid,
    });
  } catch (error) {
    // 新增失敗
    res.status(400).json({
      result: 'fail',
      message: error.message,
    });
  }
};);

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
