const path = require('path');
const database = require('../database/master');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');

const dateFunc = require('../function/date');

module.exports.authorization = (req, res) => {
	// 将从 A.C.T. 获取的数据导入到变量中
	const data = req.body;
	// 检查是否含有账号和密码
	if (!data.username || data.username == '' || !data.password || data.password == '') {
		return res.send('ColdLemonTea 99:E:  您似乎忘记填写账号或密码了_(:з」∠)_？:');
	}
	// 将数据对象分割成单个的变量
	const username = data.username;
	const password = data.password;
	// 验证账号有效性
	let query = 'SELECT password, nickname, world, ban FROM user WHERE username = ?';
	database.query(query, username, (error, result) => {
		if (error) {
			return console.log(error);
		} else if (result.length == 0) {
			return res.send('ColdLemonTea 99:E:  您的账号不存在或密码不正确，请核实_(:з」∠)_。:');
		}
		const varify = bcrypt.compareSync(password, result[0].password);
		const varifyUnencrypt = password == result[0].password;
		if (!varify && !varifyUnencrypt) {
			return res.send('ColdLemonTea 99:E:  您的账号不存在或密码不正确，请核实_(:з」∠)_。:');
		} else if (result[0].ban == 'TRUE') {
			return res.send('ColdLemonTea 99:E:  您的账号已被停用_(:з」∠)_。:');
		}
		res.send(`ColdLemonTea 99:E:  身份认证成功，祝狩猎愉快─=≡Σ(((つ•̀ω•́)つ！:`);
	});
}

