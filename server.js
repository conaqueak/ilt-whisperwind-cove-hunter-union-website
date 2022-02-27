const fs = require('fs'); // 文件操作
const path = require('path'); // 路径拼接
const http = require('http');
const https = require('https');
const express = require('express');
const template = require('art-template'); // 模板引擎

const app = express();

const httpsOption = {
	key: fs.readFileSync('./https/7634320_whisperwind.coinaqrs.com.key'),
	cert: fs.readFileSync('./https/7634320_whisperwind.coinaqrs.com.pem')
}

// const httpServer = http.createServer(app).listen(80, () => {
// 	console.log('NODEJS服务器已成功于80端口建立监听！');
// });
const httpsServer = https.createServer(httpsOption, app).listen(443, () => {
	console.log('NODEJS服务器已成功于443端口建立监听！');
});

// 模板引擎初始化配置
app.engine('art', require('express-art-template'));
app.set('view options', {
	debug: process.env.NODE_ENV !== 'production'
});
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'art');