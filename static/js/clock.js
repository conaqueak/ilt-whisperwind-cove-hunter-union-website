function erozeaDate() {
	const data = new Date();
	this.month = Math.ceil(data.valueOf() / 1000 / 175 / 24 / 32 % 12);
	this.date = Math.ceil(data.valueOf() / 1000 / 175 / 24 % 32);
	this.hour = Math.trunc(data.valueOf() / 1000 / 175 % 24);
	this.minute = Math.trunc(data.valueOf() / 1000 / 175 * 60 % 60);
}

setInterval(() => {
	let realHour = new Date().getHours();
	let realMinute = new Date().getMinutes();
	let erozeaHour = new erozeaDate().hour;
	let erozeaMinute = new erozeaDate().minute;
	let month = new erozeaDate().month;
	let date = new erozeaDate().date;
	let moonphase;
	if (date <= 4) moonphase = "新月期";
	else if (date >= 17 && date <= 20) moonphase = "满月期";
	else moonphase = "过渡期";
	document.getElementById("erozeaMoonphase").innerHTML = moonphase;
	if (realHour < 10) realHour = `0${realHour}`;
	if (realMinute < 10) realMinute = `0${realMinute}`;
	if (erozeaHour < 10) erozeaHour = `0${erozeaHour}`;
	if (erozeaMinute < 10) erozeaMinute = `0${erozeaMinute}`;
	if (month < 10) month = `0${month}`;
	if (date < 10) date = `0${date}`;
	document.getElementById("localTime").innerHTML = `${realHour}:${realMinute}`;
	document.getElementById("erozeaTime").innerHTML = `${erozeaHour}:${erozeaMinute}`;
	document.getElementById("erozeaDate").innerHTML = `${month}月${date}日`;
}, 500);

let getCookie = document.cookie.split(';');
let cookie = '{';
for (let i = 0; i < getCookie.length; i++) {
	cookie += `"${getCookie[i].trim().slice(0, getCookie[i].indexOf('='))}": `;
	if (i != getCookie.length - 1) {
		cookie += `"${getCookie[i].trim().slice(getCookie[i].indexOf('=') + 1)}", `;
	} else {
		cookie += `"${getCookie[i].trim().slice(getCookie[i].indexOf('=') + 1)}"`;
	}
}
cookie += '}';
cookie = JSON.parse(cookie);

let socket = io();

// 按钮组逻辑
// 提交情报监听
function reportKill(id, name, instance, respawn) {
	if (new Date().valueOf() < new Date(respawn).valueOf()) return;
	if (instance !== '0') {
		instance = `(${instance}线)`;
	} else {
		instance = '';
	}
	const date = new Date();
	let hour = date.getHours();
	let minute = date.getMinutes();
	let second = date.getSeconds();
	if (hour < 10) hour = '0' + hour;
	if (minute < 10) minute = '0' + minute;
	if (second < 10) second = '0' + second;
	const now = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate() + ' ' + hour + ':' + minute + ':' + second;
	let set = window.prompt('您正在提交 ' + name + instance + ' 的击杀情报（年-月-日 时:分:秒）：\n[ 以下的默认时间为当前时间 ]', now);
	if (set) {
		let time = new Date(set);
		hour = time.getHours();
		minute = time.getMinutes();
		second = time.getSeconds();
		if (hour < 10) hour = '0' + hour;
		if (minute < 10) minute = '0' + minute;
		if (second < 10) second = '0' + second;
		let time_text;
		let confirm;
		if (!isNaN(time)) {
			time_text = time.getFullYear() + '年' + (time.getMonth() + 1) + '月' + time.getDate() + '日 ' + hour + ':' + minute + ':' + second;
			confirm = window.confirm('确定提交 ' + name + instance + ' ' + time_text + ' 的击杀情报吗？');
		} else {
			window.alert('无法识别您输入的时间，请确认填写的时间格式后再提交哦(●´З｀●)！');
		}
		if (confirm) {
			time = new Date(time.valueOf() + 8 * 60 * 60 * 1000);
			let year = time.getUTCFullYear();
			let month = time.getUTCMonth() + 1;
			let date = time.getUTCDate();
			hour = time.getUTCHours();
			minute = time.getUTCMinutes();
			second = time.getUTCSeconds();
			if (hour < 10) hour = '0' + hour;
			if (minute < 10) minute = '0' + minute;
			if (second < 10) second = '0' + second;
			time = year + '-' + month + '-' + date + ' ' + hour + ':' + minute + ':' + second;
			socket.emit('kill', { 'id': id, 'name': name, 'time': time });
			window.alert('已为您提交 ' + name + instance + ' 击杀情报！');
		}
	}
}

// 提交推测监听
function reportSpeculate(id, name, instance, respawn) {
	if (new Date().valueOf() < new Date(respawn).valueOf()) return;
	if (instance !== '0') {
		instance = `(${instance}线)`;
	} else {
		instance = '';
	}
	const date = new Date(respawn);
	let hour = date.getHours();
	let minute = date.getMinutes();
	let second = date.getSeconds();
	if (hour < 10) hour = '0' + hour;
	if (minute < 10) minute = '0' + minute;
	if (second < 10) second = '0' + second;
	const now = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate() + ' ' + hour + ':' + minute + ':' + second;
	let set = window.prompt('您正在提交 ' + name + instance + ' 的推测击杀情报（年-月-日 时:分:秒）：\n' + '[ 以下的默认时间为 ' + name + ' 进入触发期的时间 ]', now);
	if (set) {
		let time = new Date(set);
		hour = time.getHours();
		minute = time.getMinutes();
		second = time.getSeconds();
		if (hour < 10) hour = '0' + hour;
		if (minute < 10) minute = '0' + minute;
		if (second < 10) second = '0' + second;
		let time_text;
		let confirm;
		if (!isNaN(time)) {
			time_text = time.getFullYear() + '年' + (time.getMonth() + 1) + '月' + time.getDate() + '日 ' + hour + ':' + minute + ':' + second;
			confirm = window.confirm('确定提交 ' + name + instance + ' ' + time_text + ' 的推测击杀情报吗？');
		} else {
			window.alert('无法识别您输入的时间，请确认填写的时间格式后再提交哦(●´З｀●)！');
		}
		if (confirm) {
			time = new Date(time.valueOf() + 8 * 60 * 60 * 1000);
			let year = time.getUTCFullYear();
			let month = time.getUTCMonth() + 1;
			let date = time.getUTCDate();
			hour = time.getUTCHours();
			minute = time.getUTCMinutes();
			second = time.getUTCSeconds();
			if (hour < 10) hour = '0' + hour;
			if (minute < 10) minute = '0' + minute;
			if (second < 10) second = '0' + second;
			time = year + '-' + month + '-' + date + ' ' + hour + ':' + minute + ':' + second;
			socket.emit('kill', { 'id': id, 'name': name, 'time': time });
			socket.emit('loss', id);
			window.alert('已为您提交 ' + name + instance + ' 推测击杀情报！');
		}
	}
}

// 提交走失监听
function reportLoss(id, name, instance, respawn, loss) {
	if (new Date().valueOf() < new Date(respawn).valueOf()) return;
	if (instance !== '0') {
		instance = `(${instance}线)`;
	} else {
		instance = '';
	}
	let message;
	if (loss == 0) {
		message = '确定要登记 ' + name + instance + ' 为疑似走失吗∑(っ°Д°;)っ！？';
	} else {
		message = '确定已经找回 ' + name + instance + ' 了吗(σﾟ∀ﾟ)σ？';
	}
	let confirm = window.confirm(message);
	if (confirm) {
		socket.emit('loss', id);
		window.alert('已为您更新 ' + name + instance + ' 的走失情报。');
	}
}

// 提交回溯监听
function reportCancel(id, name, instance, death, death_before) {
	if (death == death_before) return;
	if (instance !== '0') {
		instance = `(${instance}线)`;
	} else {
		instance = '';
	}
	let confirm = window.confirm('确定回溯 ' + name + instance + ' 的击杀情报吗|ू･ω･` )？');
	if (confirm) {
		socket.emit('cancel', id);
		window.alert('已为您回溯 ' + name + instance + ' 的击杀情报。');
	}
}

// 解析点位函数
function analyseLocationData(originData) {
	if (!originData) return;
	let array = originData.split(';');
	let result = new Array();
	for (let i = 0; i < array.length; i++) {
		let arrayElementArray = array[i].split(',');
		let object = '{';
		object += `"id": ${arrayElementArray[0]}, `;
		object += `"x": "${arrayElementArray[1]}", `;
		object += `"y": "${arrayElementArray[2]}", `;
		object += `"top": ${arrayElementArray[3]}, `;
		object += `"left": ${arrayElementArray[4]}, `;
		object += `"status": ${arrayElementArray[5]}, `;
		object += `"time": "${new Date(arrayElementArray[6] * 1)}", `;
		object += `"uploader": "${arrayElementArray[7]}"`;
		object += '}';
		object = JSON.parse(object);
		result.push(object);
	}
	return result;
}

let eliteData, eliteStandard, illegal, note, countdown;

