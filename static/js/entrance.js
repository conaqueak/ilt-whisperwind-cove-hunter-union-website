function toggleForm() {
	section = document.querySelector('section');
	container = document.querySelector('.container');
	container.classList.toggle('active');
	section.classList.toggle('active');
}

function registerUsernameInputCheck() {
	const username = document.getElementById('regUsername');
	const tips = document.getElementById('regUsernameTips');
	if (username.value != '' && !/^[a-zA-Z][0-9a-zA-Z]{3,15}$/.test(username.value)) {
		username.style.border = '2px solid red';
		if (/^[^a-zA-Z][0-9a-zA-Z]{3,15}$/.test(username.value)) {
			tips.innerHTML = '账号需要以英文字母开头[○･｀Д´･ ○]！';
			tips.style.color = 'red';
		} else if (username.value.length < 4 || username.value.length > 16) {
			tips.innerHTML = '账号长度需要在4到16位之间[○･｀Д´･ ○]！';
			tips.style.color = 'red';
		} else {
			tips.innerHTML = '账号中仅允许包含英文字母或数字[○･｀Д´･ ○]！';
			tips.style.color = 'red';
		}
	} else {
		username.style.border = '';
		tips.innerHTML = '4-16位，可包含英文字母与数字（以英文字母开头）';
		tips.style.color = '#555';
	}
}

function registerPasswordInputCheck() {
	const password = document.getElementById('regPassword');
	const passwordRepeat = document.getElementById('regPasswordRepeat');
	const passwordTips = document.getElementById('regPasswordTips');
	const passwordRepeatTips = document.getElementById('regPasswordRepeatTips');
	if (password.value != '' && !/^[0-9a-zA-Z\x21-\x2f\x3a-\x40\x5b-\x60\x7B-\x7E]{6,20}$/.test(password.value)) {
		password.style.border = '2px solid red';
		if (!/^[0-9a-zA-Z\x21-\x2f\x3a-\x40\x5b-\x60\x7B-\x7E]+$/.test(password.value)) {
			passwordTips.innerHTML = '密码中仅允许包含英文字母、英文标点符号或数字[○･｀Д´･ ○]！';
			passwordTips.style.color = 'red';
		} else if (password.value.length < 6 || password.value.length > 20) {
			passwordTips.innerHTML = '密码长度需要在6到20位之间[○･｀Д´･ ○]！';
			passwordTips.style.color = 'red';
		}
	} else {
		password.style.border = '';
		passwordTips.innerHTML = '6-20位，可包含英文字母、英文标点符号与数字';
		passwordTips.style.color = '#555';
	}
	if (passwordRepeat.value != '' && (passwordRepeat.value != password.value || !/^[0-9a-zA-Z\x21-\x2f\x3a-\x40\x5b-\x60\x7B-\x7F]{6,20}$/.test(passwordRepeat.value))) {
		passwordRepeat.style.border = '2px solid red';
		if (passwordRepeat.value != password.value) {
			passwordRepeatTips.innerHTML = '两次输入的密码不一致[○･｀Д´･ ○]！';
			passwordRepeatTips.style.color = 'red';
		} else if (passwordRepeat.value.length < 6 || passwordRepeat.value.length > 20) {
			passwordRepeatTips.innerHTML = '密码长度需要在6到20位之间[○･｀Д´･ ○]！';
			passwordRepeatTips.style.color = 'red';
		} else if (!/^[0-9a-zA-Z\x21-\x2f\x3a-\x40\x5b-\x60\x7B-\x7F]+$/.test(passwordRepeat.value)) {
			passwordRepeatTips.innerHTML = '密码中仅允许包含英文字母、英文标点符号或数字[○･｀Д´･ ○]！';
			passwordRepeatTips.style.color = 'red';
		}
	} else {
		passwordRepeat.style.border = '';
		passwordRepeatTips.innerHTML = '再次输入上方密码以确认无误';
		passwordRepeatTips.style.color = '#555';
	}
}

function registerAuthenticationOnblur() {
	const authentication = document.getElementById('regAuthentication');
	authentication.style.border = '';
}

function registerRemoveOnfocus() {
	const tips = document.getElementById('regTips');
	tips.innerHTML = '';
}

