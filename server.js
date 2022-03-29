const fs = require('fs'); // 文件操作
const path = require('path'); // 路径拼接
const http = require('http');
const https = require('https');
const express = require('express');
const session = require('express-session'); // 会话
const template = require('art-template'); // 模板引擎

const dateFunc = require('./function/date'); // 时间相关功能函数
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

let log;

io.sockets.on('connection', (socket) => {
	const nickname = socket.request.session.nickname;
	const username = socket.request.session.username;
	const world = socket.request.session.world;
	const expire = socket.request.session.expire;

	socket.emit('update');

	socket.on('authValidCheck', () => {
		if (username == undefined) {
			return socket.emit('logoutExpired');
		}
		let logoutCheck;
		if (dateFunc.nowTimestampMS() > expire) logoutCheck = false;
		let query = 'SELECT world, ban FROM user WHERE username = ?';
		database.query(query, username, (error, result) => {
			if (result.length == 0) logoutCheck = false;
			if (result[0].ban == 'TRUE' || result[0].world != world) {
				logoutCheck = false;
			} else {
				logoutCheck = true;
			}
			if (!logoutCheck) {
				return socket.emit('logoutBanned');
			}
		});
	});

	socket.on('rfc', () => {
		if (username == undefined) {
			return socket.emit('logoutExpired');
		}
		let query = 'SELECT * FROM s_data WHERE world = ? ORDER BY respawn, id';
		database.query(query, world, (error, result) => {
			if (error) {
				return console.log(error);
			}
			const result1 = result;
			query = 'SELECT * FROM s_standard ORDER BY id';
			database.query(query, (error, result) => {
				if (error) {
					return console.log(error);
				}
				const result2 = result;
				query = 'SELECT * FROM illegal WHERE world = ?';
				database.query(query, world, (error, result) => {
					if (error) {
						return console.log(error);
					}
					let total = 0; // 当前总违规行为计数
					let earliestTime; // 最早执行递减的次数的执行时间
					let earliestCount;  // 最早执行递减的次数
					let j; // 定位当前数组中最早执行递减的次数在数组中的索引
					for (let i = 0; i < result.length; i++) {
						total += result[i].count; // 遍历数组中的计数并获取总违规行为计数
						if (earliestTime == undefined || earliestTime > result[i].time) {
							// 遍历数字找到最早执行递减的次数的时间、次数以及索引
							earliestTime = result[i].time;
							earliestCount = result[i].count;
							j = i;
						}
					}
					let tempTotal = total; // 临时声明的中间数
					let totalMinus = 0; // 记录需要递减多少次数才能恢复正常扩散
					while (tempTotal >= 3) {
						tempTotal -= earliestCount; // 记录每一次递减后所剩余的总次数
						totalMinus += earliestCount; // 记录一共递减了多少次数
						if (tempTotal < 3) break; // 如果递减后已经达到正常扩散范围，则停止计算
						result.splice(j, 1); // 将数组中剩余数据中最早执行递减的次数移除，并继续找次早的次数
						earliestTime = undefined; // 初始化变量
						earliestCount = undefined;
						// 以下如上，找到数组中剩余数据中最早执行递减的次数
						for (let i = 0; i < result.length; i++) {
							if (earliestTime == undefined || earliestTime > result[i].time) {
								earliestTime = result[i].time;
								earliestCount = result[i].count;
								j = i;
							}
						}
					}
					const result3 = { currentTotal: total, targetTotal: totalMinus, time: earliestTime };
					query = 'SELECT id, nickname, content, time FROM note WHERE world = ? ORDER BY time DESC LIMIT 10';
					database.query(query, world, (error, result) => {
						if (error) {
							return console.log(error);
						}
						const result4 = result;
						query = 'SELECT title, begin, end FROM countdown WHERE world = ? OR world = ? ORDER BY id DESC LIMIT 1';
						database.query(query, [world, 'ALL'], (error, result) => {
							if (error) {
								return console.log(error);
							}
							const result5 = result[0];
							socket.emit('rfs', {
								eliteData: result1,
								eliteStandard: result2,
								illegal: result3,
								note: result4,
								countdown: result5
							});
						})
					})
				})
			})
		});
	});

	socket.on('kill', target => {
		let query = 'SELECT name, death, maint_reboot FROM s_data WHERE id = ?';
		database.query(query, target.id, (error, result) => {
			if (error) {
				return console.log(error);
			}
			const name = result[0].name;
			const death = result[0].death;
			const maint_reboot = result[0].maint_reboot;
			query = 'SELECT regular_min, maint_min FROM s_standard WHERE name = ?';
			database.query(query, name, (error, result) => {
				if (error) {
					return console.log(error);
				}
				let min_respawn;
				if (new Date(target.time).valueOf() != new Date(maint_reboot).valueOf()) {
					min_respawn = result[0].regular_min * 60 * 60 * 1000;
				} else {
					min_respawn = result[0].maint_min * 60 * 60 * 1000;
				}
				let respawn = new Date(target.time).valueOf() + min_respawn;
				respawn = new Date(respawn);
				query = 'UPDATE s_data SET death = ?, death_before = ?, respawn = ?, loss = ?, uploader = ? WHERE id = ?';
				database.query(query, [target.time, death, respawn, 0, nickname, target.id], (error, result) => {
					if (error) {
						return console.log(error);
					}
					io.emit('update');
					query = 'SELECT id, level, instance, zone, name FROM s_data WHERE id = ?'
					database.query(query, target.id, (error, result) => {
						if (error) {
							return console.log(error);
						}
						if (result[0].instance == 0) {
							log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 上传了 ' + result[0].zone + '：' + result[0].level + '级 ' + result[0].name + '(ID: ' + result[0].id + ') 的击杀情报：' + dateFunc.tsToDateTimeStringEntire(new Date(target.time).valueOf()) + '。';
						} else {
							log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 上传了 ' + result[0].zone + '(' + result[0].instance + '线)：' + result[0].level + '级 ' + result[0].name + '(ID: ' + result[0].id + ') 的击杀情报：' + dateFunc.tsToDateTimeStringEntire(new Date(target.time).valueOf()) + '。';
						}
						console.log(log);
						fs.appendFile(path.join(`./log/${world}/elimination/`, 'EliminationLog_' + new Date().getFullYear().toString() + '_' + (new Date().getMonth() + 1).toString() + '.txt'), '\n' + log, err => {
							if (err) {
								console.log(err);
							}
						});
					});
				});
			});
		});
	});

	socket.on('loss', id => {
		let query = 'SELECT loss FROM s_data WHERE id = ?';
		database.query(query, id, (error, result) => {
			if (error) {
				return console.log(error);
			}
			let loss;
			if (result[0].loss == 0) {
				loss = 1;
			} else {
				loss = 0;
			}
			query = 'UPDATE s_data SET loss = ? WHERE id = ?';
			database.query(query, [loss, id], (error, result) => {
				if (error) {
					return console.log(error);
				}
				io.emit('update');
				query = 'SELECT id, level, instance, zone, name FROM s_data WHERE id = ?'
				database.query(query, id, (error, result) => {
					if (error) {
						return console.log(error);
					}
					if (loss > 0) {
						loss = '走失';
					} else {
						loss = '找回';
					}
					if (result[0].instance == 0) {
						log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 将 ' + result[0].zone + '：' + result[0].level + '级 ' + result[0].name + '(ID: ' + result[0].id + ') 的走失情报调整为 ' + loss + '。';
					} else {
						log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 将 ' + result[0].zone + '(' + result[0].instance + '线)：' + result[0].level + '级 ' + result[0].name + '(ID: ' + result[0].id + ') 的走失情报调整为 ' + loss + '。';
					}
					console.log(log);
					fs.appendFile(path.join(`./log/${world}/loss/`, 'LossLog_' + new Date().getFullYear().toString() + '_' + (new Date().getMonth() + 1).toString() + '.txt'), '\n' + log, err => {
						if (err) {
							console.log(err);
						}
					});
				})
			})
		})
	})

	socket.on('cancel', id => {
		let query = 'SELECT name, death_before, maint_reboot FROM s_data WHERE id = ?';
		database.query(query, id, (error, result) => {
			if (error) {
				return console.log(error);
			}
			const name = result[0].name;
			const before = result[0].death_before;
			const maint_reboot = result[0].maint_reboot;
			query = 'SELECT regular_min, maint_min FROM s_standard WHERE name = ?';
			database.query(query, name, (error, result) => {
				if (error) {
					return console.log(error);
				}
				let min_respawn;
				if (new Date(before).valueOf() != new Date(maint_reboot).valueOf()) {
					min_respawn = result[0].regular_min * 60 * 60 * 1000;
				} else {
					min_respawn = result[0].maint_min * 60 * 60 * 1000;
				}
				let respawn = new Date(before).valueOf() + min_respawn;
				respawn = new Date(respawn);
				query = 'UPDATE s_data SET death = ?, respawn = ?, loss = ?, uploader = ? WHERE id = ?';
				database.query(query, [before, respawn, 0, nickname, id], (error, result) => {
					if (error) {
						return console.log(error);
					}
					io.emit('update');
					query = 'SELECT id, level, instance, zone, name FROM s_data WHERE id = ?';
					database.query(query, id, (error, result) => {
						if (error) {
							return console.log(error);
						}
						if (result[0].instance == 0) {
							log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 将 ' + result[0].zone + '：' + result[0].level + '级 ' + result[0].name + '(ID: ' + result[0].id + ') 的击杀情报回溯至 ' + dateFunc.tsToDateTimeStringEntire(before) + '。';
						} else {
							log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 将 ' + result[0].zone + '(' + result[0].instance + '线)：' + result[0].level + '级 ' + result[0].name + '(ID: ' + result[0].id + ') 的击杀情报回溯至 ' + dateFunc.tsToDateTimeStringEntire(before) + '。';
						}
						console.log(log);
						fs.appendFile(path.join(`./log/${world}/elimination/`, 'EliminationLog_' + new Date().getFullYear().toString() + '_' + (new Date().getMonth() + 1).toString() + '.txt'), '\n' + log, err => {
							if (err) {
								console.log(err);
							}
						});
					});
				});
			})
		})
	})

	socket.on('illegal', number => {
		let query = 'SELECT sum(count) AS total FROM illegal WHERE world = ?';
		database.query(query, world, (error, result) => {
			if (error) {
				return console.log(error);
			}
			if (result[0].total + number > 9) {
				log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 尝试提交新的违规行为计数 ' + number + ' 次，但由于总次数大于 9 次而被驳回。';
				return console.log(log);
			}
			query = 'INSERT INTO illegal SET ?';
			const insert = { world: world, count: number, uploader: nickname };
			database.query(query, insert, (error, result) => {
				if (error) {
					return console.log(error);
				}
				io.emit('update');
				query = 'SELECT sum(count) AS total FROM illegal WHERE world = ?';
				database.query(query, world, (error, result) => {
					if (error) {
						return console.log(error);
					}
					log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 提交了新的违规行为计数 ' + number + ' 次，目前已累计 ' + result[0].total + ' 次。';
					console.log(log);
					fs.appendFile(path.join(`./log/${world}/illegal/`, 'IllegalLog_' + new Date().getFullYear().toString() + '.txt'), '\n' + log, err => {
						if (err) {
							console.log(err);
						}
					});
				})
			})
		})
	})

	socket.on('note', content => {
		if (content.length > 100) {
			return console.log(`[${dateFunc.nowDateTimeStringEntire()}] ${nickname}@${world}(${username}) 提交的新留言字数超过上限，已被驳回。`)
		}
		let query = 'INSERT INTO note SET ?';
		let insert = { username: username, nickname: nickname, world: world, content: content };
		database.query(query, insert, (error, result) => {
			if (error) {
				return console.log(error);
			}
			io.emit('update');
			log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 提交了新的留言："' + content + '"。';
			console.log(log);
			fs.appendFile(path.join(`./log/${world}/note/`, 'NoteLog_' + new Date().getFullYear().toString() + '_' + (new Date().getMonth() + 1).toString() + '.txt'), '\n' + log, err => {
				if (err) {
					console.log(err);
				}
			});
		})
	})

	socket.on('noteDelete', id => {
		let query = 'SELECT username, nickname, content FROM note WHERE id = ?';
		database.query(query, id, (error, result) => {
			if (error) {
				return console.log(error);
			} else if (result.length == 0) {
				return;
			}
			const uploader = `${result[0].nickname}(${result[0].username})`;
			const content = result[0].content;
			query = 'DELETE FROM note WHERE id = ?';
			database.query(query, id, (error, result) => {
				if (error) {
					return console.log(error);
				}
				io.emit('update');
				log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 删除了 ' + uploader + ' 的留言："' + content + '"。';
				console.log(log);
				fs.appendFile(path.join(`./log/${world}/note/`, 'NoteLog_' + new Date().getFullYear().toString() + '_' + (new Date().getMonth() + 1).toString() + '.txt'), '\n' + log, err => {
					if (err) {
						console.log(err);
					}
				});
			})
		})
	})

	socket.on('location', (ObjectId, location, locationId) => {
		if (locationId != undefined) {
			location[locationId].time = new Date().valueOf();
			location[locationId].uploader = nickname;
		}
		let result = '';
		for (let i = 0; i < location.length; i++) {
			result += `${location[i].id},`;
			result += `${location[i].x},`;
			result += `${location[i].y},`;
			result += `${location[i].top},`;
			result += `${location[i].left},`;
			result += `${location[i].status},`;
			result += `${new Date(location[i].time).valueOf()},`;
			result += `${location[i].uploader}`;
			if (i != location.length - 1) result += ';';
		}
		let query = 'UPDATE s_data SET location = ? WHERE world = ? AND id = ?';
		database.query(query, [result, world, ObjectId], (error, result) => {
			if (error) {
				return console.log(error);
			}
			io.emit('update');
		});
	})
});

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