// ================
//       当前
// ================

// 返回当前时间戳毫秒
module.exports.nowTimestampMS = () => {
	return new Date().valueOf();
}

// 返回当前日期字符串（YYYY年M月D日）
module.exports.nowDateStringEntire = () => {
	const dateOBJ = new Date();
	const year = dateOBJ.getFullYear();
	const month = dateOBJ.getMonth() + 1;
	const date = dateOBJ.getDate();
	const output = `${year}年${month}月${date}日`;
	return output;
}

// 返回当前日期字符串（M月D日）
module.exports.nowDateStringShort = () => {
	const dateOBJ = new Date();
	const month = dateOBJ.getMonth() + 1;
	const date = dateOBJ.getDate();
	const output = `${month}月${date}日`;
	return output;
}

// 返回当前时间字符串（hh:mm:ss）
module.exports.nowTimeStringEntire = () => {
	const dateOBJ = new Date();
	let hour = dateOBJ.getHours();
	let minute = dateOBJ.getMinutes();
	let second = dateOBJ.getSeconds();
	if (hour < 10) hour = '0' + hour;
	if (minute < 10) minute = '0' + minute;
	if (second < 10) second = '0' + second;
	const output = `${hour}:${minute}:${second}`;
	return output;
}

// 返回当前时间字符串（hh:mm）
module.exports.nowTimeStringShort = () => {
	const dateOBJ = new Date();
	let hour = dateOBJ.getHours();
	let minute = dateOBJ.getMinutes();
	if (hour < 10) hour = '0' + hour;
	if (minute < 10) minute = '0' + minute;
	const output = `${hour}:${minute}`;
	return output;
}

// 返回当前日期与时间字符串（YYYY年M月D日 hh:mm:ss）
module.exports.nowDateTimeStringEntire = () => {
	const dateOBJ = new Date();
	const year = dateOBJ.getFullYear();
	const month = dateOBJ.getMonth() + 1;
	const date = dateOBJ.getDate();
	let hour = dateOBJ.getHours();
	let minute = dateOBJ.getMinutes();
	let second = dateOBJ.getSeconds();
	if (hour < 10) hour = '0' + hour;
	if (minute < 10) minute = '0' + minute;
	if (second < 10) second = '0' + second;
	const output = `${year}年${month}月${date}日 ${hour}:${minute}:${second}`;
	return output;
}

// 返回当前日期与时间字符串（M月D日 hh:mm）
module.exports.nowDateTimeStringShort = () => {
	const dateOBJ = new Date();
	const month = dateOBJ.getMonth() + 1;
	const date = dateOBJ.getDate();
	let hour = dateOBJ.getHours();
	let minute = dateOBJ.getMinutes();
	if (hour < 10) hour = '0' + hour;
	if (minute < 10) minute = '0' + minute;
	const output = `${month}月${date}日 ${hour}:${minute}`;
	return output;
}

// ================
//       指定
// ================

// 返回指定时间戳毫秒
module.exports.dateToTimestampMS = date => {
	return new Date(date).valueOf();
}

// 返回指定日期字符串（YYYY年M月D日）
module.exports.tsToDateStringEntire = timestampms => {
	const dateOBJ = new Date(timestampms);
	const year = dateOBJ.getFullYear();
	const month = dateOBJ.getMonth() + 1;
	const date = dateOBJ.getDate();
	const output = `${year}年${month}月${date}日`;
	return output;
}

// 返回指定日期字符串（M月D日）
module.exports.tsToDateStringShort = timestampms => {
	const dateOBJ = new Date(timestampms);
	const month = dateOBJ.getMonth() + 1;
	const date = dateOBJ.getDate();
	const output = `${month}月${date}日`;
	return output;
}

// 返回指定时间字符串（hh:mm:ss）
module.exports.tsToTimeStringEntire = timestampms => {
	const dateOBJ = new Date(timestampms);
	let hour = dateOBJ.getHours();
	let minute = dateOBJ.getMinutes();
	let second = dateOBJ.getSeconds();
	if (hour < 10) hour = '0' + hour;
	if (minute < 10) minute = '0' + minute;
	if (second < 10) second = '0' + second;
	const output = `${hour}:${minute}:${second}`;
	return output;
}

// 返回指定时间字符串（hh:mm）
module.exports.tsToTimeStringShort = timestampms => {
	const dateOBJ = new Date(timestampms);
	let hour = dateOBJ.getHours();
	let minute = dateOBJ.getMinutes();
	if (hour < 10) hour = '0' + hour;
	if (minute < 10) minute = '0' + minute;
	const output = `${hour}:${minute}`;
	return output;
}

// 返回指定日期与时间字符串（YYYY年M月D日 hh:mm:ss）
module.exports.tsToDateTimeStringEntire = timestampms => {
	const dateOBJ = new Date(timestampms);
	const year = dateOBJ.getFullYear();
	const month = dateOBJ.getMonth() + 1;
	const date = dateOBJ.getDate();
	let hour = dateOBJ.getHours();
	let minute = dateOBJ.getMinutes();
	let second = dateOBJ.getSeconds();
	if (hour < 10) hour = '0' + hour;
	if (minute < 10) minute = '0' + minute;
	if (second < 10) second = '0' + second;
	const output = `${year}年${month}月${date}日 ${hour}:${minute}:${second}`;
	return output;
}

// 返回指定日期与时间字符串（M月D日 hh:mm）
module.exports.tsToDateTimeStringShort = timestampms => {
	const dateOBJ = new Date(timestampms);
	const month = dateOBJ.getMonth() + 1;
	const date = dateOBJ.getDate();
	let hour = dateOBJ.getHours();
	let minute = dateOBJ.getMinutes();
	if (hour < 10) hour = '0' + hour;
	if (minute < 10) minute = '0' + minute;
	const output = `${month}月${date}日 ${hour}:${minute}`;
	return output;
}