window.onload = () => {

	function authValidCheck() {
		socket.emit('authValidCheck');
	}

	function requestNewData() {
		socket.emit('rfc');
	}

	requestNewData();

	socket.on('logoutExpired', () => {
		window.location.href = '/';
	})

	socket.on('logoutBanned', () => {
		const xhr = new XMLHttpRequest();
		xhr.open('get', '/logout');
		xhr.send();
		xhr.onreadystatechange = () => {
			if (xhr.readyState == 4 && xhr.status == 200) {
				window.location.href = '/';
			}
		};
	});

	socket.on('rfs', response => {
		eliteData = response.eliteData;
		eliteStandard = response.eliteStandard;
		illegal = response.illegal;
		note = response.note;
		countdown = response.countdown;
	});

	let sortLevel = [], sortCondition = [], sortPeriod = [], cookieSortMidArray = [], cookieSort = '';
	if (cookie.sort == undefined) {
		sortLevel = new Array('sort_level_90', 'sort_level_80', 'sort_level_70', 'sort_level_60', 'sort_level_50');
		for (let i = 0; i < sortLevel.length; i++) {
			cookieSortMidArray.push(sortLevel[i]);
			document.getElementById(sortLevel[i]).classList.add('selected');
		}
		sortCondition = new Array('sort_condition_regular', 'sort_condition_time', 'sort_condition_moonphase', 'sort_condition_weather');
		for (let i = 0; i < sortCondition.length; i++) {
			cookieSortMidArray.push(sortCondition[i]);
			document.getElementById(sortCondition[i]).classList.add('selected');
		}
		sortPeriod = new Array('sort_period_valid', 'sort_period_today', 'sort_period_tomorrow', 'sort_period_later');
		for (let i = 0; i < sortPeriod.length; i++) {
			cookieSortMidArray.push(sortPeriod[i]);
			document.getElementById(sortPeriod[i]).classList.add('selected');
		}
		for (let i = 0; i < cookieSortMidArray.length; i++) {
			if (i != cookieSortMidArray.length - 1) {
				cookieSort += `${cookieSortMidArray[i]},`;
			} else {
				cookieSort += `${cookieSortMidArray[i]}`;
			}
		}
		document.cookie = `sort=${cookieSort}; max-age=31536000;`;
		cookieSort = ''
	} else if (cookie.sort != '') {
		let cookieArraySort = cookie.sort.split(',');
		for (let i = 0; i < cookieArraySort.length; i++) {
			if (cookieArraySort[i].includes('sort_level')) {
				sortLevel.push(cookieArraySort[i]);
			} else if (cookieArraySort[i].includes('sort_condition')) {
				sortCondition.push(cookieArraySort[i]);
			} else {
				sortPeriod.push(cookieArraySort[i]);
			}
			document.getElementById(cookieArraySort[i]).classList.add('selected');
			cookieSortMidArray.push(cookieArraySort[i]);
			for (let i = 0; i < cookieSortMidArray.length; i++) {
				if (i != cookieSortMidArray.length - 1) {
					cookieSort += `${cookieSortMidArray[i]},`;
				} else {
					cookieSort += `${cookieSortMidArray[i]}`;
				}
			}
			document.cookie = `sort=${cookieSort}; max-age=31536000;`;
			cookieSort = ''
		}
	}
	let filtrateOptionsLevel = document.getElementById('sort_level').children;
	let filtrateOptionsCondition = document.getElementById('sort_condition').children;
	let filtrateOptionsPeriod = document.getElementById('sort_period').children;
	let filtrateOptionsSelectionLevel = document.getElementById('sort_selection_level').children;
	let filtrateOptionsSelectionCondition = document.getElementById('sort_selection_condition').children;
	let filtrateOptionsSelectionPeriod = document.getElementById('sort_selection_period').children;
	for (let i = 0; i < filtrateOptionsLevel.length; i++) {
		filtrateOptionsLevel[i].addEventListener('click', () => {
			// 为当前选项添加/删除选中状态
			filtrateOptionsLevel[i].classList.toggle('selected');
			// 收集id
			if (sortLevel.indexOf(filtrateOptionsLevel[i].getAttribute('id')) == -1) {
				sortLevel.push(filtrateOptionsLevel[i].getAttribute('id'));
				cookieSortMidArray.push(filtrateOptionsLevel[i].getAttribute('id'));
			} else {
				sortLevel.splice(sortLevel.indexOf(filtrateOptionsLevel[i].getAttribute('id')), 1);
				cookieSortMidArray.splice(cookieSortMidArray.indexOf(filtrateOptionsLevel[i].getAttribute('id')), 1);
			}
			for (let i = 0; i < cookieSortMidArray.length; i++) {
				if (i != cookieSortMidArray.length - 1) {
					cookieSort += `${cookieSortMidArray[i]},`;
				} else {
					cookieSort += `${cookieSortMidArray[i]}`;
				}
			}
			document.cookie = `sort=${cookieSort}; max-age=31536000;`;
			cookieSort = ''
			update();
		});
	}
	for (let i = 0; i < filtrateOptionsCondition.length; i++) {
		filtrateOptionsCondition[i].addEventListener('click', () => {
			// 为当前选项添加/删除选中状态
			filtrateOptionsCondition[i].classList.toggle('selected');
			// 收集id
			if (sortCondition.indexOf(filtrateOptionsCondition[i].getAttribute('id')) == -1) {
				sortCondition.push(filtrateOptionsCondition[i].getAttribute('id'));
				cookieSortMidArray.push(filtrateOptionsCondition[i].getAttribute('id'));
			} else {
				sortCondition.splice(sortCondition.indexOf(filtrateOptionsCondition[i].getAttribute('id')), 1);
				cookieSortMidArray.splice(cookieSortMidArray.indexOf(filtrateOptionsCondition[i].getAttribute('id')), 1);
			}
			for (let i = 0; i < cookieSortMidArray.length; i++) {
				if (i != cookieSortMidArray.length - 1) {
					cookieSort += `${cookieSortMidArray[i]},`;
				} else {
					cookieSort += `${cookieSortMidArray[i]}`;
				}
			}
			document.cookie = `sort=${cookieSort}; max-age=31536000;`;
			cookieSort = ''
			update();
		});
	}
	for (let i = 0; i < filtrateOptionsPeriod.length; i++) {
		filtrateOptionsPeriod[i].addEventListener('click', () => {
			// 为当前选项添加/删除选中状态
			filtrateOptionsPeriod[i].classList.toggle('selected');
			// 收集id
			if (sortPeriod.indexOf(filtrateOptionsPeriod[i].getAttribute('id')) == -1) {
				sortPeriod.push(filtrateOptionsPeriod[i].getAttribute('id'));
				cookieSortMidArray.push(filtrateOptionsPeriod[i].getAttribute('id'));
			} else {
				sortPeriod.splice(sortPeriod.indexOf(filtrateOptionsPeriod[i].getAttribute('id')), 1);
				cookieSortMidArray.splice(cookieSortMidArray.indexOf(filtrateOptionsPeriod[i].getAttribute('id')), 1);
			}
			for (let i = 0; i < cookieSortMidArray.length; i++) {
				if (i != cookieSortMidArray.length - 1) {
					cookieSort += `${cookieSortMidArray[i]},`;
				} else {
					cookieSort += `${cookieSortMidArray[i]}`;
				}
			}
			document.cookie = `sort=${cookieSort}; max-age=31536000;`;
			cookieSort = ''
			update();
		});
	}
	for (let i = 0; i < filtrateOptionsSelectionLevel.length; i++) {
		const selectionId = filtrateOptionsSelectionLevel[i].getAttribute('id');
		if (selectionId == 'sort_selection_level_all') {
			filtrateOptionsSelectionLevel[i].addEventListener('click', () => {
				sortLevel = new Array('sort_level_90', 'sort_level_80', 'sort_level_70', 'sort_level_60', 'sort_level_50');
				for (let j = 0; j < sortLevel.length; j++) {
					if (cookieSortMidArray.includes(sortLevel[j])) continue;
					cookieSortMidArray.push(sortLevel[j]);
					document.getElementById(sortLevel[j]).classList.add('selected');
				}
				for (let j = 0; j < cookieSortMidArray.length; j++) {
					if (j != cookieSortMidArray.length - 1) {
						cookieSort += `${cookieSortMidArray[j]},`;
					} else {
						cookieSort += `${cookieSortMidArray[j]}`;
					}
				}
				document.cookie = `sort=${cookieSort}; max-age=31536000;`;
				cookieSort = '';
				update();
			});
		} else {
			filtrateOptionsSelectionLevel[i].addEventListener('click', () => {
				for (let j = 0; j < sortLevel.length; j++) {
					if (!cookieSortMidArray.includes(sortLevel[j])) continue;
					cookieSortMidArray.splice(cookieSortMidArray.indexOf(sortLevel[j]), 1);
					document.getElementById(sortLevel[j]).classList.remove('selected');
				}
				sortLevel = new Array();
				for (let j = 0; j < cookieSortMidArray.length; j++) {
					if (j != cookieSortMidArray.length - 1) {
						cookieSort += `${cookieSortMidArray[j]},`;
					} else {
						cookieSort += `${cookieSortMidArray[j]}`;
					}
				}
				document.cookie = `sort=${cookieSort}; max-age=31536000;`;
				cookieSort = '';
				update();
			});
		}
	}
	for (let i = 0; i < filtrateOptionsSelectionCondition.length; i++) {
		const selectionId = filtrateOptionsSelectionCondition[i].getAttribute('id');
		if (selectionId == 'sort_selection_condition_all') {
			filtrateOptionsSelectionCondition[i].addEventListener('click', () => {
				sortCondition = new Array('sort_condition_regular', 'sort_condition_time', 'sort_condition_moonphase', 'sort_condition_weather');
				for (let j = 0; j < sortCondition.length; j++) {
					if (cookieSortMidArray.includes(sortCondition[j])) continue;
					cookieSortMidArray.push(sortCondition[j]);
					document.getElementById(sortCondition[j]).classList.add('selected');
				}
				for (let j = 0; j < cookieSortMidArray.length; j++) {
					if (j != cookieSortMidArray.length - 1) {
						cookieSort += `${cookieSortMidArray[j]},`;
					} else {
						cookieSort += `${cookieSortMidArray[j]}`;
					}
				}
				document.cookie = `sort=${cookieSort}; max-age=31536000;`;
				cookieSort = '';
				update();
			});
		} else {
			filtrateOptionsSelectionCondition[i].addEventListener('click', () => {
				for (let j = 0; j < sortCondition.length; j++) {
					if (!cookieSortMidArray.includes(sortCondition[j])) continue;
					cookieSortMidArray.splice(cookieSortMidArray.indexOf(sortCondition[j]), 1);
					document.getElementById(sortCondition[j]).classList.remove('selected');
				}
				sortCondition = new Array();
				for (let j = 0; j < cookieSortMidArray.length; j++) {
					if (j != cookieSortMidArray.length - 1) {
						cookieSort += `${cookieSortMidArray[j]},`;
					} else {
						cookieSort += `${cookieSortMidArray[j]}`;
					}
				}
				document.cookie = `sort=${cookieSort}; max-age=31536000;`;
				cookieSort = '';
				update();
			});
		}
	}
	for (let i = 0; i < filtrateOptionsSelectionPeriod.length; i++) {
		const selectionId = filtrateOptionsSelectionPeriod[i].getAttribute('id');
		if (selectionId == 'sort_selection_period_all') {
			filtrateOptionsSelectionPeriod[i].addEventListener('click', () => {
				sortPeriod = new Array('sort_period_valid', 'sort_period_today', 'sort_period_tomorrow', 'sort_period_later');
				for (let j = 0; j < sortPeriod.length; j++) {
					if (cookieSortMidArray.includes(sortPeriod[j])) continue;
					cookieSortMidArray.push(sortPeriod[j]);
					document.getElementById(sortPeriod[j]).classList.add('selected');
				}
				for (let j = 0; j < cookieSortMidArray.length; j++) {
					if (j != cookieSortMidArray.length - 1) {
						cookieSort += `${cookieSortMidArray[j]},`;
					} else {
						cookieSort += `${cookieSortMidArray[j]}`;
					}
				}
				document.cookie = `sort=${cookieSort}; max-age=31536000;`;
				cookieSort = '';
				update();
			});
		} else {
			filtrateOptionsSelectionPeriod[i].addEventListener('click', () => {
				for (let j = 0; j < sortPeriod.length; j++) {
					if (!cookieSortMidArray.includes(sortPeriod[j])) continue;
					cookieSortMidArray.splice(cookieSortMidArray.indexOf(sortPeriod[j]), 1);
					document.getElementById(sortPeriod[j]).classList.remove('selected');
				}
				sortPeriod = new Array();
				for (let j = 0; j < cookieSortMidArray.length; j++) {
					if (j != cookieSortMidArray.length - 1) {
						cookieSort += `${cookieSortMidArray[j]},`;
					} else {
						cookieSort += `${cookieSortMidArray[j]}`;
					}
				}
				document.cookie = `sort=${cookieSort}; max-age=31536000;`;
				cookieSort = '';
				update();
			});
		}
	}

	// for(let i = 0; i < filtrateOptionsSelectionLevel.length; i++){
	//     const selectionId = filtrateOptionsSelectionLevel[i].getAttribute('id');
	//     if(selectionId == 'sort_selection_level_all'){
	//         filtrateOptionsSelectionLevel[i].addEventListener('click', () => {
	//             cookieSortMidArray = [];
	//             sortLevel = new Array('sort_level_90', 'sort_level_80', 'sort_level_70', 'sort_level_60', 'sort_level_50');
	//             for(let j = 0; j < sortLevel.length; j++){
	//                 cookieSortMidArray.push(sortLevel[j]);
	//                 document.getElementById(sortLevel[j]).classList.add('selected');
	//             }
	//             sortCondition = new Array('sort_condition_regular', 'sort_condition_time', 'sort_condition_moonphase', 'sort_condition_weather');
	//             for(let j = 0; j < sortCondition.length; j++){
	//                 cookieSortMidArray.push(sortCondition[j]);
	//                 document.getElementById(sortCondition[j]).classList.add('selected');
	//             }
	//             sortPeriod = new Array('sort_period_valid', 'sort_period_today', 'sort_period_tomorrow', 'sort_period_later');
	//             for(let j = 0; j < sortPeriod.length; j++){
	//                 cookieSortMidArray.push(sortPeriod[j]);
	//                 document.getElementById(sortPeriod[j]).classList.add('selected');
	//             }
	//             for(let j = 0; j < cookieSortMidArray.length; j++){
	//                 if(j != cookieSortMidArray.length - 1){
	//                     cookieSort += `${cookieSortMidArray[j]},`;
	//                 }else{
	//                     cookieSort += `${cookieSortMidArray[j]}`;
	//                 }
	//             }
	//             document.cookie = `sort=${cookieSort}; max-age=31536000;`;
	//             cookieSort = '';
	//             update();
	//         });
	//     }else if(selectionId == 'sort_selection_level_none'){
	//         filtrateOptionsSelectionLevel[i].addEventListener('click', () => {
	//             sortLevel = [], sortCondition = [], sortPeriod = [], cookieSortMidArray = [];
	//             for(let j = 0; j < filtrateOptionsLevel.length; j++){
	//                 filtrateOptionsLevel[j].classList.remove('selected');
	//             }
	//             for(let j = 0; j < filtrateOptionsCondition.length; j++){
	//                 filtrateOptionsCondition[j].classList.remove('selected');
	//             }
	//             for(let j = 0; j < filtrateOptionsPeriod.length; j++){
	//                 filtrateOptionsPeriod[j].classList.remove('selected');
	//             }
	//             document.cookie = `sort=; max-age=31536000;`;
	//             update();
	//         });
	//     }else{
	//         filtrateOptionsSelectionLevel[i].addEventListener('click', () => {
	//             for(let j = 0; j < filtrateOptionsLevel.length; j++){
	//                 filtrateOptionsLevel[j].classList.toggle('selected');
	//                 if(sortLevel.indexOf(filtrateOptionsLevel[j].getAttribute('id')) == -1){
	//                     sortLevel.push(filtrateOptionsLevel[j].getAttribute('id'));
	//                     cookieSortMidArray.push(filtrateOptionsLevel[j].getAttribute('id'));
	//                 }else{
	//                     sortLevel.splice(sortLevel.indexOf(filtrateOptionsLevel[j].getAttribute('id')),1);
	//                     cookieSortMidArray.splice(cookieSortMidArray.indexOf(filtrateOptionsLevel[j].getAttribute('id')), 1);
	//                 }
	//             }
	//             for(let j = 0; j < filtrateOptionsCondition.length; j++){
	//                 filtrateOptionsCondition[j].classList.toggle('selected');
	//                 if(sortCondition.indexOf(filtrateOptionsCondition[j].getAttribute('id')) == -1){
	//                     sortCondition.push(filtrateOptionsCondition[j].getAttribute('id'));
	//                     cookieSortMidArray.push(filtrateOptionsCondition[j].getAttribute('id'));
	//                 }else{
	//                     sortCondition.splice(sortCondition.indexOf(filtrateOptionsCondition[j].getAttribute('id')),1);
	//                     cookieSortMidArray.splice(cookieSortMidArray.indexOf(filtrateOptionsCondition[j].getAttribute('id')), 1);
	//                 }
	//             }
	//             for(let j = 0; j < filtrateOptionsPeriod.length; j++){
	//                 filtrateOptionsPeriod[j].classList.toggle('selected');
	//                 if(sortPeriod.indexOf(filtrateOptionsPeriod[j].getAttribute('id')) == -1){
	//                     sortPeriod.push(filtrateOptionsPeriod[j].getAttribute('id'));
	//                     cookieSortMidArray.push(filtrateOptionsPeriod[j].getAttribute('id'));
	//                 }else{
	//                     sortPeriod.splice(sortPeriod.indexOf(filtrateOptionsPeriod[j].getAttribute('id')),1);
	//                     cookieSortMidArray.splice(cookieSortMidArray.indexOf(filtrateOptionsPeriod[j].getAttribute('id')), 1);
	//                 }
	//             }
	//             for(let j = 0; j < cookieSortMidArray.length; j++){
	//                 if(j != cookieSortMidArray.length - 1){
	//                     cookieSort += `${cookieSortMidArray[j]},`;
	//                 }else{
	//                     cookieSort += `${cookieSortMidArray[j]}`;
	//                 }
	//             }
	//             document.cookie = `sort=${cookieSort}; max-age=31536000;`;
	//             cookieSort = ''
	//             update();
	//         });
	//     }
	// }

	function update() {
		let data = eliteData;
		const standard = eliteStandard;
		const now = new Date();
		let output = '';
		const input = document.getElementById('search_elite').value;
		for (let i = 0; i < data.length; i++) {
			if (!(eliteData[i].name.includes(input)) && !(eliteData[i].zone.includes(input))) continue;
			let j;
			for (j = 0; data[i].name != standard[j].name; j++);
			const img = `https://oss.coinaqrs.com/image/elite/${data[i].name}.jpg`;
			const id = data[i].id;
			const world = data[i].world;
			const version = data[i].version;
			const level = data[i].level;
			const instance = data[i].instance;
			let zone;
			if (instance != 0) {
				zone = data[i].zone + `（${instance}线）`;
			} else {
				zone = data[i].zone;
			}
			const name = data[i].name;
			const death = new Date(data[i].death).valueOf();
			const death_before = new Date(data[i].death_before).valueOf();
			const regular_min = standard[j].regular_min * 60 * 60 * 1000;
			const regular_max = standard[j].regular_max * 60 * 60 * 1000;
			const maint_min = standard[j].maint_min * 60 * 60 * 1000;
			const maint_max = standard[j].maint_max * 60 * 60 * 1000;
			const condition = standard[j].trigger_condition;
			const maint_begin = new Date(data[i].maint_begin).valueOf();
			const maint_end = new Date(data[i].maint_end).valueOf();
			const maint_reboot = new Date(data[i].maint_reboot).valueOf();
			const loss = data[i].loss;
			const uploader = data[i].uploader;
			const available = data[i].available;
			let raw_respawn;
			let raw_respawn_hr;
			if (death != maint_reboot) {
				raw_respawn = new Date(death + regular_min);
				raw_respawn_hr = new Date(death + regular_max);
			} else {
				raw_respawn = new Date(death + maint_min);
				raw_respawn_hr = new Date(death + maint_max);
			}
			const location_required = standard[j].location_required;
			let location = null;
			if (location_required) {
				location = analyseLocationData(data[i].location);
			}

			// 筛选条件
			const tomorrow = new Date(now.valueOf() + 24 * 60 * 60 * 1000).setHours(0, 0, 0, 0);
			const later = tomorrow.valueOf() + 24 * 60 * 60 * 1000;
			if (!sortLevel.includes(`sort_level_${level}`)) continue;
			if (!sortCondition.includes(`sort_condition_${condition}`)) continue;
			if (!sortPeriod.includes(`sort_period_valid`) && now >= raw_respawn) {
				continue;
			} else if (!sortPeriod.includes(`sort_period_today`) && (now < raw_respawn && raw_respawn < tomorrow)) {
				continue;
			} else if (!sortPeriod.includes(`sort_period_tomorrow`) && (raw_respawn > tomorrow && raw_respawn < later)) {
				continue;
			} else if (!sortPeriod.includes(`sort_period_later`) && raw_respawn > later) {
				continue;
			}

			// 根据是否进入触发器设置背景颜色
			let box_style;
			if (now < raw_respawn) {
				box_style = `#454545`;
			} else {
				box_style = `#555555`;
			}

			output += `<div class="elite" id="${i}" style="background-color: ${box_style};">`;

			// 设置显示与隐藏
			if (available == 0) continue;

			// 设置ID
			output += `<div class="id_container" id="id_${i}">${i + 1}</div>`;

			// 设置信息
			let imageIcon_class;
			if (now < raw_respawn && ((now < maint_begin && raw_respawn < maint_begin) || (now >= maint_end && raw_respawn >= maint_end))) {
				imageIcon_class = `filter`;
			} else if (now < raw_respawn) {
				imageIcon_class = `filter maintenance`;
			}
			output += `<div class="photo"><img src="${img}" id="image_${i}"><div id="image_icon_${i}" class="${imageIcon_class}"></div></div>`;
			output += `<div class="content">`;
			let version_style;
			switch (version) {
				case '2.0': version_style = 'arealmreborn'; break;
				case '3.0': version_style = 'heavensward'; break;
				case '4.0': version_style = 'stormblood'; break;
				case '5.0': version_style = 'shadowbringers'; break;
				case '6.0': version_style = 'endwalker'; break;
			}
			let instance_style;
			switch (instance) {
				case 0: instance_style = 'none'; break;
				default: instance_style = 'inline-block';
			}
			let location_style;
			switch (location_required) {
				case 1: location_style = 'inline'; break;
				default: location_style = 'none';
			}
			let location_url;
			switch (world) {
				case '柔风海湾': location_url = 'https://docs.qq.com/slide/DSE9JZGdyV1dkTWRS'; break;
				case '白银乡': location_url = 'https://docs.qq.com/slide/DUWZqZ2FRWmpwRE9N'; break;
				default: location_url = '#';
			}
			output += `<div class="info">
                <div class="large_container">
                    <div id="level_${i}">${level}级</div>
                    <div id="name_${i}">${name}</div>
                    <div class="instance" id="instance_${i}" style="display: ${instance_style};">${instance}</div>
                    <div class="position" id="location_required_${i}" style="display: ${location_style};" title="打开排点窗口" onclick="openDialog(${id})"></div>
                </div>
                <div class="small_container">
                    <div id="version_${i}" style="background-color: var(--version-color-${version_style})">${standard[j].version}</div>
                    <div id="zone_${i}">${zone}</div>
                </div>
            </div>`;

			// 刷新时间
			let hour = raw_respawn.getHours();
			let minute = raw_respawn.getMinutes();
			if (hour < 10) hour = '0' + hour;
			if (minute < 10) minute = '0' + minute;
			const respawn = raw_respawn.getMonth() + 1 + '月' + raw_respawn.getDate() + '日 ' + hour + ':' + minute;

			// 距离刷新时间
			let respawn_dis, respawn_style, respawnRight_style;
			if (now < raw_respawn) {
				// 设置尚未进入刷新期的背景与字体颜色
				respawn_style = `#eeeeee`;
				respawnRight_style = `#eeeeee`;
				// document.getElementById(i).style.backgroundColor = '#454545';
				// document.getElementById('respawn_' + i).style.color = '#eeeeee';
				// document.getElementById('respawnRight_' + i).style.color = '#eeeeee';
				// document.getElementById('image_icon_' + i).classList.add('filter');
				const dis = (raw_respawn - now) / 1000; // 当前时间与刷新时间相距现实秒钟
				if (dis < 60) {
					// 相距时间小于1分钟，则显示剩余秒钟
					respawn_dis = '(' + Math.trunc(dis) + '秒后)';
				} else if (dis < 60 * 60) {
					// 相距时间小于1小时，则显示剩余分钟、秒钟
					respawn_dis = '(' + Math.trunc(dis / 60) + '分' + Math.trunc(dis % 60) + '秒后)';
				} else if (dis < 60 * 60 * 24) {
					// 相距时间小于1天，则显示剩余小时、分钟
					respawn_dis = '(' + Math.trunc(dis / 60 / 60) + '时' + Math.trunc(dis / 60 % 60) + '分后)';
				} else {
					// 相距时间大于1天，则显示天数、小时
					respawn_dis = '(' + Math.trunc(dis / 60 / 60 / 24) + '天' + Math.trunc(dis / 60 / 60 % 24) + '时后)';
				}
			} else {
				// 设置已经进入刷新期的背景与字体颜色
				respawn_style = `#00e639`;
				respawnRight_style = `#f1c40f`;
				// document.getElementById(i).style.backgroundColor = '#555555';
				// document.getElementById('respawn_' + i).style.color = '#00e639';
				// document.getElementById('respawnRight_' + i).style.color = '#f1c40f';
				const dis = (now - raw_respawn) / 1000; // 当前时间与刷新时间相距现实秒钟
				if (dis < 60) {
					// 相距时间小于1分钟，则显示剩余秒钟
					respawn_dis = '(' + Math.trunc(dis) + '秒前)';
				} else if (dis < 60 * 60) {
					// 相距时间小于1小时，则显示剩余分钟、秒钟
					respawn_dis = '(' + Math.trunc(dis / 60) + '分' + Math.trunc(dis % 60) + '秒前)';
				} else if (dis < 60 * 60 * 24) {
					// 相距时间小于1天，则显示剩余小时、分钟
					respawn_dis = '(' + Math.trunc(dis / 60 / 60) + '时' + Math.trunc(dis / 60 % 60) + '分前)';
				} else {
					// 相距时间大于1天，则显示天数、小时
					respawn_dis = '(' + Math.trunc(dis / 60 / 60 / 24) + '天' + Math.trunc(dis / 60 / 60 % 24) + '时前)';
				}
			}
			output += `<div class="left" id="respawn_${i}" style="color: ${respawn_style};">
                <div id="respawnDate_${i}">${respawn}</div>
                <div id="respawnDis_${i}">${respawn_dis}</div>
            </div>`;

			// 进度条
			let time = new Date(death);
			hour = time.getHours();
			minute = time.getMinutes();
			second = time.getSeconds();
			if (hour < 10) hour = '0' + hour;
			if (minute < 10) minute = '0' + minute;
			if (second < 10) second = '0' + second;
			time = time.getFullYear() + '年' + (time.getMonth() + 1) + '月' + time.getDate() + '日 ' + hour + ':' + minute + ':' + second;
			let progressStatus, progressPercentage, progressStatusContainer_style, progressPercentage_style, progress_style;
			if (now < raw_respawn) {
				if (raw_respawn > maint_begin && now < maint_end) {
					progressStatus = '维护预定';
				} else {
					progressStatus = '冷却期';
				}
				progressPercentage = '';
				progressStatusContainer_style = 'justify-content: space-around;';
				progressPercentage_style = 'display: none;';
				progress_style = 'display: none;';
				// document.getElementById('status_container_' + i).style = 'justify-content: space-around;';
				// document.getElementById('status_' + i).innerHTML = status;
				// document.getElementById('percentage_' + i).style.display = 'none';
				// document.getElementById('progress_' + i).style.display = 'none';
			} else if (now >= raw_respawn && now < raw_respawn_hr) {
				progressStatus = '触发期';
				progressPercentage = Math.trunc((now - raw_respawn) / (raw_respawn_hr - raw_respawn) * 100) + '%';
				const compare = Math.trunc((now - raw_respawn) / (raw_respawn_hr - raw_respawn) * 100);
				let progress;
				let color;
				if (compare < 50) {
					progress = (now - raw_respawn) / (raw_respawn_hr - raw_respawn) * 100 + '%';
					color = 'repeating-linear-gradient(-65deg, #14c3a2, #14c3a2 30px, #22e8c3 30px, #22e8c3 60px)';
				} else if (compare < 70) {
					progress = (now - raw_respawn) / (raw_respawn_hr - raw_respawn) * 100 + '%';
					color = 'repeating-linear-gradient(-65deg, #0099ff, #0099ff 30px, #00ccff 30px, #00ccff 60px)';
				} else {
					progress = (now - raw_respawn) / (raw_respawn_hr - raw_respawn) * 100 + '%';
					color = 'repeating-linear-gradient(-65deg, #ff5100, #ff5100 30px, #ff8800 30px, #ff8800 60px)';
				}
				if (loss != 0) {
					progressStatus = '疑似走失';
					color = 'repeating-linear-gradient(-65deg, #8800c7, #8800c7 30px, #aa01f8 30px, #aa01f8 60px)';
				}
				progressStatusContainer_style = '';
				progressPercentage_style = 'display: block;';
				progress_style = `display: block; width: calc(${progress} + 2rem); background-image: ${color};`;
				// document.getElementById('status_container_' + i).style = '';
				// document.getElementById('status_' + i).innerHTML = status;
				// document.getElementById('percentage_' + i).style.display = 'inline';
				// document.getElementById('percentage_' + i).innerHTML = percentage;
				// document.getElementById('progress_' + i).style.display = 'block';
				// document.getElementById('progress_' + i).style.width = progress;
				// document.getElementById('progress_' + i).style.backgroundImage = color;
			} else {
				progressStatus = '高触期';
				let color = 'repeating-linear-gradient(-65deg, #c31414, #c31414 30px, #e82222 30px, #e82222 60px)';
				if (loss != 0) {
					progressStatus = '疑似走失';
					color = 'repeating-linear-gradient(-65deg, #8800c7, #8800c7 30px, #aa01f8 30px, #aa01f8 60px)';
				}
				progressPercentage = 100 + '%';
				const progress = '100%';
				progressStatusContainer_style = '';
				progressPercentage_style = 'display: inline;';
				progress_style = `display: block; width: calc(${progress} + 2rem); background-image: ${color};`;
				// document.getElementById('status_container_' + i).style = '';
				// document.getElementById('status_' + i).innerHTML = status;
				// document.getElementById('percentage_' + i).style.display = 'inline';
				// document.getElementById('percentage_' + i).innerHTML = percentage;
				// document.getElementById('progress_' + i).style.display = 'block';
				// document.getElementById('progress_' + i).style.width = progress;
				// document.getElementById('progress_' + i).style.backgroundImage = color;
			}
			output += `<div class="progress">
                <div class="container">
                    <div class="frame" id="progress_frame_${i}" title="${name}的击杀情报\n${time}\n（由 ${uploader} 提供）"></div>
                    <div class="inner" id="progress_${i}" style="${progress_style}"></div>
                    <div class="text" id="status_container_${i}" style="${progressStatusContainer_style}">
                        <div id="status_${i}">${progressStatus}</div>
                        <div id="percentage_${i}" style="${progressPercentage_style}">${progressPercentage}</div>
                    </div>
                </div>
            </div>`;

			// 高概率刷新时间
			hour = raw_respawn_hr.getHours();
			minute = raw_respawn_hr.getMinutes();
			if (hour < 10) hour = '0' + hour;
			if (minute < 10) minute = '0' + minute;
			const respawn_hr = raw_respawn_hr.getMonth() + 1 + '月' + raw_respawn_hr.getDate() + '日 ' + hour + ':' + minute;

			// 距离高概率刷新时间
			let respawn_hr_dis;
			if (now < raw_respawn_hr) {
				const dis = (raw_respawn_hr - now) / 1000; // 当前时间与刷新时间相距现实秒钟
				if (dis < 60) {
					// 相距时间小于1分钟，则显示剩余秒钟
					respawn_hr_dis = '(' + Math.trunc(dis) + '秒后)';
				} else if (dis < 60 * 60) {
					// 相距时间小于1小时，则显示剩余分钟、秒钟
					respawn_hr_dis = '(' + Math.trunc(dis / 60) + '分' + Math.trunc(dis % 60) + '秒后)';
				} else if (dis < 60 * 60 * 24) {
					// 相距时间小于1天，则显示剩余小时、分钟
					respawn_hr_dis = '(' + Math.trunc(dis / 60 / 60) + '时' + Math.trunc(dis / 60 % 60) + '分后)';
				} else {
					// 相距时间大于1天，则显示天数、小时
					respawn_hr_dis = '(' + Math.trunc(dis / 60 / 60 / 24) + '天' + Math.trunc(dis / 60 / 60 % 24) + '时后)';
				}
			} else {
				const dis = (now - raw_respawn_hr) / 1000; // 当前时间与刷新时间相距现实秒钟
				if (dis < 60) {
					// 相距时间小于1分钟，则显示剩余秒钟
					respawn_hr_dis = '(' + Math.trunc(dis) + '秒前)';
				} else if (dis < 60 * 60) {
					// 相距时间小于1小时，则显示剩余分钟、秒钟
					respawn_hr_dis = '(' + Math.trunc(dis / 60) + '分' + Math.trunc(dis % 60) + '秒前)';
				} else if (dis < 60 * 60 * 24) {
					// 相距时间小于1天，则显示剩余小时、分钟
					respawn_hr_dis = '(' + Math.trunc(dis / 60 / 60) + '时' + Math.trunc(dis / 60 % 60) + '分前)';
				} else {
					// 相距时间大于1天，则显示天数、小时
					respawn_hr_dis = '(' + Math.trunc(dis / 60 / 60 / 24) + '天' + Math.trunc(dis / 60 / 60 % 24) + '时前)';
				}
			}
			output += `<div class="right" id="respawnRight_${i}" style="color: ${respawnRight_style};">
                <div id="respawnHRDate_${i}">${respawn_hr}</div>
                <div id="respawnHRDis_${i}">${respawn_hr_dis}</div>
            </div>`;

			// 有效触发状态

			// 提前定义一个函数用于将相距时间毫秒转换成文字
			function disFormat(dis) {
				// 此处接收的参数 dis 的单位为毫秒
				dis /= 1000; // 将单位从毫秒转换为秒
				let result;
				if (dis < 60) {
					result = Math.trunc(dis) + '秒';
				} else if (dis < 60 * 60) {
					result = Math.trunc(dis / 60) + '分' + Math.trunc(dis % 60) + '秒';
				} else if (dis < 60 * 60 * 24) {
					result = Math.trunc(dis / 60 / 60) + '时' + Math.trunc(dis / 60 % 60) + '分';
				} else {
					result = Math.trunc(dis / 60 / 60 / 24) + '天' + Math.trunc(dis / 60 / 60 % 24) + '时';
				}
				return result;
			}

			function dateFormat(date) {
				date = new Date(date);
				const monthDF = date.getMonth() + 1;
				const dateDF = date.getDate();
				let hourDF = date.getHours();
				let minuteDF = date.getMinutes();
				let secondDF = date.getSeconds();
				if (hourDF < 10) hourDF = '0' + hourDF;
				if (minuteDF < 10) minuteDF = '0' + minuteDF;
				if (secondDF < 10) secondDF = '0' + secondDF;
				return monthDF + '月' + dateDF + '日 ' + hourDF + ':' + minuteDF + ':' + secondDF;
			}

			function durationFormat(duration) {
				duration /= 1000;
				if (duration < 60) {
					duration = Math.trunc(duration) + '秒';
				} else if (duration < 60 * 60) {
					duration = Math.trunc(duration / 60) + '分' + Math.trunc(duration % 60) + '秒';
				} else if (duration < 60 * 60 * 24) {
					duration = Math.trunc(duration / 60 / 60) + '时' + Math.trunc(duration / 60 % 60) + '分' + Math.trunc(duration % 60) + '秒';
				} else {
					duration = Math.trunc(duration / 60 / 60 / 24) + '天' + Math.trunc(duration / 60 / 60 % 24) + '时' + Math.trunc(duration / 60 % 60) + '分';
				}
				return duration;
			}

			function weatherForecast(timestampms) {
				// 感谢 Asvel 和 Rogueadyn 提供的天气相关算法与数据支持
				const unix = Math.trunc(timestampms / 1000); // 将时间戳的单位从毫秒转为秒
				const bell = Math.trunc(unix / 175); // 将时间戳换算为已经过的艾欧泽亚小时数
				const increment = (bell + 8 - (bell % 8)) % 24; // 一个艾欧泽亚天气区间增长量
				const totalDays = Math.trunc(unix / 4200) >>> 0; // 将时间戳换算为已经过的艾欧泽亚天数
				const calcBase = totalDays * 0x64 + increment; // 一个中间值
				const step1 = ((calcBase << 0xB) ^ calcBase) >>> 0; // 假随机运算步骤一
				const step2 = ((step1 >>> 8) ^ step1) >>> 0; // 假随机运算步骤二
				return step2 % 0x64; // 返回区间为[0,100)的整数假随机运算结果
			}

			// 将时间戳转换为艾欧泽亚时间的小时
			function erozeaHourCal(timestampms) {
				const result = Math.trunc(timestampms / 1000 / 175 % 24);
				return result;
			}

			// 将时间戳转换为艾欧泽亚月中的日期
			function erozeaDateCal(timestampms) {
				const result = Math.ceil(timestampms / 1000 / 175 / 24 % 32);
				return result;
			}

			let status;
			let dis;
			let disSuffix;
			let hoverDateBegin;
			let hoverDateEnd;
			let hoverDuration;
			// 首先判断触发类型然后进入对应处理流程
			if (standard[j].trigger_type == 'standard') {
				// 触发类型：标准（指没有条件限制）
				if (now < raw_respawn) {
					status = '当前触发无效';
					dis = disFormat(raw_respawn.valueOf() - now.valueOf());
					disSuffix = '后生效';
					dis = dis + disSuffix;
				} else {
					status = '当前触发有效';
					dis = '持续有效';
				}
				hoverDateBegin = dateFormat(raw_respawn);
				hoverDateEnd = '~';
				hoverDuration = '全时段';
			} else if (standard[j].trigger_type == 'time') {
				// 触发类型：时间（指有规定艾欧泽亚时间条件限制）
				let targetETBegin; // 目标艾欧泽亚时间起始点
				let targetETEnd; // 目标艾欧泽亚时间终止点
				if (name == '护土精灵') {
					targetETBegin = 19;
					targetETEnd = 22;
				} else if (name == '火愤牛') {
					targetETBegin = 8;
					targetETEnd = 11;
				} else if (name == '千竿口花希达') {
					targetETBegin = 17;
					targetETEnd = 21;
				} else if (name == '伽马') {
					targetETBegin = 17;
					targetETEnd = 8;
				}
				const oneETHour = 175 * 1000; // 艾欧泽亚时间1小时换算为现实时间
				const oneED = 70 * 60 * 1000; // 艾欧泽亚时间1天换算为现实时间
				let timestampms; // 当前时间戳
				if (now < raw_respawn) {
					timestampms = raw_respawn.valueOf();
				} else {
					timestampms = now.valueOf();
				}
				const currentET = Math.trunc(timestampms % oneED / oneETHour); // 当前艾欧泽亚小时

				const edAlreadyPassed = Math.trunc(timestampms / oneED); // 由时间起点至目前为止已经过去的完整艾欧泽亚日数
				const currentEDStartAt = edAlreadyPassed * oneED; // 当前艾欧泽亚日0点对应的本地时间
				const currentEDEndAt = (edAlreadyPassed + 1) * oneED; // 当前艾欧泽亚日24点对应的本地时间

				const targetETBeginAt = new Date(currentEDStartAt + targetETBegin * oneETHour); // 目标艾欧泽亚时间起始点对应的本地时间
				const targetETEndAt = new Date(currentEDStartAt + targetETEnd * oneETHour); // 目标艾欧泽亚时间终止点对应的本地时间

				if (now < raw_respawn) {
					// 如果恶名精英还在冷却中
					status = '当前触发无效';
					disSuffix = '后生效';
					if (targetETBegin < targetETEnd) {
						// 目标艾欧泽亚时间起始点与终止点在同一个艾欧泽亚日的情况
						if (currentET < targetETBegin) {
							// 刷新时间在有效触发时间之前
							dis = targetETBeginAt.valueOf() - now.valueOf();
							hoverDateBegin = dateFormat(targetETBeginAt);
							hoverDateEnd = dateFormat(targetETEndAt);
							hoverDuration = '持续' + durationFormat(targetETEndAt.valueOf() - targetETBeginAt.valueOf());
						} else if (currentET < targetETEnd) {
							// 刷新时间在有效触发时间之内
							dis = raw_respawn.valueOf() - now.valueOf();
							hoverDateBegin = dateFormat(raw_respawn);
							hoverDateEnd = dateFormat(targetETEndAt);
							hoverDuration = '持续' + durationFormat(targetETEndAt.valueOf() - raw_respawn.valueOf());
						} else {
							// 刷新时间在有效触发时间之后
							dis = targetETBeginAt.valueOf() + oneED - now.valueOf();
							hoverDateBegin = dateFormat(targetETBeginAt.valueOf() + oneED);
							hoverDateEnd = dateFormat(targetETEndAt.valueOf() + oneED);
							hoverDuration = '持续' + durationFormat((targetETEndAt.valueOf() + oneED) - (targetETBeginAt.valueOf() + oneED));
						}
					} else {
						// 目标艾欧泽亚时间起始点与终止点不在同一个艾欧泽亚日的情况
						if (currentET < targetETBegin && currentET >= targetETEnd) {
							// 当前时间不在有效触发时间段
							dis = targetETBeginAt.valueOf() - now.valueOf();
							hoverDateBegin = dateFormat(targetETBeginAt);
							hoverDateEnd = dateFormat(currentEDStartAt.valueOf() + oneED + targetETEnd * oneETHour);
							hoverDuration = '持续' + durationFormat(currentEDStartAt.valueOf() + oneED + targetETEnd * oneETHour - targetETBeginAt.valueOf());
						} else if (currentET >= targetETBegin) {
							// 当前时间在有效触发时间段（当日）
							dis = raw_respawn.valueOf() - now.valueOf();
							hoverDateBegin = dateFormat(raw_respawn);
							hoverDateEnd = dateFormat(currentEDStartAt.valueOf() + oneED + targetETEnd * oneETHour);
							hoverDuration = '持续' + durationFormat(currentEDStartAt.valueOf() + oneED + targetETEnd * oneETHour - raw_respawn.valueOf());
						} else {
							// 当前时间在有效触发时间段（次日）
							dis = raw_respawn.valueOf() - now.valueOf();
							hoverDateBegin = dateFormat(raw_respawn.valueOf());
							hoverDateEnd = dateFormat(targetETEndAt);
							hoverDuration = '持续' + durationFormat(targetETEndAt.valueOf() - raw_respawn.valueOf());
						}
					}
				} else {
					// 如果恶名精英已经冷却完成
					if (targetETBegin < targetETEnd) {
						// 目标艾欧泽亚时间起始点与终止点在同一个艾欧泽亚日的情况
						if (timestampms < targetETBeginAt.valueOf()) {
							// 当前时间在有效触发时间之前
							status = '当前触发无效';
							dis = targetETBeginAt.valueOf() - timestampms;
							disSuffix = '后生效';
							hoverDateBegin = dateFormat(targetETBeginAt);
							hoverDateEnd = dateFormat(targetETEndAt);
							hoverDuration = '持续' + durationFormat(targetETEndAt.valueOf() - targetETBeginAt.valueOf());
						} else if (timestampms < targetETEndAt.valueOf()) {
							// 当前时间在有效触发时间之内
							status = '当前触发有效';
							dis = targetETEndAt.valueOf() - timestampms;
							disSuffix = '后失效';
							if (raw_respawn < targetETBeginAt) {
								hoverDateBegin = dateFormat(targetETBeginAt);
								hoverDuration = '持续' + durationFormat(targetETEndAt.valueOf() - targetETBeginAt.valueOf());
							} else {
								hoverDateBegin = dateFormat(raw_respawn);
								hoverDuration = '持续' + durationFormat(targetETEndAt.valueOf() - raw_respawn.valueOf());
							}
							hoverDateEnd = dateFormat(targetETEndAt);
						} else {
							// 当前时间在有效触发时间之后
							status = '当前触发无效';
							dis = new Date(currentEDEndAt) - timestampms + targetETBegin * oneETHour;
							disSuffix = '后生效';
							hoverDateBegin = dateFormat(targetETBeginAt.valueOf() + oneED);
							hoverDateEnd = dateFormat(targetETEndAt.valueOf() + oneED);
							hoverDuration = '持续' + durationFormat((targetETEndAt.valueOf() + oneED) - (targetETBeginAt.valueOf() + oneED));
						}
					} else {
						// 目标艾欧泽亚时间起始点与终止点不在同一个艾欧泽亚日的情况
						if (currentET < targetETBegin && currentET >= targetETEnd) {
							// 当前时间不在有效触发时间段
							status = '当前触发无效';
							dis = targetETBeginAt.valueOf() - timestampms;
							disSuffix = '后生效';
							hoverDateBegin = dateFormat(targetETBeginAt);
							hoverDateEnd = dateFormat(currentEDStartAt.valueOf() + oneED + targetETEnd * oneETHour);
							hoverDuration = '持续' + durationFormat(currentEDStartAt.valueOf() + oneED + targetETEnd * oneETHour - targetETBeginAt.valueOf());
						} else if (currentET >= targetETBegin) {
							// 当前时间在有效触发时间段（当日）
							status = '当前触发有效';
							dis = currentEDEndAt.valueOf() + targetETEnd * oneETHour - timestampms;
							disSuffix = '后失效';
							if (raw_respawn < targetETBeginAt) {
								hoverDateBegin = dateFormat(targetETBeginAt);
								hoverDuration = '持续' + durationFormat(currentEDStartAt.valueOf() + oneED + targetETEnd * oneETHour - targetETBeginAt.valueOf());
							} else {
								hoverDateBegin = dateFormat(raw_respawn);
								hoverDuration = '持续' + durationFormat(currentEDStartAt.valueOf() + oneED + targetETEnd * oneETHour - raw_respawn.valueOf());
							}
							hoverDateEnd = dateFormat(currentEDStartAt.valueOf() + oneED + targetETEnd * oneETHour);
						} else {
							// 当前时间在有效触发时间段（次日）
							status = '当前触发有效';
							dis = targetETEndAt.valueOf() - timestampms;
							disSuffix = '后失效';
							if (raw_respawn < targetETBeginAt.valueOf() - oneED) {
								hoverDateBegin = dateFormat(targetETBeginAt.valueOf() - oneED);
								hoverDuration = '持续' + durationFormat(targetETEndAt.valueOf() - (targetETBeginAt.valueOf() - oneED));
							} else {
								hoverDateBegin = dateFormat(raw_respawn);
								hoverDuration = '持续' + durationFormat(targetETEndAt.valueOf() - raw_respawn);
							}
							hoverDateEnd = dateFormat(targetETEndAt);
						}
					}
				}
				dis = disFormat(dis) + disSuffix;
				if (name == '护土精灵') dis += ' <img src="https://oss.coinaqrs.com/image/icon/min.png" />';
				if (name == '火愤牛') dis += ' <img src="https://oss.coinaqrs.com/image/icon/bot.png" />';
				if (name == '千竿口花希达') dis += ' <img src="https://oss.coinaqrs.com/image/icon/fsh.png" />';
			} else if (standard[j].trigger_type == 'moonphase') {
				// 触发类型：月相（指有规定艾欧泽亚月相条件限制）
				const oneET = 175 * 1000;
				const oneED = 70 * 60 * 1000;
				let currentET = Math.trunc(now.valueOf() % oneED / oneET);
				let edAlreadyPassed = Math.trunc(now.valueOf() / oneED); // 由时间起点至目前为止已经过去的完整艾欧泽亚日数
				let currentEDStartAt = edAlreadyPassed * oneED; // 当前艾欧泽亚日0点对应的本地时间
				let currentEDEndAt = (edAlreadyPassed + 1) * oneED; // 当前艾欧泽亚日24点对应的本地时间

				if (name == '夺心魔') {
					// 首先判断月相，然后判断时间
					if (now < raw_respawn) {
						// 若当前尚未进入刷新时间，则判断进入刷新时间后是否处于新月期
						currentET = Math.trunc(raw_respawn.valueOf() % oneED / oneET);
						edAlreadyPassed = Math.trunc(raw_respawn.valueOf() / oneED);
						currentEDStartAt = edAlreadyPassed * oneED;
						currentEDEndAt = (edAlreadyPassed + 1) * oneED;

						status = '当前触发无效';
						disSuffix = '后生效';
						if (erozeaDateCal(raw_respawn) <= 4) {
							// 若进入刷新时间后已经处于新月期，则判断是否满足时间条件
							if (currentET >= 17 || currentET < 3) {
								// 若进入刷新时间后满足时间条件
								dis = raw_respawn.valueOf() - now.valueOf();
								hoverDateBegin = dateFormat(raw_respawn);
								if (currentET < 3) {
									// 0~3点
									hoverDateEnd = dateFormat(currentEDStartAt + 3 * oneET);
									hoverDuration = '持续' + durationFormat(currentEDStartAt + 3 * oneET - raw_respawn);
								} else {
									if (erozeaDateCal(raw_respawn) < 4) {
										// 第1-3天17~24点
										hoverDateEnd = dateFormat(currentEDStartAt + oneED + 3 * oneET);
										hoverDuration = '持续' + durationFormat(currentEDStartAt + oneED + 3 * oneET - raw_respawn);
									} else {
										// 第4天17~24点
										hoverDateEnd = dateFormat(currentEDStartAt + oneED);
										hoverDuration = '持续' + durationFormat(currentEDStartAt + oneED - raw_respawn);
									}
								}
							} else {
								// 若进入刷新时间后尚未满足时间条件
								dis = currentEDStartAt + 17 * oneET - now.valueOf();
								hoverDateBegin = dateFormat(currentEDStartAt + 17 * oneET);
								if (erozeaDateCal(raw_respawn) < 4) {
									hoverDateEnd = dateFormat(currentEDStartAt + oneED + 3 * oneET);
									hoverDuration = '持续' + durationFormat((currentEDStartAt + oneED + 3 * oneET) - (currentEDStartAt + 17 * oneET));
								} else {
									hoverDateEnd = dateFormat(currentEDStartAt + oneED);
									hoverDuration = '持续' + durationFormat((currentEDStartAt + oneED) - (currentEDStartAt + 17 * oneET));
								}
							}
						} else {
							// 若进入刷新时间后尚未处于新月期，则寻找下一次新月期
							dis = (Math.trunc(raw_respawn.valueOf() / (32 * oneED)) + 1) * (32 * oneED) - now.valueOf();
							hoverDateBegin = dateFormat((Math.trunc(raw_respawn.valueOf() / (32 * oneED)) + 1) * (32 * oneED));
							hoverDateEnd = dateFormat((Math.trunc(raw_respawn.valueOf() / (32 * oneED)) + 1) * (32 * oneED) + 3 * oneET);
							hoverDuration = '持续' + durationFormat(3 * oneET);
						}
					} else {
						// 若当前已经进入刷新时间，则判断是否已经处于新月期
						if (erozeaDateCal(now) <= 4) {
							// 若当前已经处于新月期，则判断是否满足时间条件
							if (currentET >= 17 || currentET < 3) {
								// 若当前已经满足时间条件
								status = '当前触发有效';
								disSuffix = '后失效';
								if (erozeaDateCal(now) == 1) {
									if (currentET < 3) {
										// 第1天的0~3点
										if (raw_respawn < currentEDStartAt) {
											hoverDateBegin = dateFormat(currentEDStartAt);
											hoverDuration = '持续' + durationFormat(3 * oneET);
										} else {
											hoverDateBegin = dateFormat(raw_respawn);
											hoverDuration = '持续' + durationFormat(currentEDStartAt + 3 * oneET - raw_respawn);
										}
										dis = currentEDStartAt + 3 * oneET - now.valueOf();
										hoverDateEnd = dateFormat(currentEDStartAt + 3 * oneET);
									} else {
										// 第1天17~24点
										if (raw_respawn < currentEDStartAt + 17 * oneET) {
											hoverDateBegin = dateFormat(currentEDStartAt + 17 * oneET);
											hoverDuration = '持续' + durationFormat(10 * oneET);
										} else {
											hoverDateBegin = dateFormat(raw_respawn);
											hoverDuration = '持续' + durationFormat(currentEDStartAt + oneED + 3 * oneET - raw_respawn);
										}
										dis = currentEDStartAt + oneED + 3 * oneET - now.valueOf();
										hoverDateEnd = dateFormat(currentEDStartAt + oneED + 3 * oneET);
									}
								} else if (erozeaDateCal(now) < 4) {
									if (currentET < 3) {
										// 第2/3天的0~3点
										if (raw_respawn < currentEDStartAt - oneED + 17 * oneET) {
											hoverDateBegin = dateFormat(currentEDStartAt - oneED + 17 * oneET);
											hoverDuration = '持续' + durationFormat(10 * oneET);
										} else {
											hoverDateBegin = dateFormat(raw_respawn);
											hoverDuration = '持续' + durationFormat(currentEDStartAt + 3 * oneET - raw_respawn);
										}
										dis = currentEDStartAt + 3 * oneET - now.valueOf();
										hoverDateEnd = dateFormat(currentEDStartAt + 3 * oneET);
									} else {
										// 第2/3天17~24点
										if (raw_respawn < currentEDStartAt + 17 * oneET) {
											hoverDateBegin = dateFormat(currentEDStartAt + 17 * oneET);
											hoverDuration = '持续' + durationFormat(10 * oneET);
										} else {
											hoverDateBegin = dateFormat(raw_respawn);
											hoverDuration = '持续' + durationFormat(currentEDStartAt + oneED + 3 * oneET - raw_respawn);
										}
										dis = currentEDStartAt + oneED + 3 * oneET - now.valueOf();
										hoverDateEnd = dateFormat(currentEDStartAt + oneED + 3 * oneET);
									}
								} else {
									if (currentET < 3) {
										// 第4天的0~3点
										if (raw_respawn < currentEDStartAt - oneED + 17 * oneET) {
											hoverDateBegin = dateFormat(currentEDStartAt - oneED + 17 * oneET);
											hoverDuration = '持续' + durationFormat(10 * oneET);
										} else {
											hoverDateBegin = dateFormat(raw_respawn);
											hoverDuration = '持续' + durationFormat(currentEDStartAt + 3 * oneET - raw_respawn);
										}
										dis = currentEDStartAt + 3 * oneET - now.valueOf();
										hoverDateEnd = dateFormat(currentEDStartAt + 3 * oneET);
									} else {
										// 第4天17~24点
										if (raw_respawn < currentEDStartAt + 17 * oneET) {
											hoverDateBegin = dateFormat(currentEDStartAt + 17 * oneET);
											hoverDuration = '持续' + durationFormat(7 * oneET);
										} else {
											hoverDateBegin = dateFormat(raw_respawn);
											hoverDuration = '持续' + durationFormat(currentEDStartAt + oneED - raw_respawn);
										}
										dis = currentEDStartAt + oneED - now.valueOf();
										hoverDateEnd = dateFormat(currentEDStartAt + oneED);
									}
								}
							} else {
								// 若当前尚未满足时间条件
								status = '当前触发无效';
								dis = currentEDStartAt + 17 * oneET - now.valueOf();
								disSuffix = '后生效';
								hoverDateBegin = dateFormat(currentEDStartAt + 17 * oneET);
								if (erozeaDateCal(now) < 4) {
									hoverDateEnd = dateFormat(currentEDStartAt + oneED + 3 * oneET);
									hoverDuration = '持续' + durationFormat((currentEDStartAt + oneED + 3 * oneET) - (currentEDStartAt + 17 * oneET));
								} else {
									hoverDateEnd = dateFormat(currentEDStartAt + oneED);
									hoverDuration = '持续' + durationFormat((currentEDStartAt + oneED) - (currentEDStartAt + 17 * oneET));
								}
							}
						} else {
							// 若当前尚未处于新月期，则寻找下一次新月期
							status = '当前触发无效';
							dis = (Math.trunc(now.valueOf() / (32 * oneED)) + 1) * (32 * oneED) - now.valueOf();
							disSuffix = '后生效';
							hoverDateBegin = dateFormat((Math.trunc(now.valueOf() / (32 * oneED)) + 1) * (32 * oneED));
							hoverDateEnd = dateFormat((Math.trunc(now.valueOf() / (32 * oneED)) + 1) * (32 * oneED) + 3 * oneET);
							hoverDuration = '持续' + durationFormat(3 * oneET);
						}
					}
				} else if (name == '咕尔呱洛斯') {
					// 首先判断月相，然后判断时间
					if (now < raw_respawn) {
						// 若当前尚未进入刷新时间，则判断进入刷新时间后是否处于满月期
						currentET = Math.trunc(raw_respawn.valueOf() % oneED / oneET);
						edAlreadyPassed = Math.trunc(raw_respawn.valueOf() / oneED);
						currentEDStartAt = edAlreadyPassed * oneED;
						currentEDEndAt = (edAlreadyPassed + 1) * oneED;

						status = '当前触发无效';
						disSuffix = '后生效';
						if ((erozeaDateCal(raw_respawn) == 16 && currentET >= 17) || (erozeaDateCal(raw_respawn) > 16 && erozeaDateCal(raw_respawn) < 20) || (erozeaDateCal(raw_respawn) == 20 && currentET < 3)) {
							// 若进入刷新时间后已经处于满月期，则判断是否满足时间条件
							if (currentET >= 17 || currentET < 3) {
								// 若进入刷新时间后满足时间条件
								dis = raw_respawn.valueOf() - now.valueOf();
								hoverDateBegin = dateFormat(raw_respawn);
								if (currentET < 3) {
									// 0~3点
									hoverDateEnd = dateFormat(currentEDStartAt + 3 * oneET);
									hoverDuration = '持续' + durationFormat(currentEDStartAt + 3 * oneET - raw_respawn);
								} else {
									// 17~24点
									hoverDateEnd = dateFormat(currentEDStartAt + oneED + 3 * oneET);
									hoverDuration = '持续' + durationFormat(currentEDStartAt + oneED + 3 * oneET - raw_respawn);
								}
							} else {
								// 若进入刷新时间后尚未满足时间条件
								dis = currentEDStartAt + 17 * oneET - now.valueOf();
								hoverDateBegin = dateFormat(currentEDStartAt + 17 * oneET);
								hoverDateEnd = dateFormat(currentEDStartAt + oneED + 3 * oneET);
								hoverDuration = '持续' + durationFormat((currentEDStartAt + oneED + 3 * oneET) - (currentEDStartAt + 17 * oneET));
							}
						} else {
							// 若进入刷新时间后尚未处于满月期，则寻找下一次满月期
							if (erozeaDateCal(raw_respawn) < 16 || (erozeaDateCal(raw_respawn) == 16 && currentET < 17)) {
								dis = Math.trunc(raw_respawn.valueOf() / (32 * oneED)) * (32 * oneED) + 15 * oneED + 17 * oneET - now.valueOf();
								hoverDateBegin = dateFormat(Math.trunc(raw_respawn.valueOf() / (32 * oneED)) * (32 * oneED) + 15 * oneED + 17 * oneET);
								hoverDateEnd = dateFormat(Math.trunc(raw_respawn.valueOf() / (32 * oneED)) * (32 * oneED) + 16 * oneED + 3 * oneET);
							} else {
								dis = (Math.trunc(raw_respawn.valueOf() / (32 * oneED)) + 1) * (32 * oneED) + 15 * oneED + 17 * oneET - now.valueOf();
								hoverDateBegin = dateFormat((Math.trunc(raw_respawn.valueOf() / (32 * oneED)) + 1) * (32 * oneED) + 15 * oneED + 17 * oneET);
								hoverDateEnd = dateFormat((Math.trunc(raw_respawn.valueOf() / (32 * oneED)) + 1) * (32 * oneED) + 16 * oneED + 3 * oneET);
							}
							hoverDuration = '持续' + durationFormat(10 * oneET);
						}
					} else {
						// 若当前已经进入刷新时间，则判断是否已经处于满月期
						if ((erozeaDateCal(now) == 16 && currentET >= 17) || (erozeaDateCal(now) > 16 && erozeaDateCal(now) < 20) || (erozeaDateCal(now) == 20 && currentET < 3)) {
							// 若当前已经处于满月期，则判断是否满足时间条件
							if (currentET >= 17 || currentET < 3) {
								// 若当前已经满足时间条件
								status = '当前触发有效';
								disSuffix = '后失效';
								if (erozeaDateCal(now) == 16) {
									// 第1天17~24点
									if (raw_respawn < currentEDStartAt + 17 * oneET) {
										hoverDateBegin = dateFormat(currentEDStartAt + 17 * oneET);
										hoverDuration = '持续' + durationFormat(10 * oneET);
									} else {
										hoverDateBegin = dateFormat(raw_respawn);
										hoverDuration = '持续' + durationFormat(currentEDStartAt + oneED + 3 * oneET - raw_respawn);
									}
									dis = currentEDStartAt + oneED + 3 * oneET - now.valueOf();
									hoverDateEnd = dateFormat(currentEDStartAt + oneED + 3 * oneET);
								} else if (erozeaDateCal(now) < 20) {
									if (currentET < 3) {
										// 第2/3/4天的0~3点
										if (raw_respawn < currentEDStartAt - oneED + 17 * oneET) {
											hoverDateBegin = dateFormat(currentEDStartAt - oneED + 17 * oneET);
											hoverDuration = '持续' + durationFormat(10 * oneET);
										} else {
											hoverDateBegin = dateFormat(raw_respawn);
											hoverDuration = '持续' + durationFormat(currentEDStartAt + 3 * oneET - raw_respawn);
										}
										dis = currentEDStartAt + 3 * oneET - now.valueOf();
										hoverDateEnd = dateFormat(currentEDStartAt + 3 * oneET);
									} else {
										// 第2/3/4天17~24点
										if (raw_respawn < currentEDStartAt + 17 * oneET) {
											hoverDateBegin = dateFormat(currentEDStartAt + 17 * oneET);
											hoverDuration = '持续' + durationFormat(10 * oneET);
										} else {
											hoverDateBegin = dateFormat(raw_respawn);
											hoverDuration = '持续' + durationFormat(currentEDStartAt + oneED + 3 * oneET - raw_respawn);
										}
										dis = currentEDStartAt + oneED + 3 * oneET - now.valueOf();
										hoverDateEnd = dateFormat(currentEDStartAt + oneED + 3 * oneET);
									}
								} else {
									// 第5天的0~3点
									if (raw_respawn < currentEDStartAt - oneED + 17 * oneET) {
										hoverDateBegin = dateFormat(currentEDStartAt - oneED + 17 * oneET);
										hoverDuration = '持续' + durationFormat(10 * oneET);
									} else {
										hoverDateBegin = dateFormat(raw_respawn);
										hoverDuration = '持续' + durationFormat(currentEDStartAt + 3 * oneET - raw_respawn);
									}
									dis = currentEDStartAt + 3 * oneET - now.valueOf();
									hoverDateEnd = dateFormat(currentEDStartAt + 3 * oneET);
								}
							} else {
								// 若当前尚未满足时间条件
								status = '当前触发无效';
								dis = currentEDStartAt + 17 * oneET - now.valueOf();
								disSuffix = '后生效';
								hoverDateBegin = dateFormat(currentEDStartAt + 17 * oneET);
								if (erozeaDateCal(now) < 20) {
									hoverDateEnd = dateFormat(currentEDStartAt + oneED + 3 * oneET);
									hoverDuration = '持续' + durationFormat((currentEDStartAt + oneED + 3 * oneET) - (currentEDStartAt + 17 * oneET));
								} else {
									hoverDateEnd = dateFormat(currentEDStartAt + 3 * oneET);
									hoverDuration = '持续' + durationFormat((currentEDStartAt + 3 * oneET) - (currentEDStartAt - oneED + 17 * oneET));
								}
							}
						} else {
							// 若当前尚未处于满月期，则寻找下一次满月期
							status = '当前触发无效';
							disSuffix = '后生效';
							if (erozeaDateCal(now) < 16 || (erozeaDateCal(now) == 16 && currentET < 17)) {
								dis = Math.trunc(now.valueOf() / (32 * oneED)) * (32 * oneED) + 15 * oneED + 17 * oneET - now.valueOf();
								hoverDateBegin = dateFormat(Math.trunc(now.valueOf() / (32 * oneED)) * (32 * oneED) + 15 * oneED + 17 * oneET);
								hoverDateEnd = dateFormat(Math.trunc(now.valueOf() / (32 * oneED)) * (32 * oneED) + 16 * oneED + 3 * oneET);
							} else {
								dis = (Math.trunc(now.valueOf() / (32 * oneED)) + 1) * (32 * oneED) + 15 * oneED + 17 * oneET - now.valueOf();
								hoverDateBegin = dateFormat((Math.trunc(now.valueOf() / (32 * oneED)) + 1) * (32 * oneED) + 15 * oneED + 17 * oneET);
								hoverDateEnd = dateFormat((Math.trunc(now.valueOf() / (32 * oneED)) + 1) * (32 * oneED) + 16 * oneED + 3 * oneET);
							}
							hoverDuration = '持续' + durationFormat(10 * oneET);
						}
					}
				} else if (name == '巨大鳐') {
					// 首先判断月相，然后判断时间
					if (now < raw_respawn) {
						// 若当前尚未进入刷新时间，则判断进入刷新时间后是否处于满月期
						currentET = Math.trunc(raw_respawn.valueOf() % oneED / oneET);
						edAlreadyPassed = Math.trunc(raw_respawn.valueOf() / oneED);
						currentEDStartAt = edAlreadyPassed * oneED;
						currentEDEndAt = (edAlreadyPassed + 1) * oneED;

						status = '当前触发无效';
						disSuffix = '后生效';
						if ((erozeaDateCal(raw_respawn) == 16 && currentET >= 12) || (erozeaDateCal(raw_respawn) > 16 && erozeaDateCal(raw_respawn) < 20) || (erozeaDateCal(raw_respawn) == 20 && currentET < 12)) {
							// 若进入刷新时间后已经处于满月期
							dis = raw_respawn.valueOf() - now.valueOf();
							hoverDateBegin = dateFormat(raw_respawn);
							hoverDateEnd = dateFormat(currentEDStartAt + 12 * oneET);
							hoverDuration = '持续' + durationFormat(currentEDStartAt + 12 * oneET - raw_respawn);
						} else {
							// 若进入刷新时间后尚未处于满月期，则寻找下一次满月期
							if (erozeaDateCal(raw_respawn) < 16 || (erozeaDateCal(raw_respawn) == 16 && currentET < 12)) {
								dis = Math.trunc(raw_respawn.valueOf() / (32 * oneED)) * (32 * oneED) + 15 * oneED + 12 * oneET - now.valueOf();
								hoverDateBegin = dateFormat(Math.trunc(raw_respawn.valueOf() / (32 * oneED)) * (32 * oneED) + 15 * oneED + 12 * oneET);
								hoverDateEnd = dateFormat(Math.trunc(raw_respawn.valueOf() / (32 * oneED)) * (32 * oneED) + 19 * oneED + 12 * oneET);
							} else {
								dis = (Math.trunc(raw_respawn.valueOf() / (32 * oneED)) + 1) * (32 * oneED) + 15 * oneED + 12 * oneET - now.valueOf();
								hoverDateBegin = dateFormat((Math.trunc(raw_respawn.valueOf() / (32 * oneED)) + 1) * (32 * oneED) + 15 * oneED + 12 * oneET);
								hoverDateEnd = dateFormat((Math.trunc(raw_respawn.valueOf() / (32 * oneED)) + 1) * (32 * oneED) + 19 * oneED + 12 * oneET);
							}
							hoverDuration = '持续' + durationFormat(4 * oneED);
						}
					} else {
						// 若当前已经进入刷新时间，则判断是否已经处于满月期
						if ((erozeaDateCal(now) == 16 && currentET >= 12) || (erozeaDateCal(now) > 16 && erozeaDateCal(now) < 20) || (erozeaDateCal(now) == 20 && currentET < 12)) {
							// 若当前已经处于满月期
							status = '当前触发有效';
							dis = Math.trunc(now.valueOf() / (32 * oneED)) * (32 * oneED) + 19 * oneED + 12 * oneET - now.valueOf();
							disSuffix = '后失效';
							if (raw_respawn < Math.trunc(now.valueOf() / (32 * oneED)) * (32 * oneED) + 15 * oneED + 12 * oneET) {
								hoverDateBegin = dateFormat(Math.trunc(now.valueOf() / (32 * oneED)) * (32 * oneED) + 15 * oneED + 12 * oneET);
								hoverDuration = '持续' + durationFormat(4 * oneED);
							} else {
								hoverDateBegin = dateFormat(raw_respawn);
								hoverDuration = '持续' + durationFormat(Math.trunc(now.valueOf() / (32 * oneED)) * (32 * oneED) + 19 * oneED + 12 * oneET - raw_respawn);
							}
							hoverDateEnd = dateFormat(Math.trunc(now.valueOf() / (32 * oneED)) * (32 * oneED) + 19 * oneED + 12 * oneET);
						} else {
							// 若当前尚未处于满月期，则寻找下一次满月期
							status = '当前触发无效';
							disSuffix = '后生效';
							if (erozeaDateCal(now) < 16 || (erozeaDateCal(now) == 16 && currentET < 12)) {
								dis = Math.trunc(now.valueOf() / (32 * oneED)) * (32 * oneED) + 15 * oneED + 12 * oneET - now.valueOf();
								hoverDateBegin = dateFormat(Math.trunc(now.valueOf() / (32 * oneED)) * (32 * oneED) + 15 * oneED + 12 * oneET);
								hoverDateEnd = dateFormat(Math.trunc(now.valueOf() / (32 * oneED)) * (32 * oneED) + 19 * oneED + 12 * oneET);
							} else {
								dis = (Math.trunc(now.valueOf() / (32 * oneED)) + 1) * (32 * oneED) + 15 * oneED + 12 * oneET - now.valueOf();
								hoverDateBegin = dateFormat((Math.trunc(now.valueOf() / (32 * oneED)) + 1) * (32 * oneED) + 15 * oneED + 12 * oneET);
								hoverDateEnd = dateFormat((Math.trunc(now.valueOf() / (32 * oneED)) + 1) * (32 * oneED) + 19 * oneED + 12 * oneET);
							}
							hoverDuration = '持续' + durationFormat(4 * oneED);
						}
					}
				}
				dis = disFormat(dis) + disSuffix;
				if (name == '夺心魔') dis += ' <img src="https://oss.coinaqrs.com/image/icon/newmoon.png" />';
				if (name == '咕尔呱洛斯' || name == '巨大鳐') dis += ' <img src="https://oss.coinaqrs.com/image/icon/fullmoon.png" />';
			} else if (standard[j].trigger_type == 'weather') {
				// 触发类型：天气（指有规定艾欧泽亚天气条件限制）

				// 伽洛克：连续现实时间200分钟非小雨/暴雨天气
				// 计算结果范围在[0,90)
				// 雷德罗巨蛇：连续现实时间30分钟小雨天气
				// 计算结果范围在[5,20)
				// 虚无探索者：碧空/晴朗天气
				// 计算结果范围在[0,60)

				const eightETHour = 8 * 175 * 1000; // 8个艾欧泽亚小时换算现实时间毫秒数
				let currentWeatherStartAt = new Date(Math.trunc(now.valueOf() / eightETHour) * eightETHour);
				let currentWeatherEndAt = new Date(Math.trunc(now.valueOf() / eightETHour + 1) * eightETHour - 1000);
				let currentSameWeatherStartAt;
				let currentSameWeatherEndAt;
				let i, j;
				if (name == '虚无探索者') {
					if (now < raw_respawn) {
						// 如果恶名精英还在冷却中
						status = '当前触发无效';
						disSuffix = '后生效';
						currentWeatherStartAt = new Date(Math.trunc(raw_respawn.valueOf() / eightETHour) * eightETHour);
						currentWeatherEndAt = new Date(Math.trunc(raw_respawn.valueOf() / eightETHour + 1) * eightETHour - 1000);
						if (weatherForecast(raw_respawn) < 60) {
							// 当前时间满足天气条件的情况
							for (i = 0; weatherForecast(currentWeatherStartAt.valueOf() - i * eightETHour) < 60; i++);
							i--;
							currentSameWeatherStartAt = currentWeatherStartAt.valueOf() - i * eightETHour;
							for (i = 0; weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 60; i++);
							i--;
							currentSameWeatherEndAt = currentWeatherEndAt.valueOf() + i * eightETHour;
							dis = raw_respawn.valueOf() - now.valueOf();
							hoverDateBegin = dateFormat(raw_respawn);
							hoverDateEnd = dateFormat(currentSameWeatherEndAt);
							hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - raw_respawn.valueOf());
						} else {
							// 当前时间不满足天气条件的情况
							for (i = 1; !(weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 60); i++);
							currentSameWeatherStartAt = currentWeatherStartAt.valueOf() + i * eightETHour;
							for (; weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 60; i++);
							i--;
							currentSameWeatherEndAt = currentWeatherEndAt.valueOf() + i * eightETHour;
							dis = currentSameWeatherStartAt.valueOf() - now.valueOf();
							hoverDateBegin = dateFormat(currentSameWeatherStartAt);
							hoverDateEnd = dateFormat(currentSameWeatherEndAt);
							hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt - currentSameWeatherStartAt);
						}
					} else {
						// 如果恶名精英已经冷却结束
						if (weatherForecast(now) < 60) {
							// 当前时间满足天气条件的情况
							for (i = 0; weatherForecast(currentWeatherStartAt.valueOf() - i * eightETHour) < 60; i++);
							i--;
							currentSameWeatherStartAt = currentWeatherStartAt.valueOf() - i * eightETHour;
							for (i = 0; weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 60; i++);
							i--;
							currentSameWeatherEndAt = currentWeatherEndAt.valueOf() + i * eightETHour;
							dis = currentSameWeatherEndAt.valueOf() - now.valueOf();
							status = '当前触发有效';
							disSuffix = '后失效';
							// 判断是否在有效触发期中途进入刷新时间
							if (raw_respawn > currentSameWeatherStartAt) {
								hoverDateBegin = dateFormat(raw_respawn);
								hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - raw_respawn.valueOf());
							} else {
								hoverDateBegin = dateFormat(currentSameWeatherStartAt);
								hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf());
							}
							hoverDateEnd = dateFormat(currentSameWeatherEndAt);
						} else {
							// 当前时间不满足天气条件的情况
							for (i = 1; !(weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 60); i++);
							currentSameWeatherStartAt = currentWeatherStartAt.valueOf() + i * eightETHour;
							for (; weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 60; i++);
							i--;
							currentSameWeatherEndAt = currentWeatherEndAt.valueOf() + i * eightETHour;
							dis = currentSameWeatherStartAt.valueOf() - now.valueOf();
							status = '当前触发无效';
							disSuffix = '后生效';
							hoverDateBegin = dateFormat(currentSameWeatherStartAt);
							hoverDateEnd = dateFormat(currentSameWeatherEndAt);
							hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt - currentSameWeatherStartAt);
						}
					}
					dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/fsh.png" />';
				} else if (name == '雷德罗巨蛇') {
					const thirtyMinutes = 30 * 60 * 1000 - 1000;
					if (now < raw_respawn) {
						// 如果恶名精英还在冷却中
						status = '当前触发无效';
						disSuffix = '后生效';
						currentWeatherStartAt = new Date(Math.trunc(raw_respawn.valueOf() / eightETHour) * eightETHour);
						currentWeatherEndAt = new Date(Math.trunc(raw_respawn.valueOf() / eightETHour + 1) * eightETHour - 1000);
						if (weatherForecast(raw_respawn) >= 5 && weatherForecast(raw_respawn) < 20) {
							// 当前已经满足天气条件的情况
							for (i = 0; weatherForecast(currentWeatherStartAt.valueOf() - i * eightETHour) >= 5 && weatherForecast(currentWeatherStartAt.valueOf() - i * eightETHour) < 20; i++);
							i--; // 找到当前雨天的开始时间
							currentSameWeatherStartAt = new Date(currentWeatherStartAt.valueOf() - i * eightETHour);
							for (i = 0; weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) >= 5 && weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 20; i++);
							i--; // 找到当前雨天的结束时间
							currentSameWeatherEndAt = new Date(currentWeatherEndAt.valueOf() + i * eightETHour);
							if ((currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf() + 1000) / eightETHour < 2) {
								// 如果持续不足2个雨天
								i = 1;
								// 寻找下一个持续至少2个雨天的开始时间
								while (true) {
									for (; !(weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) >= 5 && weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 20); i++); // 找到未来下一个雨天的开始时间
									currentSameWeatherStartAt = currentWeatherStartAt.valueOf() + i * eightETHour;
									for (j = i + 1; weatherForecast(currentWeatherStartAt.valueOf() + j * eightETHour) >= 5 && weatherForecast(currentWeatherStartAt.valueOf() + j * eightETHour) < 20; j++);  // 找到未来下一个雨天的结束时间(j代表未来第几个天气)
									if (j - i < 2) { // 如果结束时间减去开始时间得出结论不足2个连续雨天
										i = j + 1; // 则从j开始继续找下一个雨天开始
										continue;
									}
									j--; // j代表连续雨天中的最后一个雨天是第几个雨天
									currentSameWeatherStartAt = currentSameWeatherStartAt.valueOf() + thirtyMinutes;
									currentSameWeatherEndAt = currentWeatherEndAt.valueOf() + j * eightETHour;
									dis = currentSameWeatherStartAt.valueOf() - now.valueOf();
									hoverDateBegin = dateFormat(currentSameWeatherStartAt);
									hoverDateEnd = dateFormat(currentSameWeatherEndAt);
									hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf());
									break;
								}
							} else {
								// 如果持续至少2个雨天
								currentSameWeatherStartAt = currentSameWeatherStartAt.valueOf() + thirtyMinutes;
								// 判断进入刷新时间时是否已经处于有效触发状态，从而判断具体相距时间
								if (raw_respawn < currentSameWeatherStartAt) {
									dis = currentSameWeatherStartAt.valueOf() - now.valueOf();
									hoverDateBegin = dateFormat(currentSameWeatherStartAt);
									hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf());
								} else {
									dis = raw_respawn.valueOf() - now.valueOf();
									hoverDateBegin = dateFormat(raw_respawn);
									hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - raw_respawn.valueOf());
								}
								hoverDateEnd = dateFormat(currentSameWeatherEndAt);
							}
						} else {
							// 当前尚未满足天气条件的情况
							i = 1;
							// 寻找下一个持续至少2个雨天的开始时间
							while (true) {
								for (; !(weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) >= 5 && weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 20); i++); // 找到未来下一个雨天的开始时间
								currentSameWeatherStartAt = currentWeatherStartAt.valueOf() + i * eightETHour;
								for (j = i + 1; weatherForecast(currentWeatherStartAt.valueOf() + j * eightETHour) >= 5 && weatherForecast(currentWeatherStartAt.valueOf() + j * eightETHour) < 20; j++);  // 找到未来下一个雨天的结束时间(j代表未来第几个天气)
								if (j - i < 2) { // 如果结束时间减去开始时间得出结论不足2个连续雨天
									i = j + 1; // 则从j开始继续找下一个雨天开始
									continue;
								}
								j--; // j代表连续雨天中的最后一个雨天是第几个雨天
								currentSameWeatherStartAt = currentSameWeatherStartAt.valueOf() + thirtyMinutes;
								currentSameWeatherEndAt = currentWeatherEndAt.valueOf() + j * eightETHour;
								dis = currentSameWeatherStartAt.valueOf() - now.valueOf();
								hoverDateBegin = dateFormat(currentSameWeatherStartAt);
								hoverDateEnd = dateFormat(currentSameWeatherEndAt);
								hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf());
								break;
							}
						}
					} else {
						// 如果恶名精英已经冷却结束
						if (weatherForecast(now) >= 5 && weatherForecast(now) < 20) {
							// 当前时间满足天气条件的情况
							for (i = 0; weatherForecast(currentWeatherStartAt.valueOf() - i * eightETHour) >= 5 && weatherForecast(currentWeatherStartAt.valueOf() - i * eightETHour) < 20; i++);
							i--; // 找到当前雨天的开始时间
							currentSameWeatherStartAt = new Date(currentWeatherStartAt.valueOf() - i * eightETHour);
							for (i = 0; weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) >= 5 && weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 20; i++);
							i--; // 找到当前雨天的结束时间
							currentSameWeatherEndAt = new Date(currentWeatherEndAt.valueOf() + i * eightETHour);
							if ((currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf() + 1000) / eightETHour < 2) {
								// 如果持续不足2个雨天
								i = 1;
								// 寻找下一个持续至少2个雨天的开始时间
								while (true) {
									for (; !(weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) >= 5 && weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 20); i++); // 找到未来下一个雨天的开始时间
									currentSameWeatherStartAt = currentWeatherStartAt.valueOf() + i * eightETHour;
									for (j = i + 1; weatherForecast(currentWeatherStartAt.valueOf() + j * eightETHour) >= 5 && weatherForecast(currentWeatherStartAt.valueOf() + j * eightETHour) < 20; j++);  // 找到未来下一个雨天的结束时间(j代表未来第几个天气)
									if (j - i < 2) { // 如果结束时间减去开始时间得出结论不足2个连续雨天
										i = j + 1; // 则从j开始继续找下一个雨天开始
										continue;
									}
									j--; // j代表连续雨天中的最后一个雨天是第几个雨天
									currentSameWeatherStartAt = currentSameWeatherStartAt.valueOf() + thirtyMinutes;
									currentSameWeatherEndAt = currentWeatherEndAt.valueOf() + j * eightETHour;
									status = '当前触发无效';
									dis = currentSameWeatherStartAt.valueOf() - now.valueOf();
									disSuffix = '后生效';
									hoverDateBegin = dateFormat(currentSameWeatherStartAt);
									hoverDateEnd = dateFormat(currentSameWeatherEndAt);
									hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf());
									break;
								}
							} else {
								// 如果持续至少2个雨天
								currentSameWeatherStartAt = currentSameWeatherStartAt.valueOf() + thirtyMinutes;
								if (now < currentSameWeatherStartAt) {
									status = '当前触发无效';
									dis = currentSameWeatherStartAt.valueOf() - now.valueOf();
									disSuffix = '后生效';
								} else {
									status = '当前触发有效';
									dis = currentSameWeatherEndAt.valueOf() - now.valueOf();
									disSuffix = '后失效';
								}
								hoverDateBegin = dateFormat(currentSameWeatherStartAt);
								hoverDateEnd = dateFormat(currentSameWeatherEndAt);
								hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf());
							}
						} else {
							// 当前时间不满足天气条件的情况
							i = 1;
							// 寻找下一个持续至少2个雨天的开始时间
							while (true) {
								for (; !(weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) >= 5 && weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 20); i++); // 找到未来下一个雨天的开始时间
								currentSameWeatherStartAt = currentWeatherStartAt.valueOf() + i * eightETHour;
								for (j = i + 1; weatherForecast(currentWeatherStartAt.valueOf() + j * eightETHour) >= 5 && weatherForecast(currentWeatherStartAt.valueOf() + j * eightETHour) < 20; j++);  // 找到未来下一个雨天的结束时间(j代表未来第几个天气)
								if (j - i < 2) { // 如果结束时间减去开始时间得出结论不足2个连续雨天
									i = j + 1; // 则从j开始继续找下一个雨天开始
									continue;
								}
								j--; // j代表连续雨天中的最后一个雨天是第几个雨天
								currentSameWeatherStartAt = currentSameWeatherStartAt.valueOf() + thirtyMinutes;
								currentSameWeatherEndAt = currentWeatherEndAt.valueOf() + j * eightETHour;
								status = '当前触发无效';
								dis = currentSameWeatherStartAt.valueOf() - now.valueOf();
								disSuffix = '后生效';
								hoverDateBegin = dateFormat(currentSameWeatherStartAt);
								hoverDateEnd = dateFormat(currentSameWeatherEndAt);
								hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf());
								break;
							}
						}
					}
					dis = disFormat(dis) + disSuffix + ' <img src="https://oss.coinaqrs.com/image/icon/rainny.png" />';
				} else if (name == '伽洛克') {
					const twoHundredMinutes = 200 * 60 * 1000 - 1000;
					if (now < raw_respawn) {
						// 如果恶名精英还在冷却中
						status = '当前触发无效';
						disSuffix = '后生效';
						currentWeatherStartAt = new Date(Math.trunc(raw_respawn.valueOf() / eightETHour) * eightETHour);
						currentWeatherEndAt = new Date(Math.trunc(raw_respawn.valueOf() / eightETHour + 1) * eightETHour - 1000);
						if (weatherForecast(raw_respawn) < 90) {
							// 当前已经满足天气条件的情况
							for (i = 0; weatherForecast(currentWeatherStartAt.valueOf() - i * eightETHour) < 90; i++);
							i--; // 找到当前非雨的开始时间
							currentSameWeatherStartAt = new Date(currentWeatherStartAt.valueOf() - i * eightETHour);
							for (i = 0; weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 90; i++);
							i--; // 找到当前非雨的结束时间
							currentSameWeatherEndAt = new Date(currentWeatherEndAt.valueOf() + i * eightETHour);
							if ((currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf() + 1000) / eightETHour < 9) {
								// 如果持续不足9个非雨
								i = 1;
								// 寻找下一个持续至少9个非雨的开始时间
								while (true) {
									for (; !(weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 90); i++); // 找到未来下一个非雨的开始时间
									currentSameWeatherStartAt = currentWeatherStartAt.valueOf() + i * eightETHour;
									for (j = i + 1; weatherForecast(currentWeatherStartAt.valueOf() + j * eightETHour) < 90; j++);  // 找到未来下一个非雨的结束时间(j代表未来第几个天气)
									if (j - i < 9) { // 如果结束时间减去开始时间得出结论不足9个连续非雨
										i = j + 1; // 则从j开始继续找下一个非雨开始
										continue;
									}
									j--; // j代表连续非雨中的最后一个非雨是第几个非雨
									currentSameWeatherStartAt = currentSameWeatherStartAt.valueOf() + twoHundredMinutes;
									currentSameWeatherEndAt = currentWeatherEndAt.valueOf() + j * eightETHour;
									dis = currentSameWeatherStartAt.valueOf() - now.valueOf();
									hoverDateBegin = dateFormat(currentSameWeatherStartAt);
									hoverDateEnd = dateFormat(currentSameWeatherEndAt);
									hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf());
									break;
								}
							} else {
								// 如果持续至少9个非雨
								currentSameWeatherStartAt = currentSameWeatherStartAt.valueOf() + twoHundredMinutes;
								// 判断进入刷新时间时是否已经处于有效触发状态，从而判断具体相距时间
								if (raw_respawn < currentSameWeatherStartAt) {
									dis = currentSameWeatherStartAt.valueOf() - now.valueOf();
									hoverDateBegin = dateFormat(currentSameWeatherStartAt);
									hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf());
								} else {
									dis = raw_respawn.valueOf() - now.valueOf();
									hoverDateBegin = dateFormat(raw_respawn);
									hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - raw_respawn.valueOf());
								}
								hoverDateEnd = dateFormat(currentSameWeatherEndAt);
							}
						} else {
							// 当前尚未满足天气条件的情况
							i = 1;
							// 寻找下一个持续至少9个非雨的开始时间
							while (true) {
								for (; !(weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 90); i++); // 找到未来下一个非雨的开始时间
								currentSameWeatherStartAt = currentWeatherStartAt.valueOf() + i * eightETHour;
								for (j = i + 1; weatherForecast(currentWeatherStartAt.valueOf() + j * eightETHour) < 90; j++);  // 找到未来下一个非雨的结束时间(j代表未来第几个天气)
								if (j - i < 9) { // 如果结束时间减去开始时间得出结论不足9个连续非雨
									i = j + 1; // 则从j开始继续找下一个非雨开始
									continue;
								}
								j--; // j代表连续非雨中的最后一个非雨是第几个非雨
								currentSameWeatherStartAt = currentSameWeatherStartAt.valueOf() + twoHundredMinutes;
								currentSameWeatherEndAt = currentWeatherEndAt.valueOf() + j * eightETHour;
								dis = currentSameWeatherStartAt.valueOf() - now.valueOf();
								hoverDateBegin = dateFormat(currentSameWeatherStartAt);
								hoverDateEnd = dateFormat(currentSameWeatherEndAt);
								hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf());
								break;
							}
						}
					} else {
						// 如果恶名精英已经冷却结束
						if (weatherForecast(now) < 90) {
							// 当前时间满足天气条件的情况
							for (i = 0; weatherForecast(currentWeatherStartAt.valueOf() - i * eightETHour) < 90; i++);
							i--; // 找到当前非雨的开始时间
							currentSameWeatherStartAt = new Date(currentWeatherStartAt.valueOf() - i * eightETHour);
							for (i = 0; weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 90; i++);
							i--; // 找到当前非雨的结束时间
							currentSameWeatherEndAt = new Date(currentWeatherEndAt.valueOf() + i * eightETHour);
							if ((currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf() + 1000) / eightETHour < 9) {
								// 如果持续不足9个非雨
								i = 1;
								// 寻找下一个持续至少9个非雨的开始时间
								while (true) {
									for (; !(weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 90); i++); // 找到未来下一个非雨的开始时间
									currentSameWeatherStartAt = currentWeatherStartAt.valueOf() + i * eightETHour;
									for (j = i + 1; weatherForecast(currentWeatherStartAt.valueOf() + j * eightETHour) < 90; j++);  // 找到未来下一个非雨的结束时间(j代表未来第几个天气)
									if (j - i < 9) { // 如果结束时间减去开始时间得出结论不足9个连续非雨
										i = j + 1; // 则从j开始继续找下一个非雨开始
										continue;
									}
									j--; // j代表连续非雨中的最后一个非雨是第几个非雨
									currentSameWeatherStartAt = currentSameWeatherStartAt.valueOf() + twoHundredMinutes;
									currentSameWeatherEndAt = currentWeatherEndAt.valueOf() + j * eightETHour;
									status = '当前触发无效';
									dis = currentSameWeatherStartAt.valueOf() - now.valueOf();
									disSuffix = '后生效';
									hoverDateBegin = dateFormat(currentSameWeatherStartAt);
									hoverDateEnd = dateFormat(currentSameWeatherEndAt);
									hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf());
									break;
								}
							} else {
								// 如果持续至少9个非雨
								currentSameWeatherStartAt = currentSameWeatherStartAt.valueOf() + twoHundredMinutes;
								if (now < currentSameWeatherStartAt) {
									status = '当前触发无效';
									dis = currentSameWeatherStartAt.valueOf() - now.valueOf();
									disSuffix = '后生效';
								} else {
									status = '当前触发有效';
									dis = currentSameWeatherEndAt.valueOf() - now.valueOf();
									disSuffix = '后失效';
								}
								hoverDateBegin = dateFormat(currentSameWeatherStartAt);
								hoverDateEnd = dateFormat(currentSameWeatherEndAt);
								hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf());
							}
						} else {
							// 当前时间不满足天气条件的情况
							i = 1;
							// 寻找下一个持续至少9个非雨的开始时间
							while (true) {
								for (; !(weatherForecast(currentWeatherStartAt.valueOf() + i * eightETHour) < 90); i++); // 找到未来下一个非雨的开始时间
								currentSameWeatherStartAt = currentWeatherStartAt.valueOf() + i * eightETHour;
								for (j = i + 1; weatherForecast(currentWeatherStartAt.valueOf() + j * eightETHour) < 90; j++);  // 找到未来下一个非雨的结束时间(j代表未来第几个天气)
								if (j - i < 9) { // 如果结束时间减去开始时间得出结论不足9个连续非雨
									i = j + 1; // 则从j开始继续找下一个非雨开始
									continue;
								}
								j--; // j代表连续非雨中的最后一个非雨是第几个非雨
								currentSameWeatherStartAt = currentSameWeatherStartAt.valueOf() + twoHundredMinutes;
								currentSameWeatherEndAt = currentWeatherEndAt.valueOf() + j * eightETHour;
								status = '当前触发无效';
								dis = currentSameWeatherStartAt.valueOf() - now.valueOf();
								disSuffix = '后生效';
								hoverDateBegin = dateFormat(currentSameWeatherStartAt);
								hoverDateEnd = dateFormat(currentSameWeatherEndAt);
								hoverDuration = '持续' + durationFormat(currentSameWeatherEndAt.valueOf() - currentSameWeatherStartAt.valueOf());
								break;
							}
						}
					}
					dis = disFormat(dis) + disSuffix + ' <img src="https://oss.coinaqrs.com/image/icon/sunny.png" />';
				}
			} else {
				// 触发类型：混合（指不符合以上所有类型的特殊个体）
				const oneET = 175 * 1000;
				const oneED = 70 * 60 * 1000; // 艾欧泽亚时间1天换算为现实时间
				let timestampms; // 当前时间戳
				if (now < raw_respawn) {
					timestampms = raw_respawn.valueOf();
				} else {
					timestampms = now.valueOf();
				}
				const currentET = Math.trunc(timestampms % oneED / oneET); // 当前艾欧泽亚小时

				const edAlreadyPassed = Math.trunc(timestampms / oneED); // 由时间起点至目前为止已经过去的完整艾欧泽亚日数
				const currentEDStartAt = edAlreadyPassed * oneED; // 当前艾欧泽亚日0点对应的本地时间
				const currentEDEndAt = (edAlreadyPassed + 1) * oneED; // 当前艾欧泽亚日24点对应的本地时间

				let i = 0, j = 0;

				// 布弗鲁：碧空/晴朗天气，并且在艾欧泽亚时间9-17点之间
				// 天气计算结果范围在[0,60)

				if (name == '刚德瑞瓦') {
					if (now < raw_respawn) {
						// 如果恶名精英还在冷却中
						status = '当前触发无效';
						disSuffix = '后生效';
						if (erozeaHourCal(raw_respawn) < 2) {
							// 刷新时间处于ET0~2，不符合时间条件
							dis = currentEDStartAt + 2 * oneET - now.valueOf();
							hoverDateBegin = dateFormat(currentEDStartAt + 2 * oneET);
							hoverDateEnd = dateFormat(currentEDStartAt + 4 * oneET);
							hoverDuration = '持续' + durationFormat(2 * oneET);
							dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/min.png" />';
						} else if (erozeaHourCal(raw_respawn) < 4) {
							// 刷新时间处于ET2~4，符合皇金矿的时间条件
							dis = raw_respawn.valueOf() - now.valueOf();
							hoverDateBegin = dateFormat(raw_respawn);
							hoverDateEnd = dateFormat(currentEDStartAt + 4 * oneET);
							hoverDuration = '持续' + durationFormat(currentEDStartAt + 4 * oneET - raw_respawn.valueOf());
							dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/min.png" />';
						} else if (erozeaHourCal(raw_respawn) < 6) {
							// 刷新时间处于ET4~6，符合星极花的时间条件
							dis = raw_respawn.valueOf() - now.valueOf();
							hoverDateBegin = dateFormat(raw_respawn);
							hoverDateEnd = dateFormat(currentEDStartAt + 6 * oneET);
							hoverDuration = '持续' + durationFormat(currentEDStartAt + 6 * oneET - raw_respawn.valueOf());
							dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/bot.png" />';
						} else if (erozeaHourCal(raw_respawn) < 14) {
							// 刷新时间处于ET6~14，不符合时间条件
							dis = currentEDStartAt + 14 * oneET - now.valueOf();
							hoverDateBegin = dateFormat(currentEDStartAt + 14 * oneET);
							hoverDateEnd = dateFormat(currentEDStartAt + 16 * oneET);
							hoverDuration = '持续' + durationFormat(2 * oneET);
							dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/min.png" />';
						} else if (erozeaHourCal(raw_respawn) < 16) {
							// 刷新时间处于ET14~16，符合皇金矿的时间条件
							dis = raw_respawn.valueOf() - now.valueOf();
							hoverDateBegin = dateFormat(raw_respawn);
							hoverDateEnd = dateFormat(currentEDStartAt + 16 * oneET);
							hoverDuration = '持续' + durationFormat(currentEDStartAt + 16 * oneET - raw_respawn.valueOf());
							dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/min.png" />';
						} else if (erozeaHourCal(raw_respawn) < 18) {
							// 刷新时间处于ET16~18，符合星极花的时间条件
							dis = raw_respawn.valueOf() - now.valueOf();
							hoverDateBegin = dateFormat(raw_respawn);
							hoverDateEnd = dateFormat(currentEDStartAt + 18 * oneET);
							hoverDuration = '持续' + durationFormat(currentEDStartAt + 18 * oneET - raw_respawn.valueOf());
							dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/bot.png" />';
						} else {
							// 刷新时间处于ET18~24，不符合时间条件
							dis = currentEDStartAt + oneED + 2 * oneET - now.valueOf();
							hoverDateBegin = dateFormat(currentEDStartAt + oneED + 2 * oneET);
							hoverDateEnd = dateFormat(currentEDStartAt + oneED + 4 * oneET);
							hoverDuration = '持续' + durationFormat(2 * oneET);
							dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/min.png" />';
						}
					} else {
						// 如果恶名精英已经冷却完成
						if (now < currentEDStartAt + 2 * oneET) {
							// 当前时间处于ET0~2，不符合时间条件
							status = '当前触发无效';
							dis = currentEDStartAt + 2 * oneET - now.valueOf();
							disSuffix = '后生效';
							hoverDateBegin = dateFormat(currentEDStartAt + 2 * oneET);
							hoverDateEnd = dateFormat(currentEDStartAt + 4 * oneET);
							hoverDuration = '持续' + durationFormat(2 * oneET);
							dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/min.png" />';
						} else if (now < currentEDStartAt + 4 * oneET) {
							// 当前时间处于ET2~4，符合皇金矿的时间条件
							status = '当前触发有效';
							dis = currentEDStartAt + 4 * oneET - now.valueOf();
							disSuffix = '后切换';
							if (raw_respawn < currentEDStartAt + 4 * oneET) {
								hoverDateBegin = dateFormat(currentEDStartAt + 2 * oneET);
								hoverDuration = '持续' + durationFormat(2 * oneET);
							} else {
								hoverDateBegin = dateFormat(raw_respawn);
								hoverDuration = '持续' + durationFormat(currentEDStartAt + 4 * oneET - raw_respawn.valueOf());
							}
							hoverDateEnd = dateFormat(currentEDStartAt + 4 * oneET);
							dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/min.png" />';
						} else if (now < currentEDStartAt + 6 * oneET) {
							// 当前时间处于ET4~6，符合星极花的时间条件
							status = '当前触发有效';
							dis = currentEDStartAt + 6 * oneET - now.valueOf();
							disSuffix = '后失效';
							if (raw_respawn < currentEDStartAt + 6 * oneET) {
								hoverDateBegin = dateFormat(currentEDStartAt + 4 * oneET);
								hoverDuration = '持续' + durationFormat(2 * oneET);
							} else {
								hoverDateBegin = dateFormat(raw_respawn);
								hoverDuration = '持续' + durationFormat(currentEDStartAt + 6 * oneET - raw_respawn.valueOf());
							}
							hoverDateEnd = dateFormat(currentEDStartAt + 6 * oneET);
							dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/bot.png" />';
						} else if (now < currentEDStartAt + 14 * oneET) {
							// 当前时间处于ET6~14，不符合时间条件
							status = '当前触发无效';
							dis = currentEDStartAt + 14 * oneET - now.valueOf();
							disSuffix = '后生效';
							hoverDateBegin = dateFormat(currentEDStartAt + 14 * oneET);
							hoverDateEnd = dateFormat(currentEDStartAt + 16 * oneET);
							hoverDuration = '持续' + durationFormat(2 * oneET);
							dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/min.png" />';
						} else if (now < currentEDStartAt + 16 * oneET) {
							// 当前时间处于ET14~16，符合皇金矿的时间条件
							status = '当前触发有效';
							dis = currentEDStartAt + 16 * oneET - now.valueOf();
							disSuffix = '后切换';
							if (raw_respawn < currentEDStartAt + 16 * oneET) {
								hoverDateBegin = dateFormat(currentEDStartAt + 14 * oneET);
								hoverDuration = '持续' + durationFormat(2 * oneET);
							} else {
								hoverDateBegin = dateFormat(raw_respawn);
								hoverDuration = '持续' + durationFormat(currentEDStartAt + 16 * oneET - raw_respawn.valueOf());
							}
							hoverDateEnd = dateFormat(currentEDStartAt + 16 * oneET);
							dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/min.png" />';
						} else if (now < currentEDStartAt + 18 * oneET) {
							// 当前时间处于ET16~18，符合星极花的时间条件
							status = '当前触发有效';
							dis = currentEDStartAt + 18 * oneET - now.valueOf();
							disSuffix = '后失效';
							if (raw_respawn < currentEDStartAt + 16 * oneET) {
								hoverDateBegin = dateFormat(currentEDStartAt + 16 * oneET);
								hoverDuration = '持续' + durationFormat(2 * oneET);
							} else {
								hoverDateBegin = dateFormat(raw_respawn);
								hoverDuration = '持续' + durationFormat(currentEDStartAt + 18 * oneET - raw_respawn.valueOf());
							}
							hoverDateEnd = dateFormat(currentEDStartAt + 18 * oneET);
							dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/bot.png" />';
						} else {
							// 当前时间处于ET18~24，不符合时间条件
							status = '当前触发无效';
							dis = currentEDStartAt + oneED + 2 * oneET - now.valueOf();
							disSuffix = '后生效';
							hoverDateBegin = dateFormat(currentEDStartAt + oneED + 2 * oneET);
							hoverDateEnd = dateFormat(currentEDStartAt + oneED + 4 * oneET);
							hoverDuration = '持续' + durationFormat(2 * oneET);
							dis = disFormat(dis) + disSuffix + '<img src="https://oss.coinaqrs.com/image/icon/min.png" />';
						}
					}
				} else if (name == '布弗鲁') {
					if (now < raw_respawn) {
						// 若布弗鲁尚未进入刷新期
						status = '当前触发无效';
						disSuffix = '后生效';
						if (weatherForecast(raw_respawn) < 60 && (currentET >= 9 && currentET < 17)) {
							// 若当前时间满足条件
							if (weatherForecast(currentEDStartAt + 8 * oneET) < 60) {
								// 若今日艾欧泽亚时间8点的天气为晴朗或碧空
								j += 1;
							}
							if (weatherForecast(currentEDStartAt + 16 * oneET) < 60) {
								// 若今日艾欧泽亚时间16点的天气为晴朗或碧空
								j += 2;
							}
							if (j == 1) {
								// 若今日只有艾欧泽亚时间8点的天气为晴朗或碧空，则8-16为有效期
								dis = currentEDStartAt + 16 * oneET - now.valueOf();
								if (raw_respawn < currentEDStartAt + 9 * oneET) {
									hoverDateBegin = dateFormat(currentEDStartAt + 9 * oneET);
									hoverDuration = '持续' + durationFormat(7 * oneET);
								} else {
									hoverDateBegin = dateFormat(raw_respawn);
									hoverDuration = '持续' + durationFormat(currentEDStartAt + 16 * oneET - raw_respawn.valueOf());
								}
								hoverDateEnd = dateFormat(currentEDStartAt + 16 * oneET);
							} else if (j == 2) {
								// 若今日只有艾欧泽亚时间16点的天气为晴朗或碧空，则16-17为有效期
								dis = currentEDStartAt + 17 * oneET - now.valueOf();
								if (raw_respawn < currentEDStartAt + 16 * oneET) {
									hoverDateBegin = dateFormat(currentEDStartAt + 16 * oneET);
									hoverDuration = '持续' + durationFormat(1 * oneET);
								} else {
									hoverDateBegin = dateFormat(raw_respawn);
									hoverDuration = '持续' + durationFormat(currentEDStartAt + 17 * oneET - raw_respawn.valueOf());
								}
								hoverDateEnd = dateFormat(currentEDStartAt + 17 * oneET);
							} else {
								// 若今日艾欧泽亚时间8点和16点的天气均为晴朗或碧空，则8-17为有效期
								dis = currentEDStartAt + 17 * oneET - now.valueOf();
								if (raw_respawn < currentEDStartAt + 9 * oneET) {
									hoverDateBegin = dateFormat(currentEDStartAt + 9 * oneET);
									hoverDuration = '持续' + durationFormat(8 * oneET);
								} else {
									hoverDateBegin = dateFormat(raw_respawn);
									hoverDuration = '持续' + durationFormat(currentEDStartAt + 17 * oneET - raw_respawn.valueOf());
								}
								hoverDateEnd = dateFormat(currentEDStartAt + 17 * oneET);
							}
						} else {
							// 若当前时间不满足条件
							for (i = 0, j = 0; j == 0; i++) {
								if (weatherForecast(currentEDStartAt + i * oneED + 8 * oneET) < 60) {
									// 若今日艾欧泽亚时间8点的天气为晴朗或碧空
									j += 1;
								}
								if (weatherForecast(currentEDStartAt + i * oneED + 16 * oneET) < 60) {
									// 若今日艾欧泽亚时间16点的天气为晴朗或碧空
									j += 2;
								}
								if (j == 0) continue;
								// 若今日艾欧泽亚时间8点或16点至少有一个晴朗或碧空则继续计算，否则直接进入下一轮循环
								if (j == 1) {
									// 若今日只有艾欧泽亚时间8点的天气为晴朗或碧空，则8-16为有效期
									dis = currentEDStartAt + i * oneED + 9 * oneET - now.valueOf();
									hoverDateBegin = dateFormat(currentEDStartAt + i * oneED + 9 * oneET);
									hoverDateEnd = dateFormat(currentEDStartAt + i * oneED + 16 * oneET);
									hoverDuration = '持续' + durationFormat(7 * oneET);
								} else if (j == 2) {
									// 若今日只有艾欧泽亚时间16点的天气为晴朗或碧空，则16-17为有效期
									dis = currentEDStartAt + i * oneED + 16 * oneET - now.valueOf();
									hoverDateBegin = dateFormat(currentEDStartAt + i * oneED + 16 * oneET);
									hoverDateEnd = dateFormat(currentEDStartAt + i * oneED + 17 * oneET);
									hoverDuration = '持续' + durationFormat(1 * oneET);
								} else {
									// 若今日艾欧泽亚时间8点和16点的天气均为晴朗或碧空，则8-17为有效期
									dis = currentEDStartAt + i * oneED + 9 * oneET - now.valueOf();
									hoverDateBegin = dateFormat(currentEDStartAt + i * oneED + 9 * oneET);
									hoverDateEnd = dateFormat(currentEDStartAt + i * oneED + 17 * oneET);
									hoverDuration = '持续' + durationFormat(8 * oneET);
								}
								if (i == 0 && ((j == 1 && currentET >= 16) || (j > 1 && currentET >= 17))) {
									j = 0;
									continue;
								}
								break;
							}
						}
					} else {
						// 若布弗鲁已经进入刷新期
						if (weatherForecast(now) < 60 && (currentET >= 9 && currentET < 17)) {
							// 若当前时间满足条件
							if (weatherForecast(currentEDStartAt + 8 * oneET) < 60) {
								// 若今日艾欧泽亚时间8点的天气为晴朗或碧空
								j += 1;
							}
							if (weatherForecast(currentEDStartAt + 16 * oneET) < 60) {
								// 若今日艾欧泽亚时间16点的天气为晴朗或碧空
								j += 2;
							}
							if (j == 1) {
								// 若今日只有艾欧泽亚时间8点的天气为晴朗或碧空，则8-16为有效期
								status = '当前触发有效';
								dis = currentEDStartAt + 16 * oneET - now.valueOf();
								disSuffix = '后失效';
								if (raw_respawn < currentEDStartAt + 9 * oneET) {
									hoverDateBegin = dateFormat(currentEDStartAt + 9 * oneET);
									hoverDuration = '持续' + durationFormat(7 * oneET);
								} else {
									hoverDateBegin = dateFormat(raw_respawn);
									hoverDuration = '持续' + durationFormat(currentEDStartAt + 16 * oneET - raw_respawn.valueOf());
								}
								hoverDateEnd = dateFormat(currentEDStartAt + 16 * oneET);
							} else if (j == 2) {
								// 若今日只有艾欧泽亚时间16点的天气为晴朗或碧空，则16-17为有效期
								status = '当前触发有效';
								dis = currentEDStartAt + 17 * oneET - now.valueOf();
								disSuffix = '后失效';
								if (raw_respawn < currentEDStartAt + 16 * oneET) {
									hoverDateBegin = dateFormat(currentEDStartAt + 16 * oneET);
									hoverDuration = '持续' + durationFormat(1 * oneET);
								} else {
									hoverDateBegin = dateFormat(raw_respawn);
									hoverDuration = '持续' + durationFormat(currentEDStartAt + 17 * oneET - raw_respawn.valueOf());
								}
								hoverDateEnd = dateFormat(currentEDStartAt + 17 * oneET);
							} else {
								// 若今日艾欧泽亚时间8点和16点的天气均为晴朗或碧空，则8-17为有效期
								status = '当前触发有效';
								dis = currentEDStartAt + 17 * oneET - now.valueOf();
								disSuffix = '后失效';
								if (raw_respawn < currentEDStartAt + 9 * oneET) {
									hoverDateBegin = dateFormat(currentEDStartAt + 9 * oneET);
									hoverDuration = '持续' + durationFormat(8 * oneET);
								} else {
									hoverDateBegin = dateFormat(raw_respawn);
									hoverDuration = '持续' + durationFormat(currentEDStartAt + 17 * oneET - raw_respawn.valueOf());
								}
								hoverDateEnd = dateFormat(currentEDStartAt + 17 * oneET);
							}
						} else {
							// 若当前时间不满足条件
							for (i = 0, j = 0; j == 0; i++) {
								if (weatherForecast(currentEDStartAt + i * oneED + 8 * oneET) < 60) {
									// 若今日艾欧泽亚时间8点的天气为晴朗或碧空
									j += 1;
								}
								if (weatherForecast(currentEDStartAt + i * oneED + 16 * oneET) < 60) {
									// 若今日艾欧泽亚时间16点的天气为晴朗或碧空
									j += 2;
								}
								if (j == 0) continue;
								// 若今日艾欧泽亚时间8点或16点至少有一个晴朗或碧空则继续计算，否则直接进入下一轮循环
								if (j == 1) {
									// 若今日只有艾欧泽亚时间8点的天气为晴朗或碧空，则8-16为有效期
									status = '当前触发无效';
									dis = currentEDStartAt + i * oneED + 9 * oneET - now.valueOf();
									disSuffix = '后生效';
									hoverDateBegin = dateFormat(currentEDStartAt + i * oneED + 9 * oneET);
									hoverDateEnd = dateFormat(currentEDStartAt + i * oneED + 16 * oneET);
									hoverDuration = '持续' + durationFormat(7 * oneET);
								} else if (j == 2) {
									// 若今日只有艾欧泽亚时间16点的天气为晴朗或碧空，则16-17为有效期
									status = '当前触发无效';
									dis = currentEDStartAt + i * oneED + 16 * oneET - now.valueOf();
									disSuffix = '后生效';
									hoverDateBegin = dateFormat(currentEDStartAt + i * oneED + 16 * oneET);
									hoverDateEnd = dateFormat(currentEDStartAt + i * oneED + 17 * oneET);
									hoverDuration = '持续' + durationFormat(1 * oneET);
								} else {
									// 若今日艾欧泽亚时间8点和16点的天气均为晴朗或碧空，则8-17为有效期
									status = '当前触发无效';
									dis = currentEDStartAt + i * oneED + 9 * oneET - now.valueOf();
									disSuffix = '后生效';
									hoverDateBegin = dateFormat(currentEDStartAt + i * oneED + 9 * oneET);
									hoverDateEnd = dateFormat(currentEDStartAt + i * oneED + 17 * oneET);
									hoverDuration = '持续' + durationFormat(8 * oneET);
								}
								if (i == 0 && ((j == 1 && currentET >= 16) || (j > 1 && currentET >= 17))) {
									j = 0;
									continue;
								}
								break;
							}
						}
					}
					dis = disFormat(dis) + disSuffix + ' <img src="https://oss.coinaqrs.com/image/icon/clearsky.png" />';
				}
			}
			let icon;
			switch (status) {
				case '当前触发有效': icon = 'tick'; break;
				case '当前触发无效': icon = 'cross'; break;
				default: icon = 'question';
			}
			// document.getElementById('validIcon_' + i).setAttribute('class', 'icon ' + icon);
			// document.getElementById('validStatus_' + i).innerHTML = status;
			// document.getElementById('validDis_' + i).innerHTML = dis;
			// document.getElementById('validDis_' + i).title = '【' + name + '】的有效触发状态' + '\n开始时间：' + hoverDateBegin + '\n结束时间：' + hoverDateEnd + '\n（' + hoverDuration + '）';
			output += `<div class="status">
                <div class="icon ${icon}" id="validIcon_${i}"></div>
                <div class="text">
                    <div id="validStatus_${i}">${status}</div>
                    <div id="validDis_${i}" title="【${name}】的有效触发状态\n开始时间：${hoverDateBegin}\n结束时间：${hoverDateEnd}\n（${hoverDuration}）">${dis}</div>
                </div>
            </div>`;

			// 报失按钮（以及部分击杀按钮）
			let buttonClassKill, buttonClassLoss, buttonClassCancel, buttonCursorKill, buttonCursorLoss, buttonCursorCancel;
			if (now > raw_respawn) {
				buttonClassKill = '';
				buttonClassLoss = '';
				buttonCursorKill = 'pointer';
				buttonCursorLoss = 'pointer';
				// document.getElementById('kill_' + i).classList.remove('unavailable');
				// document.getElementById('kill_' + i).style.cursor = 'pointer';
				// document.getElementById('loss_' + i).classList.remove('unavailable');
				// document.getElementById('loss_' + i).style.cursor = 'pointer';
			} else {
				buttonClassKill = 'unavailable';
				buttonClassLoss = 'unavailable';
				buttonCursorKill = 'default';
				buttonCursorLoss = 'default';
				// document.getElementById('kill_' + i).classList.add('unavailable');
				// document.getElementById('kill_' + i).style.cursor = 'default';
				// document.getElementById('loss_' + i).classList.add('unavailable');
				// document.getElementById('loss_' + i).style.cursor = 'default';
			}
			if (loss == 0) {
				buttonClassLoss += ' loss_false';
				// document.getElementById('loss_' + i).classList.replace('loss_true', 'loss_false');
			} else {
				buttonClassLoss += ' loss_true';
				// document.getElementById('loss_' + i).classList.replace('loss_false', 'loss_true');
			}

			// 回溯按钮
			if (death != death_before) {
				// 死亡时间与上次死亡时间不相同则可以回溯
				buttonClassCancel = '';
				buttonCursorCancel = 'pointer';
				// document.getElementById('cancel_' + i).classList.remove('unavailable');
				// document.getElementById('cancel_' + i).style.cursor = 'pointer';
			} else {
				buttonClassCancel = 'unavailable';
				buttonCursorCancel = 'default';
				// document.getElementById('cancel_' + i).classList.add('unavailable');
				// document.getElementById('cancel_' + i).style.cursor = 'default';
			}

			output += `<div class="button">
                <div class="upload ${buttonClassKill}" id="kill_${i}" title="上传击杀情报" style="cursor: ${buttonCursorKill};" onclick="reportKill('${id}', '${name}', '${instance}', ${raw_respawn.valueOf()})"></div>
                <div class="speculate ${buttonClassKill}" id="speculate${i}" title="推测击杀情报" style="cursor: ${buttonCursorKill};" onclick="reportSpeculate('${id}', '${name}', '${instance}', ${raw_respawn.valueOf()})"></div>
                <div class="loss ${buttonClassLoss}" id="loss_${i}" title="登记走失" style="cursor: ${buttonCursorLoss};" onclick="reportLoss('${id}', '${name}', '${instance}', ${raw_respawn.valueOf()}, '${loss}')"></div>
                <div class="recall ${buttonClassCancel}" id="cancel_${i}" title="回溯击杀情报" style="cursor: ${buttonCursorCancel};" onclick="reportCancel('${id}', '${name}', '${instance}', ${death.valueOf()}, ${death_before.valueOf()})"></div>
            </div>`;

			output += `</div></div>`;
		}
		if (output != '') {
			document.getElementById('main_content').innerHTML = output;
		} else {
			document.getElementById('main_content').innerHTML = '<div class="elite no_result">_(:з」∠)_似乎没有符合条件的对象…</div>';
		}

		// 情报分享相关
		// const illegalData = illegal;
		// const illegalDataCurrent = illegalData.currentTotal;
		// const illegalDataTarget = illegalData.targetTotal;
		// const illegalDataTime = new Date(illegalData.time);

		// const illegalBox = document.getElementById('illegal_box');
		// const illegalCurrent = document.getElementById('illegal_count');
		// const illegalStatus = document.getElementById('illegal_status');
		// const illegalIcon = document.getElementById('illegal_icon');
		// const illegalTextFirst = document.getElementById('illegal_text_first');
		// const illegalTextSecond = document.getElementById('illegal_text_second');

		// const illegalMonth = illegalDataTime.getMonth() + 1;
		// const illegalDate = illegalDataTime.getDate();
		// let illegalHour = illegalDataTime.getHours();
		// let illegalMinute = illegalDataTime.getMinutes();
		// let illegalSecond = illegalDataTime.getSeconds();
		// if(illegalHour < 10) illegalHour = `0${illegalHour}`;
		// if(illegalMinute < 10) illegalMinute = `0${illegalMinute}`;
		// if(illegalSecond < 10) illegalSecond = `0${illegalSecond}`;

		// let illegalDataTimeRemain = new Date(illegalDataTime - now).valueOf() / 1000;
		// if(Math.trunc(illegalDataTimeRemain) < 0){
		//     return socket.emit('rfc');
		// }
		// if(illegalDataTimeRemain < 60){
		//     // 相距时间小于1分钟
		//     illegalDataTimeRemain = Math.trunc(illegalDataTimeRemain) + '秒';
		// }else if(illegalDataTimeRemain < 60 * 60){
		//     // 相距时间小于1小时
		//     illegalDataTimeRemain = Math.trunc(illegalDataTimeRemain / 60) + '分' + Math.trunc(illegalDataTimeRemain % 60) + '秒';
		// }else if(illegalDataTimeRemain < 60 * 60 * 24){
		//     // 相距时间小于1天
		//     illegalDataTimeRemain = Math.trunc(illegalDataTimeRemain / 60 / 60) + '时' + Math.trunc(illegalDataTimeRemain / 60 % 60) + '分' + Math.trunc(illegalDataTimeRemain % 60) + '秒';
		// }else{
		//     // 相距时间大于1天
		//     illegalDataTimeRemain = Math.trunc(illegalDataTimeRemain / 60 / 60 / 24) + '天' + Math.trunc(illegalDataTimeRemain / 60 / 60 % 24) + '时' + Math.trunc(illegalDataTimeRemain / 60 % 60) + '分' + Math.trunc(illegalDataTimeRemain % 60) + '秒';
		// }

		// illegalCurrent.innerHTML = illegalDataCurrent;
		// if(illegalDataCurrent < 3){
		//     illegalStatus.innerHTML = '正常扩散';
		//     illegalTextFirst.innerHTML = '成功触发或获得触发者授权时，请积极向扩散群全体成员分享恶名精英情报。';
		//     illegalTextSecond.innerHTML = '怪物狩猎过程中发现任何本地违规行为请依照相关规定主动上报！';
		//     illegalBox.classList.replace('content_red', 'content_green');
		//     illegalIcon.classList.replace('icon_close', 'icon_open');
		// }else{
		//     illegalStatus.innerHTML = '停止扩散';
		//     illegalTextFirst.innerHTML = '除80/90级与非人工触发的个体外，请暂时停止向扩散群分享恶名精英情报。';
		//     illegalTextSecond.innerHTML = `计划于北京时间 ${illegalMonth}月${illegalDate}日 ${illegalHour}:${illegalMinute}:${illegalSecond} 恢复扩散 [-${illegalDataTarget}] 。（剩余${illegalDataTimeRemain}）`;
		//     illegalBox.classList.replace('content_green', 'content_red');
		//     illegalIcon.classList.replace('icon_open', 'icon_close');
		// }

		// 留言板相关
		const noteData = note;
		for (let i = 0; i < 10; i++) {
			const noteBox = document.getElementById('note_box_' + i);
			const noteId = document.getElementById('note_id_' + i);
			const noteDelete = document.getElementById('note_delete_' + i);
			const noteInfo = document.getElementById('note_info_' + i);
			const noteText = document.getElementById('note_text_' + i);
			if (noteData[i] == undefined) {
				noteBox.style.display = '';
				noteId.innerHTML = '';
				noteDelete.style.display = '';
				noteInfo.innerHTML = '';
				noteText.innerHTML = '';
			} else {
				const noteDataId = noteData[i].id;
				const noteDataNickname = noteData[i].nickname;
				const noteDataContent = noteData[i].content;
				const noteDataTime = new Date(noteData[i].time);
				const noteDataMonth = noteDataTime.getMonth() + 1;
				const noteDataDate = noteDataTime.getDate();
				let noteDataHour = noteDataTime.getHours();
				let noteDataMinute = noteDataTime.getMinutes();
				if (noteDataHour < 10) noteDataHour = '0' + noteDataHour;
				if (noteDataMinute < 10) noteDataMinute = '0' + noteDataMinute;
				noteBox.style.display = 'block';
				noteId.innerHTML = noteDataId;
				noteDelete.style.display = 'inline';
				noteInfo.innerHTML = ` [${noteDataMonth}月${noteDataDate}日 ${noteDataHour}:${noteDataMinute}] ${noteDataNickname}：`;
				noteText.innerHTML = noteDataContent;
			}
		}

		// 维护倒计时相关
		const countdownData = countdown;
		const countdownDataTitle = countdownData.title;
		const countdownDataBegin = new Date(countdownData.begin);
		const countdownDataEnd = new Date(countdownData.end);

		const countdownBox = document.getElementById('countdown_box');
		const countdownTitle = document.getElementById('countdown_title');
		const countdownText = document.getElementById('countdown_text');

		if (now < countdownDataEnd) {

			let countdownRemain;
			let countdownHour;
			let countdownMinute;
			let countdownSecond;
			if (now < countdownDataBegin) {
				countdownRemain = new Date(countdownDataBegin - now).valueOf() / 1000;
				countdownHour = countdownDataBegin.getHours();
				countdownMinute = countdownDataBegin.getMinutes();
				countdownSecond = countdownDataBegin.getSeconds();
			} else {
				countdownRemain = new Date(countdownDataEnd - now).valueOf() / 1000;
				countdownHour = countdownDataEnd.getHours();
				countdownMinute = countdownDataEnd.getMinutes();
				countdownSecond = countdownDataEnd.getSeconds();
			}
			if (countdownHour < 10) countdownHour = `0${countdownHour}`;
			if (countdownMinute < 10) countdownMinute = `0${countdownMinute}`;
			if (countdownSecond < 10) countdownSecond = `0${countdownSecond}`;

			if (countdownRemain < 60) {
				// 相距时间小于1分钟
				countdownRemain = Math.trunc(countdownRemain) + ' 秒';
			} else if (countdownRemain < 60 * 60) {
				// 相距时间小于1小时
				countdownRemain = Math.trunc(countdownRemain / 60) + ' 分 ' + Math.trunc(countdownRemain % 60) + ' 秒';
			} else if (countdownRemain < 60 * 60 * 24) {
				// 相距时间小于1天
				countdownRemain = Math.trunc(countdownRemain / 60 / 60) + ' 时 ' + Math.trunc(countdownRemain / 60 % 60) + ' 分 ' + Math.trunc(countdownRemain % 60) + ' 秒';
			} else {
				// 相距时间大于1天
				countdownRemain = Math.trunc(countdownRemain / 60 / 60 / 24) + ' 天 ' + Math.trunc(countdownRemain / 60 / 60 % 24) + ' 时 ' + Math.trunc(countdownRemain / 60 % 60) + ' 分 ' + Math.trunc(countdownRemain % 60) + ' 秒';
			}

			countdownTitle.innerHTML = countdownDataTitle;

			if (now < countdownDataBegin) {
				countdownText.innerHTML = countdownRemain;
				countdownBox.classList.replace('maint_none', 'maint_begin');
				countdownBox.classList.replace('maint_end', 'maint_begin');
			} else {
				countdownText.innerHTML = countdownRemain;
				countdownBox.classList.replace('maint_none', 'maint_end');
				countdownBox.classList.replace('maint_begin', 'maint_end');
			}
		} else {
			countdownBox.classList.replace('maint_begin', 'maint_none');
			countdownBox.classList.replace('maint_end', 'maint_none');
		}
	}

	document.getElementById('search_elite').oninput = () => {
		update();
	}

	setInterval(() => {
		authValidCheck();
		update();
	}, 1000);

	setInterval(() => {
		requestNewData();
	}, 10 * 1000);

	socket.on('update', () => {
		requestNewData();
	});

	// 提交违规次数逻辑
	// document.getElementById('illegal_button').addEventListener('click', () => {
	//     let current = parseInt(document.getElementById('illegal_count').innerHTML);
	//     if(current == 9){
	//         return window.alert('目前计数已达到上限，在下一次递减前您不可以提交新的违规行为计数了。');
	//     }
	//     let set = window.prompt('您正在提交累加新的违规行为计数（总次数上限值为9）：', 1);
	//     if(set){
	//         let number = Math.trunc(set);
	//         let confirm;
	//         if(number < 1 || number > 9 || isNaN(number)){
	//             return window.alert('您输入的数字不在1至9（包含）的范围内，请确认填写的数字后再提交哦(●´З｀●)！');
	//         }else if(current + number > 9){
	//             return window.alert('累加新的计数后总次数将超过9次啦！必须小于等于上限值哦(●´З｀●)！');
	//         }else{
	//             confirm = window.confirm('确定要累加新的违规行为计数 ' + number + ' 次吗？确认提交后将无法撤回！（调整后的计数将会变为 ' + (current + number) + ' 次）');
	//         }
	//         if(confirm){
	//             socket.emit('illegal', number);
	//             window.alert('已为您提交新的违规行为计数！');
	//         }
	//     }
	// })

	// 提交触发留言逻辑
	document.getElementById('note_send').addEventListener('click', () => {
		const input = document.getElementById('note_input');
		const value = input.value;
		if (value.length == 0) {
			return;
		} else if (value.length < 5) {
			return window.alert('_(:з」∠)_你这是想发什么嗷，每段留言需要至少5个字才可以发布！');
		} else if (value.length > 100) {
			return window.alert('_(:з」∠)_该留言的字数超过了上限！每段留言的最大长度限定为100字嗷。');
		}
		let confirm = window.confirm(`您即将发布以下留言，请确认：\n${value}`);
		if (confirm) {
			socket.emit('note', value);
			window.alert('已为您提交新的留言！');
			input.value = '';
		}
	})

	// 删除触发留言逻辑
	for (let i = 0; i < 10; i++) {
		let id, text;
		document.getElementById('note_delete_' + i).addEventListener('click', () => {
			id = document.getElementById('note_id_' + i).innerHTML;
			text = document.getElementById('note_info_' + i).innerHTML + document.getElementById('note_text_' + i).innerHTML;
			let confirm = window.confirm(`请确认是否要删除编号为 ${id} 的留言：\n${text}`);
			if (confirm) {
				socket.emit('noteDelete', id);
				window.alert('已提交删除申请！');
			}
		})
	}
}

