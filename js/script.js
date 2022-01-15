function addTopText() {
	if (document.getElementById('top-text').value === '') {
		document.getElementById('top').innerHTML = 'Please Type Something';
	} else {
		document.getElementById('top').innerHTML = document.getElementById('top-text').value;
	}
}
function addBotText() {
	if (document.getElementById('bottom-text').value === '') {
		document.getElementById('bottom').innerHTML = 'Please Type Something';
	} else {
		document.getElementById('bottom').innerHTML = document.getElementById('bottom-text').value;
	}
}


let imageAdd = document.getElementById('add-image');
let grayScaleImg = document.getElementById('grayScaleImg');
let natureImg = document.getElementById('natureImg');
let quoteAdd = document.getElementById('add-quote');

const APIquotes =
  "https://raw.githubusercontent.com/dwyl/quotes/master/quotes.json";



imageAdd.addEventListener(
	'click', 
	async () => {
		//var res = await fetch('https://api.imgflip.com/get_memes');
		//var data = await res.json();
		//document.getElementById('my-node-img').setAttribute('src', data.data.memes[Math.floor(Math.random() * 100)].url);
		
	 let random = Math.floor(Math.random()*1000);
	
	  document.getElementById('my-node-img').setAttribute('src', `https://source.unsplash.com/random/600&random=${random}`)
	},

	false
		
);

grayScaleImg.addEventListener(
	'click',
	function () {
		
		
       let random = Math.floor(Math.random()*1000);
		document.getElementById('my-node-img').setAttribute('src', `https://source.unsplash.com/random/600/?grayscale&${random}`);
	},
	false
);

natureImg.addEventListener(
	'click',
	function () {
		
		
        let random = Math.floor(Math.random()*1000);
		document.getElementById('my-node-img').setAttribute('src', `https://source.unsplash.com/random/600/?nature&${random}`);
	},
	false
);


quoteAdd.addEventListener(
	'click', 

	async () => {
		
       	let random = Math.floor(Math.random()*1000);
		let res = await fetch(APIquotes);
		let data = await res.json();
		document.getElementById('quote').innerHTML = `"${data[random].text}"`;
		document.getElementById('author').innerHTML = `-${data[random].author}`;
	},

	false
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



let downloadBtn = document.getElementById('download-btn');

downloadBtn.onclick = function() {
	domtoimage.toBlob(document.getElementById('my-node')).then(function(blob) {
		window.saveAs(blob, 'my-card.png');
	});
}; 



