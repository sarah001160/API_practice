const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const app = express();
const db = new Database('sample.db');
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Student API',
      version: '1.0.0',
      description: '學生資料 API 文件',
    },
  },
  apis: ['./server.js'], // 從這支檔案讀取註解
};
const swaggerSpec = swaggerJsdoc(swaggerOptions);

app.use(express.json()); // 解析 Content-Type: application/json 的請求 把JSON字串轉成JS物件放進req.body
app.use(express.urlencoded({ extended: true })); //解析Content-Type為application/x-www-form-urlencoded的請求，也就是傳統HTML表單格式
app.use(cors());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @swagger
 * /student:
 *   get:
 *     summary: 取得所有學生
 *     responses:
 *       200:
 *         description: 成功
 */
// get 回傳所有學生資料
app.get('/student', (req, res) => {
  const users = db.prepare('SELECT * FROM student').all();
  res.json(users);
});

/**
 * @swagger
 * /student:
 *   post:
 *     summary: 新增學生
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               age:
 *                 type: integer
 *               score:
 *                 type: number
 *               email:
 *                 type: string
 *     responses:
 *       201:
 *         description: 新增成功
 *       400:
 *         description: 參數錯誤
 */
// post 新增學生資料
app.post('/student', (req, res) => {
  // 防止 req.body 是 undefined
  if (!req.body) {
    return res.json({
      result: 'failed',
      message: '請求 body 不得為空',
    });
  }

  const { name, age, score, email } = req.body;

  // 檢查必填
  if (!name || !email) {
    return res.status(400).json({
      result: 'failed',
      message: '必填 name 、必填 email',
    });
  }

  // 檢查格式
  if (typeof name !== 'string') {
    return res
      .status(400)
      .json({ result: 'failed', message: 'name 必須是文字' });
  }

  if (typeof age !== 'number' || age < 0) {
    return res
      .status(400)
      .json({ result: 'failed', message: 'age 必須是正整數' });
  }

  if (typeof score !== 'number' || score < 0 || score > 100) {
    return res
      .status(400)
      .json({ result: 'failed', message: 'score 必須是 0~100 的數字' });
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
      result: 'failed',
      message: error.message,
    });
  }
});

// delete 刪除一筆資料
app.delete('/student/:id', (req, res) => {
  const { id } = req.params;

  // 檢查學生是否存在
  const student = db.prepare('SELECT * FROM student WHERE id = ?').get(id);
  console.log('student', student);
  if (!student) {
    return res.status(400).json({
      result: 'failed',
      messages: '找不到此學生',
    });
  }

  try {
    db.prepare('DELETE FROM student WHERE id = ?').run(id);
    res.status(200).json({
      result: 'success',
      messages: '刪除成功',
    });
  } catch (error) {
    res.status(500).json({
      result: 'failed',
      messages: 'server error',
    });
  }
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