function updateDialog() {
	const dialogZone = document.getElementById('dialog_zone');
	const dialogVersion = document.getElementById('dialog_version');
	const dialogLevel = document.getElementById('dialog_level');
	const dialogName = document.getElementById('dialog_name');
	const dialogStatusIcon = document.getElementById('dialog_status_icon');
	const dialogStatus = document.getElementById('dialog_status');
	const dialogTip = document.getElementById('dialog_tip');
	const dialogProgressBar = document.getElementById('dialog_progress_bar');
	const dialogProgressFraction = document.getElementById('dialog_progress_fraction');
	const dialogProgressPercentage = document.getElementById('dialog_progress_percentage');
	const dialogList = document.getElementById('dialog_list');
	const dialogLast = document.getElementById('dialog_last');
	const dialogButton = document.getElementById('dialog_right_button');
	let objectId = currentDialogObjectId;
	let locationData;
	let zone, version, level, name, color;
	for (let i = 0; i < eliteData.length; i++) {
		if (eliteData[i].id == objectId) {
			locationData = analyseLocationData(eliteData[i].location);
			zone = eliteData[i].zone;
			instance = eliteData[i].instance;
			instance ? instance = ` (${instance}线)` : instance = '';
			level = eliteData[i].level;
			name = eliteData[i].name;
			let j;
			for (j = 0; j < eliteStandard.length && name != eliteStandard[j].name; j++);
			version = eliteStandard[j].version;
			switch (eliteData[i].version) {
				case '2.0': color = 'var(--version-color-arealmreborn)'; break;
				case '3.0': color = 'var(--version-color-heavensward)'; break;
				case '4.0': color = 'var(--version-color-stormblood)'; break;
				case '5.0': color = 'var(--version-color-shadowbringers)'; break;
				case '6.0': color = 'var(--version-color-endwalker)'; break;
				default: color = 'var(--version-color-arealmreborn)';
			}
			break;
		}
	}
	let total = locationData.length - 1, current = 0;
	for (let i = 0; i < locationData.length; i++) if (locationData[i].status) current++;
	dialogZone.innerHTML = zone + instance;
	dialogVersion.innerHTML = version;
	dialogVersion.style.backgroundColor = color;
	dialogLevel.innerHTML = `${level}级`;
	dialogName.innerHTML = name;
	if (current == 0) {
		dialogStatusIcon.classList.remove('icon_inprogress');
		dialogStatusIcon.classList.remove('icon_complete');
		dialogStatusIcon.classList.add('icon_none');
		dialogStatus.innerHTML = '尚未开始';
		dialogTip.innerHTML = `（点击左侧图中点位提交目击情报）`;
	} else if (current == total) {
		dialogStatusIcon.classList.remove('icon_none');
		dialogStatusIcon.classList.remove('icon_inprogress');
		dialogStatusIcon.classList.add('icon_complete');
		dialogStatus.innerHTML = '已定位目标位置';
		dialogTip.innerHTML = `（最终位置已放大并以变化色显示）`;
	} else {
		dialogStatusIcon.classList.remove('icon_none');
		dialogStatusIcon.classList.remove('icon_complete');
		dialogStatusIcon.classList.add('icon_inprogress');
		dialogStatus.innerHTML = '正在进行施工';
		dialogTip.innerHTML = `（尚需继续收集 ${total - current} 个位置的目击情报）`;
	}
	dialogProgressBar.removeAttribute('class');
	dialogProgressBar.classList.add('bar');
	if (current / total * 100 < 50) {
		dialogProgressBar.classList.add('bar_green');
	} else if (current / total * 100 < 70) {
		dialogProgressBar.classList.add('bar_blue');
	} else if (current / total * 100 < 100) {
		dialogProgressBar.classList.add('bar_orange');
	} else {
		dialogProgressBar.classList.add('bar_red');
	}
	dialogProgressBar.style.width = `calc(2rem + ${current / total * 100}%)`;
	dialogProgressFraction.innerHTML = `${current} / ${total}`;
	dialogProgressPercentage.innerHTML = `${Math.trunc(current / total * 100)}%`;
	let list = new Array();
	let listCount = new Object();
	for (let i = 0; i < locationData.length; i++) {
		if (!locationData[i].status) continue;
		if (listCount[locationData[i].uploader]) {
			listCount[locationData[i].uploader]++;
		} else {
			listCount[locationData[i].uploader] = 1;
		}
	}
	for (let i = 0; i < Object.keys(listCount).length; i++) list.push(`${Object.keys(listCount)[i]}(${listCount[Object.keys(listCount)[i]]})`);
	if (dialogList) list.length ? dialogList.innerHTML = list.join('、') : dialogList.innerHTML = '-';
	let last = 0;
	for (let i = 0; i < locationData.length; i++) {
		if (last < new Date(`${locationData[i].time}`)) last = new Date(`${locationData[i].time}`);
	}
	let year = last.getFullYear();
	let month = last.getMonth() + 1;
	let date = last.getDate();
	let hour = last.getHours();
	let minute = last.getMinutes();
	let second = last.getSeconds();
	if (hour < 10) hour = `0${hour}`;
	if (minute < 10) minute = `0${minute}`;
	if (second < 10) second = `0${second}`;
	let ago = (new Date().valueOf() - last.valueOf()) / 1000;
	if (ago < 60) {
		ago = Math.trunc(ago) + '秒';
	} else if (ago < 60 * 60) {
		ago = Math.trunc(ago / 60) + '分' + Math.trunc(ago % 60) + '秒';
	} else if (ago < 60 * 60 * 24) {
		ago = Math.trunc(ago / 60 / 60) + '时' + Math.trunc(ago / 60 % 60) + '分' + Math.trunc(ago % 60) + '秒';
	} else {
		ago = Math.trunc(ago / 60 / 60 / 24) + '天' + Math.trunc(ago / 60 / 60 % 24) + '时' + Math.trunc(ago / 60 % 60) + '分' + Math.trunc(ago % 60) + '秒';
	}
	if (dialogLast) {
		dialogLast.innerHTML = `${year}年${month}月${date}日 ${hour}:${minute}:${second}`;
		dialogLast.nextSibling.nextSibling.innerHTML = `（${ago}前）`;
	}
	for (let i = 0; i < locationData.length; i++) {
		if (total == current) {
			if (locationData[i].status) {
				document.getElementById(`location_figure_${i}`).classList.remove('figure_blue');
				document.getElementById(`location_figure_${i}`).classList.remove('figure_red');
				document.getElementById(`location_figure_${i}`).classList.remove('figure_colorful');
				document.getElementById(`location_figure_${i}`).classList.add('figure_grey');
			} else {
				document.getElementById(`location_figure_${i}`).classList.remove('figure_grey');
				document.getElementById(`location_figure_${i}`).classList.remove('figure_blue');
				document.getElementById(`location_figure_${i}`).classList.remove('figure_red');
				document.getElementById(`location_figure_${i}`).classList.add('figure_colorful');
			}
		} else {
			if (locationData[i].status) {
				document.getElementById(`location_figure_${i}`).classList.remove('figure_grey');
				document.getElementById(`location_figure_${i}`).classList.remove('figure_blue');
				document.getElementById(`location_figure_${i}`).classList.remove('figure_colorful');
				document.getElementById(`location_figure_${i}`).classList.add('figure_red');
			} else {
				document.getElementById(`location_figure_${i}`).classList.remove('figure_grey');
				document.getElementById(`location_figure_${i}`).classList.remove('figure_red');
				document.getElementById(`location_figure_${i}`).classList.remove('figure_colorful');
				document.getElementById(`location_figure_${i}`).classList.add('figure_blue');
			}
		}
	}
	if (current) {
		dialogButton.classList.remove('unavailable');
		dialogButton.classList.add('clear');
	} else {
		dialogButton.classList.remove('clear');
		dialogButton.classList.add('unavailable');
	}
}