module.exports.reportDiscovery = (req, res) => {
	// 将从 A.C.T. 获取的数据导入到变量中
	const data = req.body;
	let date = new Date();
	// 检查是否含有账号和密码
	if (!data.username || data.username == '' || !data.password || data.password == '') return;
	// 将数据对象分割成单个的变量
	const username = data.username;
	const password = data.password;
	// 检查是否含有所有数据
	if (!data.playerId || data.playerId == '' || !data.player || data.player == '' || !data.homeWorld || data.homeWorld == '' || !data.currentWorld || data.currentWorld == '' || !data.zone || data.zone == '' || !data.targetId || data.targetId == '' || !data.target || data.target == '') return;
	// 验证账号有效性
	let query = 'SELECT password, nickname, world, ban FROM user WHERE username = ?';
	database.query(query, username, (error, result) => {
		if (error) {
			return console.log(error);
		} else if (result.length == 0) {
			return res.send('ColdLemonTea 99:E:  狩猎时钟提醒您，请尽快补全您的账号和密码，以免影响到触发器的正常使用哦|ू･ω･` )！:');
		}
		const varify = bcrypt.compareSync(password, result[0].password);
		const varifyUnencrypt = password == result[0].password;
		if (!varify && !varifyUnencrypt) {
			return res.send('ColdLemonTea 99:E:  狩猎时钟提醒您，请尽快补全您的账号和密码，以免影响到触发器的正常使用哦|ू･ω･` )！:');
		} else if (result[0].ban == 'TRUE') {
			return res.send('ColdLemonTea 99:E:  狩猎时钟提醒您，请尽快补全您的账号和密码，以免影响到触发器的正常使用哦|ू･ω･` )！:');
		}
		// 账号有效性验证通过，并且检测到所有数据均存在，储存上传者信息
		const nickname = result[0].nickname;
		const world = result[0].world;
		// 将数据对象分割成单个的变量
		const playerId = data.playerId;
		const player = data.player;
		const homeWorld = data.homeWorld;
		const currentWorld = data.currentWorld;
		const zone = data.zone;
		const instance = data.instance;
		const targetId = data.targetId;
		const target = data.target;
		// 验证玩家ID与目标ID有效性
		let playerReg = /^10[0-9A-Z]{6}$/;
		let targetReg = /^40[0-9A-Z]{6}$/;
		if (!playerReg.test(playerId) || !targetReg.test(targetId)) return;
		// 验证玩家名称与目标名称有效性
		playerReg = /^.{1,6}$/;
		targetReg = /^.{2,7}$/;
		if (!playerReg.test(player) || !targetReg.test(target)) return;
		// 验证服务器、地区与副本区有效性
		let worldReg = /^1[0-9]{3}$/;
		let zoneReg = /^.{2,8}$/;
		let instanceReg = /^[0-3]$/;
		if (!worldReg.test(homeWorld) || !worldReg.test(currentWorld) || !zoneReg.test(zone) || !instanceReg.test(instance)) return;
		// 获取服务器名称
		query = 'SELECT name_full FROM world WHERE id_dec = ?';
		database.query(query, currentWorld, (error, result) => {
			if (error) {
				return console.log(error);
			} else if (result.length == 0) {
				return;
			}
			const targetWorld = result[0].name_full;
			date = new Date(date.valueOf() - 3000);
			query = 'SELECT auto_discovery FROM s_data WHERE world = ? AND instance = ? AND zone = ? AND name = ?';
			database.query(query, [targetWorld, instance, zone, target], (error, result) => {
				if (error) {
					return console.log(error);
				} else if (result[0].auto_discovery_id != targetId) {
					query = 'UPDATE s_data SET auto_discovery_id = ?, auto_discovery = ?, auto_discovery_uploader = ? WHERE world = ? AND instance = ? AND zone = ? AND name = ?';
					database.query(query, [targetId, date, nickname, targetWorld, instance, zone, target], (error, result) => {
						if (error) {
							return console.log(error);
						} else if (result.affectedRows == 0) {
							return;
						}
						query = 'SELECT id, level FROM s_data WHERE world = ? AND instance = ? AND zone = ? AND name = ?'
						database.query(query, [targetWorld, instance, zone, target], (error, result) => {
							if (error) {
								return console.log(error);
							}
							let log;
							if (instance == 0) {
								log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 的A.C.T.自动上传了 ' + targetWorld + ' ' + zone + '：' + result[0].level + '级 ' + target + '(ID: ' + result[0].id + ') 的出现情报：' + dateFunc.tsToDateTimeStringEntire(date) + '。';
							} else {
								log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 的A.C.T.自动上传了 ' + targetWorld + ' ' + zone + '(' + instance + '线)：' + result[0].level + '级 ' + target + '(ID: ' + result[0].id + ') 的出现情报：' + dateFunc.tsToDateTimeStringEntire(date) + '。';
							}
							console.log(log);
							fs.appendFile(path.join(`./log/automatic/discovery/`, 'DiscoveryLog_' + new Date().getFullYear().toString() + '_' + (new Date().getMonth() + 1).toString() + '_' + new Date().getDate().toString() + '.txt'), '\n' + log, err => {
								if (err) {
									console.log(err);
								}
								res.end();
							});
						});
					});
				}
			});
		});
	});
}

