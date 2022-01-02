const APIquotes =
  "https://raw.githubusercontent.com/dwyl/quotes/master/quotes.json";

function addTopText() {
	if (document.getElementById('top-text').value === '') {
		document.getElementById('top').innerHTML = 'Type Something';
	} else {
		document.getElementById('top').innerHTML = document.getElementById('top-text').value;
	}
}
function addBotText() {
	if (document.getElementById('bottom-text').value === '') {
		document.getElementById('bottom').innerHTML = 'Type Something';
	} else {
		document.getElementById('bottom').innerHTML = document.getElementById('bottom-text').value;
	}
}

let node = document.getElementById('my-node');
let downloadBtn = document.getElementById('download-btn');
downloadBtn.onclick = function() {
	domtoimage.toBlob(document.getElementById('my-node')).then(function(blob) {
		window.saveAs(blob, 'my-card.png');
	});
};

let imageAdd = document.getElementById('add-image');
let grayScaleImg = document.getElementById('grayScaleImg');
let natureImg = document.getElementById('natureImg');
let quoteAdd = document.getElementById('add-quote');

imageAdd.addEventListener(
	'click', 
	async () => {
		//var res = await fetch('https://api.imgflip.com/get_memes');
		//var data = await res.json();
		//document.getElementById('my-node-img').setAttribute('src', data.data.memes[Math.floor(Math.random() * 100)].url);
	  document.getElementById('my-node-img').setAttribute('src', `https://source.unsplash.com/random/600&random=${Math.floor(Math.random()*1000)}`)
	},
	true
	


		
);

grayScaleImg.addEventListener(
	'click',
	async () => {
	
		document.getElementById('my-node-img').setAttribute('src', `https://source.unsplash.com/random/600&random=${Math.floor(Math.random()*1000)}/?grayscale`);
	},
	true
);

natureImg.addEventListener(
	'click',
	async () => {
	
		document.getElementById('my-node-img').setAttribute('src', `https://source.unsplash.com/random/600&random=${Math.floor(Math.random()*1000)}/?nature`);
	},
	true
);


quoteAdd.addEventListener(
	'click',

	async () => {
		var res = await fetch(APIquotes);
		var data = await res.json();
		document.getElementById('quote').innerHTML = `"${data[Math.floor(Math.random() * data.length)].text}"`;
		document.getElementById('author').innerHTML = `-${data[Math.floor(Math.random() * data.length)].author}`;
	},

	
	true
);


function readURL(input) {
	if (input.files && input.files[0]) {
		var reader = new FileReader();
		reader.readAsDataURL(input.files[0]);
		reader.onload = function(e) {
			document.getElementById('my-node-img').setAttribute('src', e.target.result);
		};
	}
}