let lastEventObject;

function locationSelected(eventObject) {
	const select_box = eventObject.nextSibling.nextSibling;
	const box = document.getElementById('dialog_box');
	const buttonLeft = document.getElementById('dialog_left_button');
	if (lastEventObject != undefined && lastEventObject != eventObject) {
		lastEventObject.nextSibling.nextSibling.classList.remove('select_box');
	}
	if (lastEventObject == eventObject) {
		select_box.classList.toggle('select_box');
	} else {
		select_box.classList.add('select_box');
	}
	let output = '';
	const locationId = parseInt(eventObject.parentNode.getAttribute('id').substring(9));
	let objectId = currentDialogObjectId;
	let locationData;
	let zone;
	for (let i = 0; i < eliteData.length; i++) {
		if (eliteData[i].id == objectId) {
			locationData = analyseLocationData(eliteData[i].location);
			zone = eliteData[i].zone;
			break;
		}
	}
	let status, mark, coordinate, uploader, time;
	for (let i = 0; i < locationData.length; i++) {
		if (locationData[i].id == locationId) {
			status = locationData[i].status;
			mark = status == 0 ? ['text_none', '该位置未被标记'] : ['text_mark', '该位置已被标记'];
			coordinate = `${zone} (${locationData[i].x}, ${locationData[i].y})`;
			uploader = status == 0 ? '-' : locationData[i].uploader;
			if (status) {
				time = new Date(locationData[i].time);
				let year = time.getFullYear();
				let month = time.getMonth() + 1;
				let date = time.getDate();
				let hour = time.getHours();
				let minute = time.getMinutes();
				let second = time.getSeconds();
				if (hour < 10) hour = `0${hour}`;
				if (minute < 10) minute = `0${minute}`;
				if (second < 10) second = `0${second}`;
				time = `${year}年${month}月${date}日 ${hour}:${minute}:${second}`;
			} else {
				time = '-';
			}
		}
	}
	if (select_box.classList.contains('select_box')) {
		output = `<div class="selected">
            <div class="text ${mark[0]}">${mark[1]}</div>
            <div class="line">
                <div class="coordinate"></div>
                <div>${coordinate}</div>
            </div>
            <div class="line">
                <div class="uploader"></div>
                <div>${uploader}</div>
            </div>
            <div class="line">
                <div class="time"></div>
                <div>${time}</div>
            </div>
        </div>`;
		if (status && !eventObject.classList.contains('figure_colorful')) {
			buttonLeft.innerHTML = '撤回目击情报';
			buttonLeft.classList.remove('confirm');
			buttonLeft.classList.add('cancel');
			buttonLeft.classList.remove('unavailable');
		} else if (!eventObject.classList.contains('figure_colorful')) {
			buttonLeft.innerHTML = '提交目击情报';
			buttonLeft.classList.remove('cancel');
			buttonLeft.classList.add('confirm');
			buttonLeft.classList.remove('unavailable');
		} else {
			buttonLeft.classList.remove('cancel');
			buttonLeft.classList.remove('confirm');
			buttonLeft.classList.add('unavailable');
		}
	} else {
		output = `<div class="unselected">
            <div class="text">该地区由以下成员施工</div>
            <div class="line">
                <div class="uploader"></div>
                <div id="dialog_list" class="list"></div>
            </div>
            <div class="line">
                <div class="time"></div>
                <div class="line_second">
                    <div id="dialog_last" class="text_second"></div>
                    <div class="text_second"></div>
                </div>
            </div>
        </div>`;
		buttonLeft.classList.add('unavailable');
		buttonLeft.classList.remove('confirm');
		buttonLeft.classList.remove('cancel');
	}
	box.innerHTML = output;
	updateDialog();
	lastEventObject = eventObject;
}