module.exports.reportDeath = (req, res) => {
	// 将从 A.C.T. 获取的数据导入到变量中
	const data = req.body;
	let date = new Date();
	// 检查是否含有账号和密码
	if (!data.username || data.username == '' || !data.password || data.password == '') return;
	// 将数据对象分割成单个的变量
	const username = data.username;
	const password = data.password;
	// 检查是否含有所有数据
	if (!data.playerId || data.playerId == '' || !data.player || data.player == '' || !data.homeWorld || data.homeWorld == '' || !data.currentWorld || data.currentWorld == '' || !data.zone || data.zone == '' || !data.targetId || data.targetId == '' || !data.target || data.target == '') return;
	// 验证账号有效性
	let query = 'SELECT password, nickname, world, ban FROM user WHERE username = ?';
	database.query(query, username, (error, result) => {
		if (error) {
			return console.log(error);
		} else if (result.length == 0) {
			return res.send('ColdLemonTea 99:E:  狩猎时钟提醒您，请尽快补全您的账号和密码，以免影响到触发器的正常使用哦|ू･ω･` )！:');
		}
		const varify = bcrypt.compareSync(password, result[0].password);
		const varifyUnencrypt = password == result[0].password;
		if (!varify && !varifyUnencrypt) {
			return res.send('ColdLemonTea 99:E:  狩猎时钟提醒您，请尽快补全您的账号和密码，以免影响到触发器的正常使用哦|ू･ω･` )！:');
		} else if (result[0].ban == 'TRUE') {
			return res.send('ColdLemonTea 99:E:  狩猎时钟提醒您，请尽快补全您的账号和密码，以免影响到触发器的正常使用哦|ू･ω･` )！:');
		}
		// 账号有效性验证通过，并且检测到所有数据均存在，储存上传者信息
		const nickname = result[0].nickname;
		const world = result[0].world;
		// 将数据对象分割成单个的变量
		const playerId = data.playerId;
		const player = data.player;
		const homeWorld = data.homeWorld;
		const currentWorld = data.currentWorld;
		const zone = data.zone;
		const instance = data.instance;
		const targetId = data.targetId;
		const target = data.target;
		// 验证玩家ID与目标ID有效性
		let playerReg = /^10[0-9A-Z]{6}$/;
		let targetReg = /^40[0-9A-Z]{6}$/;
		if (!playerReg.test(playerId) || !targetReg.test(targetId)) return;
		// 验证玩家名称与目标名称有效性
		playerReg = /^.{1,6}$/;
		targetReg = /^.{2,7}$/;
		if (!playerReg.test(player) || !targetReg.test(target)) return;
		// 验证服务器、地区与副本区有效性
		let worldReg = /^1[0-9]{3}$/;
		let zoneReg = /^.{2,8}$/;
		let instanceReg = /^[0-3]$/;
		if (!worldReg.test(homeWorld) || !worldReg.test(currentWorld) || !zoneReg.test(zone) || !instanceReg.test(instance)) return;
		// 获取服务器名称
		query = 'SELECT name_full FROM world WHERE id_dec = ?';
		database.query(query, currentWorld, (error, result) => {
			if (error) {
				return console.log(error);
			} else if (result.length == 0) {
				return;
			}
			const targetWorld = result[0].name_full;
			query = 'SELECT regular_min, regular_max FROM s_standard WHERE name = ?';
			database.query(query, target, (error, result) => {
				if (error) {
					return console.log(error);
				} else if (result.length == 0) {
					return;
				}
				date = new Date(date.valueOf() - 1000);
				const respawn_min = new Date(date.valueOf() + result[0].regular_min * 60 * 60 * 1000);
				const respawn_max = new Date(date.valueOf() + result[0].regular_max * 60 * 60 * 1000);
				query = 'SELECT auto_death FROM s_data WHERE world = ? AND instance = ? AND zone = ? AND name = ?';
				database.query(query, [targetWorld, instance, zone, target], (error, result) => {
					if (error) {
						return console.log(error);
					} else if (result[0].auto_death_id != targetId) {
						query = 'UPDATE s_data SET auto_death_id = ?, auto_death = ?, auto_respawn_min = ?, auto_respawn_max = ?, auto_death_uploader = ? WHERE world = ? AND instance = ? AND zone = ? AND name = ?';
						database.query(query, [targetId, date, respawn_min, respawn_max, nickname, targetWorld, instance, zone, target], (error, result) => {
							if (error) {
								return console.log(error);
							} else if (result.affectedRows == 0) {
								return;
							}
							query = 'SELECT id, level FROM s_data WHERE world = ? AND instance = ? AND zone = ? AND name = ?'
							database.query(query, [targetWorld, instance, zone, target], (error, result) => {
								if (error) {
									return console.log(error);
								}
								let log;
								if (instance == 0) {
									log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 的A.C.T.自动上传了 ' + targetWorld + ' ' + zone + '：' + result[0].level + '级 ' + target + '(ID: ' + result[0].id + ') 的死亡情报：' + dateFunc.tsToDateTimeStringEntire(date) + '。';
								} else {
									log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 的A.C.T.自动上传了 ' + targetWorld + ' ' + zone + '(' + instance + '线)：' + result[0].level + '级 ' + target + '(ID: ' + result[0].id + ') 的死亡情报：' + dateFunc.tsToDateTimeStringEntire(date) + '。';
								}
								console.log(log);
								fs.appendFile(path.join(`./log/automatic/death/`, 'DeathLog_' + new Date().getFullYear().toString() + '_' + (new Date().getMonth() + 1).toString() + '_' + new Date().getDate().toString() + '.txt'), '\n' + log, err => {
									if (err) {
										console.log(err);
									}
									res.end();
								});
							});
						});
					}
				});
			});
		});
	});
}

