安裝套件
npm install express better-sqlite3

express — 建立 API 伺服器
better-sqlite3 — 連接 SQLite 資料庫

把之前在 DB Browser 建立的 practice.db 複製到 student-api 資料夾裡。

想用 import 的話 (ES Module)
在 package.json 加一行：
json{
"name": "student-api",
"version": "1.0.0",
"type": "module", // ← 加這行
...
}

common JS 使用 require

失敗

sqlite_master 是 SQLite 內建的系統資料表，用來儲存整個資料庫的結構資訊，包含所有資料表、索引的定義。

npm install cors

server.js 加上

```js
const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');

const app = express();
const db = new Database('sample.db');
app.use(cors());
app.use(express.json());

app.get('/student', (req, res) => {
  const users = db.prepare('SELECT * FROM student').all();
  res.json(users);
});

app.post('/student', (req, res) => {
  const { name, age, score, email } = req.body;
  const stmt = db.prepare(
    'INSERT INTO student (name, age, score, email) VALUES (?, ?, ?, ?)',
  );
  const result = stmt.run(name, age, score, email);
  res.status(201).json({ id: result.lastInsertRowid });
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
```

cancel 被占用的port

taskkill /F /IM node.exe

## Server.js

express.json()

`解析 Content-Type 為 application/json 的請求，把 JSON 字串轉成 JavaScript 物件放進 req.body。`

前端送：{"name":"Amy","age":25}
req.body → { name: 'Amy', age: 25 }
express.urlencoded({ extended: true })

`解析 Content-Type 為 application/x-www-form-urlencoded 的請求，也就是傳統 HTML 表單格式。`

前端送：name=Amy&age=25
req.body → { name: 'Amy', age: 25 }
簡單說就是兩種不同的資料格式，兩個 middleware 各自負責解析一種：

middleware 格式 Postman 對應
express.json() JSON Body → raw → JSON
express.urlencoded() 表單 Body → x-www-form-urlencoded
兩個都加的話，不管前端用哪種格式送資料，server 都能正確解析。

Want to be notified when Claude responds?

## 啟動伺服器方式

如果有占用port號，要先清空

```bash
taskkill /F /IM node.exe
```

終端機，再啟動

```bash
node server.js
```

## 不小心把 node_modules 加入 git 追蹤、 要移除

```bash
git rm -r --cached node_modules
git commit -m "remove node_modules"
```

## swaggerUI 方式 直接查看 api

安裝兩個套件 (終端機輸入以下指令)

```bash
npm install swagger-ui-express swagger-jsdoc
```

server.js 加上

```js
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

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
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
```

在你的監聽網址 後方加上 /api-docs

http://localhost:3000/api-docs