document.getElementById('dialog_left_button').onclick = () => {
	if (lastEventObject == undefined) {
		return;
	} else if (!lastEventObject.nextSibling.nextSibling.classList.contains('select_box')) {
		return;
	} else if (lastEventObject.classList.contains('figure_colorful')) {
		return;
	}
	const locationId = parseInt(lastEventObject.parentNode.getAttribute('id').substring(9));
	let objectId = currentDialogObjectId;
	let locationData;
	for (let i = 0; i < eliteData.length; i++) {
		if (eliteData[i].id == objectId) {
			locationData = analyseLocationData(eliteData[i].location);
			break;
		}
	}
	for (let i = 0; i < locationData.length; i++) {
		if (locationData[i].id == locationId) {
			locationData[i].status == 0 ? locationData[i].status = 1 : locationData[i].status = 0;
			locationData[i].time = `${new Date()}`;
			locationData[i].uploader = document.getElementById('nickname').innerHTML;
			break;
		}
	}
	let upload = '';
	for (let i = 0; i < locationData.length; i++) {
		upload += `${locationData[i].id},`;
		upload += `${locationData[i].x},`;
		upload += `${locationData[i].y},`;
		upload += `${locationData[i].top},`;
		upload += `${locationData[i].left},`;
		upload += `${locationData[i].status},`;
		upload += `${new Date(locationData[i].time).valueOf()},`;
		upload += `${locationData[i].uploader}`;
		if (i != locationData.length - 1) upload += ';';
	}
	for (let i = 0; i < eliteData.length; i++) {
		if (eliteData[i].id == objectId) {
			eliteData[i].location = upload;
			socket.emit('location', objectId, locationData, locationId);
			break;
		}
	}
	locationSelected(lastEventObject);
	updateDialog();
}