module.exports.reportExtraordinary = (req, res) => {
	// 将从 A.C.T. 获取的数据导入到变量中
	const data = req.body;
	let date = new Date();
	console.log(data);
	console.log(`test 1 pass.`);
	// 检查是否含有账号和密码
	if (!data.username || data.username == '' || !data.password || data.password == '') return;
	// 将数据对象分割成单个的变量
	const username = data.username;
	const password = data.password;
	// 检查是否含有所有数据
	if (!data.playerId || data.playerId == '' || !data.player || data.player == '' || !data.homeWorld || data.homeWorld == '' || !data.currentWorld || data.currentWorld == '' || !data.zone || data.zone == '' || !data.targetId || data.targetId == '' || !data.target || data.target == '') return;
	console.log(`test 2 pass.`);
	// 验证账号有效性
	let query = 'SELECT password, nickname, world, ban FROM user WHERE username = ?';
	database.query(query, username, (error, result) => {
		if (error) {
			return console.log(error);
		} else if (result.length == 0) {
			return res.send('ColdLemonTea 99:E:  狩猎时钟提醒您，请尽快补全您的账号和密码，以免影响到触发器的正常使用哦|ू･ω･` )！:');
		}
		const varify = bcrypt.compareSync(password, result[0].password);
		const varifyUnencrypt = password == result[0].password;
		if (!varify && !varifyUnencrypt) {
			return res.send('ColdLemonTea 99:E:  狩猎时钟提醒您，请尽快补全您的账号和密码，以免影响到触发器的正常使用哦|ू･ω･` )！:');
		} else if (result[0].ban == 'TRUE') {
			return res.send('ColdLemonTea 99:E:  狩猎时钟提醒您，请尽快补全您的账号和密码，以免影响到触发器的正常使用哦|ू･ω･` )！:');
		}
		// 账号有效性验证通过，并且检测到所有数据均存在，储存上传者信息
		const nickname = result[0].nickname;
		const world = result[0].world;
		// 将数据对象分割成单个的变量
		const playerId = data.playerId;
		const player = data.player;
		const homeWorld = data.homeWorld;
		const currentWorld = data.currentWorld;
		const zone = data.zone;
		const instance = data.instance;
		const targetId = data.targetId;
		const target = data.target;
		// 验证玩家ID与目标ID有效性
		let playerReg = /^10[0-9A-Z]{6}$/;
		let targetReg = /^40[0-9A-Z]{6}$/;
		if (!playerReg.test(playerId) || !targetReg.test(targetId)) return;
		// 验证玩家名称与目标名称有效性
		playerReg = /^.{1,6}$/;
		targetReg = /^得到宽恕的叛乱|克尔$/;
		if (!playerReg.test(player) || !targetReg.test(target)) return;
		// 验证服务器、地区与副本区有效性
		let worldReg = /^1[0-9]{3}$/;
		let zoneReg = /^.{2,8}$/;
		let instanceReg = /^[0-3]$/;
		if (!worldReg.test(homeWorld) || !worldReg.test(currentWorld) || !zoneReg.test(zone) || !instanceReg.test(instance)) return;
		console.log(`test 3 pass.`);
		// 获取服务器名称
		query = 'SELECT name_full FROM world WHERE id_dec = ?';
		database.query(query, currentWorld, (error, result) => {
			if (error) {
				return console.log(error);
			} else if (result.length == 0) {
				return;
			}
			const targetWorld = result[0].name_full;
			let version, level;
			switch (target) {
				case '得到宽恕的叛乱': version = '5.0'; level = 80; break;
				case '克尔': version = '6.0'; level = 90; break;
				default: return;
			}
			date = new Date(date.valueOf() - 3000);
			query = 'SELECT id FROM extraordinary WHERE id = ?';
			database.query(query, targetId, (error, result) => {
				if (error) {
					return console.log(error);
				} else if (result.length == 0) {
					query = 'INSERT INTO extraordinary SET ?';
					const insert = { id: targetId, world: targetWorld, version: version, level: level, instance: instance, zone: zone, name: target, time: date, uploader: nickname };
					database.query(query, insert, (error, result) => {
						if (error) {
							return console.log(error);
						} else if (result.affectedRows == 0) {
							return;
						}
						let log;
						if (instance == 0) {
							log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 的A.C.T.自动上传了 ' + targetWorld + ' ' + zone + '：' + level + '级 ' + target + '(ID: ' + targetId + ') 的出现情报：' + dateFunc.tsToDateTimeStringEntire(date) + '。';
						} else {
							log = '[' + dateFunc.nowDateTimeStringEntire() + '] ' + nickname + '@' + world + '(' + username + ') 的A.C.T.自动上传了 ' + targetWorld + ' ' + zone + '(' + instance + '线)：' + level + '级 ' + target + '(ID: ' + targetId + ') 的出现情报：' + dateFunc.tsToDateTimeStringEntire(date) + '。';
						}
						console.log(log);
						fs.appendFile(path.join(`./log/automatic/extraordinary/`, 'ExtraordinaryLog_' + new Date().getFullYear().toString() + '_' + (new Date().getMonth() + 1).toString() + '.txt'), '\n' + log, err => {
							if (err) {
								console.log(err);
							}
							res.end();
						});
					});
				}
			});
		});
	});
}