function registerSubmitCheck() {
	const username = document.getElementById('regUsername');
	const password = document.getElementById('regPassword');
	const passwordRepeat = document.getElementById('regPasswordRepeat');
	const authentication = document.getElementById('regAuthentication');
	const tips = document.getElementById('regTips');
	let i = 0;
	if (username.value == '') {
		username.style.border = '2px solid red';
		i++;
	}
	if (password.value == '') {
		password.style.border = '2px solid red';
		i++;
	}
	if (passwordRepeat.value == '') {
		passwordRepeat.style.border = '2px solid red';
		i++;
	}
	if (authentication.value == '') {
		authentication.style.border = '2px solid red';
		i++;
	}
	if (i != 0) {
		i = 0;
		return false;
	}
	if (!/^[a-zA-Z][0-9a-zA-Z]{3,15}$/.test(username.value)) {
		return false;
	} else if (!/^[0-9a-zA-Z\x21-\x2f\x3a-\x40\x5b-\x60\x7B-\x7F]{6,20}$/.test(password.value)) {
		return false;
	} else if (passwordRepeat.value != password.value) {
		return false;
	}
	const xhr = new XMLHttpRequest();
	xhr.open('post', '/register');
	xhr.setRequestHeader('Content-type', 'application/x-www-form-urlencoded');
	xhr.send('username=' + username.value + '&password=' + password.value + '&passwordRepeat=' + passwordRepeat.value + '&authentication=' + authentication.value);
	xhr.onreadystatechange = () => {
		if (xhr.readyState == 4 && xhr.status == 200) {
			const res = JSON.parse(xhr.responseText);
			if (res.status == true) {
				alert(res.message);
				window.location.href = '/';
			} else {
				tips.innerHTML = res.message;
				return false;
			}
		}
	};
}

function loginRemoveOnblur() {
	const username = document.getElementById('logUsername');
	const password = document.getElementById('logPassword');
	if (username.value != '') username.style.border = '';
	if (password.value != '') password.style.border = '';
}

function loginUsernameRemoveOnfocus() {
	const username = document.getElementById('logUsername');
	const tips = document.getElementById('logTips');
	username.style.border = '';
	tips.innerHTML = '';
}

function loginPasswordRemoveOnfocus() {
	const password = document.getElementById('logPassword');
	const tips = document.getElementById('logTips');
	password.style.border = '';
	tips.innerHTML = '';
}

function loginSubmitCheck() {
	const username = document.getElementById('logUsername');
	const password = document.getElementById('logPassword');
	const tips = document.getElementById('logTips');
	let i = 0;
	if (username.value == '') {
		username.style.border = '2px solid red';
		i++;
	}
	if (password.value == '') {
		password.style.border = '2px solid red';
		i++;
	}
	if (i != 0) {
		i = 0;
		return false;
	}
	if (!/^[a-zA-Z][0-9a-zA-Z]{3,15}$/.test(username.value) || !/^[0-9a-zA-Z\x21-\x2f\x3a-\x40\x5b-\x60\x7B-\x7F]{6,20}$/.test(password.value)) {
		password.value = '';
		tips.innerHTML = '账号或密码不正确_(:з」∠)_';
		return false;
	}
	const xhr = new XMLHttpRequest();
	xhr.open('post', '/login');
	xhr.setRequestHeader('Content-type', 'application/x-www-form-urlencoded');
	xhr.send('username=' + username.value + '&password=' + password.value);
	xhr.onreadystatechange = () => {
		if (xhr.readyState == 4 && xhr.status == 200) {
			const res = JSON.parse(xhr.responseText);
			if (res.status == true) {
				window.location.href = '/';
			} else {
				password.value = '';
				tips.innerHTML = res.message;
				return false;
			}
		}
	};
}

function clean() {
	document.getElementById('regUsername').style.border = '';
	document.getElementById('regPassword').style.border = '';
	document.getElementById('regPasswordRepeat').style.border = '';
	document.getElementById('regAuthentication').style.border = '';
	document.getElementById('logUsername').style.border = '';
	document.getElementById('logPassword').style.border = '';
	document.getElementById('regTips').innerHTML = '';
	document.getElementById('logTips').innerHTML = '';
}

document.onkeyup = function (e) {
	var container = document.getElementById('container');
	var theEvent = window.event || e;
	var code = theEvent.keyCode || theEvent.which || theEvent.charCode;
	if (code == 13) {
		if (container.classList.contains('active')) {
			registerSubmitCheck();
		} else {
			loginSubmitCheck();
		}
	}
}