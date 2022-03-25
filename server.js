const fs = require('fs'); // 文件操作
const path = require('path'); // 路径拼接
const http = require('http');
const https = require('https');
const express = require('express');
const session = require('express-session'); // 会话
const template = require('art-template'); // 模板引擎

const database = require('./database/master'); // 数据库相关
const authenticationRouter = require('./router/authentication'); // 身份认证相关
const ingameRouter = require('./router/ingame'); // 游戏内联动相关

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

// 导入 Socket.io 相关
const { Server } = require("socket.io");
const res = require('express/lib/response');
const { query } = require('express');
const io = new Server(httpsServer);

// 模板引擎初始化配置
app.engine('art', require('express-art-template'));
app.set('view options', {
	debug: process.env.NODE_ENV !== 'production'
});
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'art');

// 定义中间件
app.use(express.static('static')); // 静态资源目录
app.use(cors()); // 解决跨域
app.use(express.urlencoded({ extended: false })); // 开放urlencoded类型数据接收
app.use(express.json()); // 开放JSON类型数据接收
app.use((req, res, next) => {
	res.response = (error, status = false) => {
		res.send({ status, message: error instanceof Error ? error.message : error });
	};
	next();
}); // 定义返回成功或失败状态的通用中间件

const sessionMiddleware = session({
	secret: 'CoinaqrsSecretKey',
	resave: false,
	saveUninitialized: true,
	cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 }
});

io.use((socket, next) => {
	sessionMiddleware(socket.request, socket.request.res, next);
});

// 以下是路由与身份认证相关。
app.use(sessionMiddleware);

// 违规行为计数器自动递减
setInterval(() => {
	let SQLQuery = 'DELETE FROM illegal WHERE time <= now()';
	database.query(SQLQuery, (error, result) => {
		if (error) {
			return console.log(error);
		}
	})
}, 500);

app.use(authenticationRouter);
app.use('/ingame', ingameRouter);

app.get('/', (req, res) => {
	const username = req.session.username;
	if (username) {
		return res.redirect('/timer');
	}
	res.render('entrance');
})

// 身份认证拦截，在此路由以上的路由无需认证。
app.get('*', (req, res, next) => {
	const username = req.session.username;
	if (!username) {
		return res.redirect('/');
	}
	next();
});

app.get('/timer', (req, res) => {
	const username = req.session.username;
	const nickname = req.session.nickname;
	const world = req.session.world;
	const datacenter = req.session.datacenter;
	let query = 'SELECT * FROM s_data WHERE world = ? ORDER BY death';
	database.query(query, world, (error, result) => {
		if (error) {
			return res.response(error);
		}
		const data = result;
		query = 'SELECT permission FROM user WHERE username = ?';
		database.query(query, username, (error, result) => {
			if (error) {
				return res.response(error);
			}
			const permission = result[0].permission;
			res.render('clock', {
				data: data,
				username: username,
				nickname: nickname,
				world: world,
				datacenter: datacenter,
				permission: permission
			});
		});
	});
})