module.exports.queryExtraordinaryProb = (req, res) => {
	// 将从 A.C.T. 获取的数据导入到变量中
	const data = req.body;
	if (!data.username || data.username == '' || !data.password || data.password == '') {
		return res.send('ColdLemonTea 99:E:  您似乎忘记填写账号或密码了_(:з」∠)_？:');
	}
	// 将数据对象分割成单个的变量
	const username = data.username;
	const password = data.password;
	// 验证账号有效性
	let query = 'SELECT password, nickname, world, ban FROM user WHERE username = ?';
	database.query(query, username, (error, result) => {
		if (error) {
			return console.log(error);
		} else if (result.length == 0) {
			return res.send('ColdLemonTea 99:E:  您的账号不存在或密码不正确，请核实_(:з」∠)_。:');
		}
		const varify = bcrypt.compareSync(password, result[0].password);
		const varifyUnencrypt = password == result[0].password;
		if (!varify && !varifyUnencrypt) {
			return res.send('ColdLemonTea 99:E:  您的账号不存在或密码不正确，请核实_(:з」∠)_。:');
		} else if (result[0].ban == 'TRUE') {
			return res.send('ColdLemonTea 99:E:  您的账号已被停用_(:з」∠)_。:');
		}
		query = 'SELECT world FROM extraordinary';
		database.query(query, (error, result) => {
			if (error) {
				return console.log(error);
			}
			let zszq = 0, yx = 0, jyzy = 0, mdn = 0, hmcw = 0, rfhw = 0, hpy = 0;
			for (let i = 0; i < result.length; i++) {
				switch (result[i].world) {
					case '紫水栈桥': zszq++; break;
					case '延夏': yx++; break;
					case '静语庄园': jyzy++; break;
					case '摩杜纳': mdn++; break;
					case '海猫茶屋': hmcw++; break;
					case '柔风海湾': rfhw++; break;
					case '琥珀原': hpy++; break;
					default: return;
				}
			}
			res.send(`ColdLemonTea 99:E:[查询结果] 各服SS次数如下：紫水栈桥${zszq}，延夏${yx}，静语庄园${jyzy}，摩杜纳${mdn}，海猫茶屋${hmcw}，柔风海湾${rfhw}，琥珀原${hpy}。统计结束。:`);
		});
	});
}