document.getElementById('dialog_right_button').onclick = () => {
	if (!window.confirm('确定要清空该地区的点位状态吗？')) return;
	let location, check;
	for (let i = 0; i < eliteData.length; i++) {
		if (eliteData[i].id == currentDialogObjectId) {
			location = analyseLocationData(eliteData[i].location);
			break;
		}
	}
	for (let i = 0; i < location.length; i++) {
		if (location[i].status) {
			check = true;
			break;
		}
	}
	if (!check) return;
	for (let i = 0; i < location.length; i++) {
		location[i].status = 0;
		location[i].time = `${new Date()}`;
		location[i].uploader = document.getElementById('nickname').innerHTML;
	}
	let upload = '';
	for (let i = 0; i < location.length; i++) {
		upload += `${location[i].id},`;
		upload += `${location[i].x},`;
		upload += `${location[i].y},`;
		upload += `${location[i].top},`;
		upload += `${location[i].left},`;
		upload += `${location[i].status},`;
		upload += `${new Date(location[i].time).valueOf()},`;
		upload += `${location[i].uploader}`;
		if (i != location.length - 1) upload += ';';
	}
	for (let i = 0; i < eliteData.length; i++) {
		if (eliteData[i].id == currentDialogObjectId) {
			eliteData[i].location = upload;
			socket.emit('location', currentDialogObjectId, location);
			break;
		}
	}
	if (lastEventObject.nextSibling.nextSibling.classList.contains('select_box')) locationSelected(lastEventObject);
	updateDialog();
	const button = document.getElementById('dialog_right_button');
	button.classList.remove('clear');
	button.classList.add('unavailable');
}

