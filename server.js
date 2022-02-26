const http = require('http');

const httpServer = http.createServer(app).listen(80, () => {
	console.log('NODEJS服务器已成功于80端口建立监听！');
});