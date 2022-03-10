const path = require('path');
const database = require('../database/master');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');

const dateFunc = require('../function/date');

module.exports.register = (req, res) => {
	// 将获取的用户注册数据导入变量 data。
	let data = req.body;
	// 检查注册表内是否有空数据。
	if (!data.username) {
		return res.response('用户名不可为空！');
	} else if (!data.password) {
		return res.response('密码不可为空！');
	} else if (!data.passwordRepeat) {
		return res.response('确认密码不可为空！');
	} else if (!data.authentication) {
		return res.response('认证码不可为空！');
	}
	// 检查用户名是否已被注册。
	let query = 'SELECT * FROM user WHERE username = ?';
	database.query(query, data.username, (error, result) => {
		if (error) {
			return res.response(error);
		} else if (result.length > 0) {
			return res.response('该用户名已被注册。');
		} else if (!/^[a-zA-Z][0-9a-zA-Z]{3,15}$/.test(data.username)) {
			return res.response('用户名格式不正确。');
		} else if (!/^[0-9a-zA-Z\x21-\x2f\x3a-\x40\x5b-\x60\x7B-\x7F]{6,20}$/.test(data.password)) {
			return res.response('密码格式不正确。');
		} else if (data.password !== data.passwordRepeat) {
			return res.response('两次输入的密码不一致。');
		}
		query = 'SELECT nickname, gender, world FROM authentication WHERE code = ?';
		database.query(query, data.authentication, (error, result) => {
			if (error) {
				return res.response(error);
			} else if (result.length == 0) {
				return res.response('该认证码不存在。');
			}
			data['nickname'] = result[0].nickname;
			data['gender'] = result[0].gender;
			data['world'] = result[0].world;
			query = 'DELETE FROM authentication WHERE code = ?';
			database.query(query, data.authentication, (error, result) => {
				if (error) {
					return res.response(error);
				}
				// 对密码进行哈希加盐处理。
				data.password = bcrypt.hashSync(data.password);
				// 向数据库中插入用户数据。
				query = 'INSERT INTO user SET ?';
				const insert = { id: data.username, username: data.username, password: data.password, nickname: data.nickname, gender: data.gender, world: data.world, permission: '0', ban: 'FALSE', last_ip: req.ip };
				database.query(query, insert, (error, result) => {
					if (error) {
						return res.response(error);
					} else if (result.affectedRows !== 1) {
						return res.response('注册失败，请联系技术人员！');
					}
					const log = '[' + dateFunc.nowDateTimeStringEntire() + '] 新用户 ' + data.nickname + '@' + data.world + '(' + data.username + ') IP' + req.ip + ' 注册了！';
					console.log(log);
					fs.appendFile(path.join(`./log/${data.world}/register/`, 'RegisterLog.txt'), '\n' + log, err => {
						if (err) {
							console.log(err);
						}
					});
					res.send({
						message: '认证通过，注册成功！\n欢迎加入' + data.world + '触发组，' + data.nickname + data.gender + '！',
						status: true
					});
				});
			});
		});
	});
};

module.exports.logIn = (req, res) => {
	// 将获取的用户注册数据导入变量 data。
	let data = req.body;
	// 检查登录表内是否有空数据。
	if (!data.username) {
		return res.response('账号不存在或密码不正确_(:з」∠)_'); // 用户名不可为空！
	} else if (!data.password) {
		return res.response('账号不存在或密码不正确_(:з」∠)_'); // 密码不可为空！
	}
	let query = 'SELECT * FROM user WHERE username = ?';
	database.query(query, data.username, (error, result) => {
		if (error) {
			return res.response(error);
		} else if (result.length == 0) {
			return res.response('账号不存在或密码不正确_(:з」∠)_'); // 用户名不存在。
		}
		const compare = bcrypt.compareSync(data.password, result[0].password)
		const comparePlain = data.password == result[0].password;
		if (!compare && !comparePlain) {
			return res.response('账号不存在或密码不正确_(:з」∠)_'); // 密码错误。
		} else if (result[0].ban == 'TRUE') {
			return res.response('该账号已被封禁。');
		}
		// const obj = {'id': result[0].username};
		// const token = jwt.sign(obj, 'CoinaqrsSecretKey');
		// req.session.token = token;
		req.session.expire = new Date().valueOf() + 7 * 24 * 60 * 60 * 1000;
		req.session.username = result[0].username;
		req.session.nickname = result[0].nickname;
		req.session.gender = result[0].gender;
		req.session.world = result[0].world;
		query = 'SELECT datacenter FROM world WHERE name_full = ?';
		database.query(query, result[0].world, (error, result) => {
			if (error) {
				return console.log(error);
			}
			req.session.datacenter = result[0].datacenter;
			const log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + req.session.nickname + '@' + req.session.world + '(' + req.session.username + ') IP' + req.ip + ' 登录了网站。';
			console.log(log);
			fs.appendFile(path.join(`./log/${req.session.world}/login/`, 'LoginLog_' + new Date().getFullYear().toString() + '_' + (new Date().getMonth() + 1).toString() + '_' + new Date().getDate().toString() + '.txt'), '\n' + log, err => {
				if (err) {
					console.log(err);
				}
			});
			res.send({
				message: '欢迎回来，' + req.session.nickname + req.session.gender + '。',
				status: true
			});
		})
	});
};

module.exports.logOut = (req, res) => {
	console.log('[' + dateFunc.nowDateTimeStringEntire() + '] ' + req.session.nickname + '@' + req.session.world + '(' + req.session.username + ') IP' + req.ip + ' 退出了网站。');
	req.session.destroy(err => {
		if (err) {
			return console.log(err);
		}
		res.redirect('/');
	});
}