let currentDialogObjectId, dialogUpdateTimer;

function openDialog(id) {
	lastEventObject = undefined;
	currentDialogObjectId = id;
	const dialogButton = document.getElementById('dialog_left_button');
	const dialogBox = document.getElementById('dialog_box');
	dialogButton.classList.remove('confirm');
	dialogButton.classList.remove('cancel');
	dialogButton.classList.add('unavailable');
	dialogBox.innerHTML = `<div class="unselected">
        <div class="text">该地区由以下成员施工</div>
        <div class="line">
            <div class="uploader"></div>
            <div id="dialog_list" class="list"></div>
        </div>
        <div class="line">
            <div class="time"></div>
            <div class="line_second">
                <div id="dialog_last" class="text_second"></div>
                <div class="text_second"></div>
            </div>
        </div>
    </div>`;
	const dialogMapBg = document.getElementById('dialog_map_bg');
	const dialogDetailBg = document.getElementById('dialog_detail_bg');
	const dialogMap = document.getElementById('dialog_map');
	let zone, location;
	for (let i = 0; i < eliteData.length; i++) {
		if (eliteData[i].id == id) {
			zone = eliteData[i].zone;
			location = analyseLocationData(eliteData[i].location);
			break;
		}
	}
	dialogMapBg.style.backgroundImage = `url(https://oss.coinaqrs.com/image/map/${zone}.jpg)`;
	dialogDetailBg.style.backgroundImage = `url(https://oss.coinaqrs.com/image/background/${zone}.jpg)`;
	let output = new String(), figureColor;
	for (let i = 0; i < location.length; i++) {
		switch (location[i].status) {
			case 0: figureColor = 'blue'; break;
			case 1: figureColor = 'red'; break;
			default: figureColor = 'grey';
		}
		output += `<div id="location_${i}" class="location" style="top: ${location[i].top}px; left: ${location[i].left}px;">
            <div id="location_figure_${i}" class="figure figure_${figureColor}" onclick="locationSelected(this)"></div>
            <div class=""></div>
        </div>`;
	}
	dialogMap.innerHTML = output;
	updateDialog();
	dialogUpdateTimer = setInterval(() => {
		updateDialog()
	}, 1000);
	document.getElementById('dialog').style.display = 'flex';
}

document.getElementById('dialog_exit').onclick = () => {
	document.getElementById('dialog').style.display = 'none';
	clearInterval(dialogUpdateTimer);
}