pdfjsLib.GlobalWorkerOptions.workerSrc =
'libs/pdf.worker.min.js';

let pdfBytes;
let pdfDoc;
let pdfLibDoc;

let currentPage=1;
let totalPages=1;

let scale=1.5;

let signaturePNG=null;

let signatures={};

const pdfCanvas=document.getElementById("pdfCanvas");
const overlayCanvas=document.getElementById("overlayCanvas");
const pdfCtx=pdfCanvas.getContext("2d");
const overlayCtx=overlayCanvas.getContext("2d");
let signerName = ""; //    NAMA USER
let signerAgency = ""; //NAMA INSTANSI
let NoPeg = ""; //Nomor Pegawai
let signerJabatan = ""; //JABATAN User
let dragging=false;
let selectedIndex=-1;
let resizing=false;
const HANDLE_SIZE=10;
let dragOffsetX=0;
let dragOffsetY=0;
let lastPoint = null;
let stampRatio = 1;
let activePointers = new Map();
let originalFileName = "";
let signerUserID = "";
let selectedInkColor = "#0E0E6B";
let userAccounts = [];
let selectedAccount = null;
let otpTimer = null; //OTP
let otpRemain = 0;   //OTP
let loginEmail = "";
let loginPinHash = "";

//====================================
// SESSION TIMEOUT
//====================================

const SESSION_TIMEOUT = 5 * 60 * 1000; // 5 menit

let sessionLastActivity = 0;
let sessionTimer = null;


//--------------
// SHOW REGISTER
//--------------
function showRegister(){

    document.getElementById("loginSection").style.display = "none";
    document.getElementById("registerSection").style.display = "block";

}


//--------------
// Back Login
//--------------
function backLogin(){

    // Tampilkan halaman OTP
    document.getElementById("regOtp").value="";
    document.getElementById("otpInfo").innerHTML="";

    // Tampilkan halaman login
    document.getElementById("registerSection").style.display = "none";
    document.getElementById("loginSection").style.display = "block";

    // Kosongkan form register
    document.getElementById("regEmail").value = "";
    document.getElementById("regPin").value = "";
    document.getElementById("regPin2").value = "";
    document.getElementById("registerStatus").innerHTML = "";

    // Kosongkan form login
    document.getElementById("emailInput").value = "";
    document.getElementById("pinInput").value = "";

    // Reset status login
    document.getElementById("loginStatus").innerHTML = "";

    // Sembunyikan pilihan identitas
    document.getElementById("accountSection").style.display = "none";
    document.getElementById("accountSelect").innerHTML = "";

    // Reset variabel global
    userAccounts = [];
    selectedAccount = null;
    signerName = "";
    signerAgency = "";
    signerJabatan = "";
    NoPeg = "";

}

//--------------
// RESET APLIKASI
//--------------
function resetApp(){

if(confirm("Reset aplikasi dan hapus semua data yang belum disimpan?")){

location.reload();

}

}

// README
function showReadme(){
document.getElementById("readmeModal").style.display="block";
}

function closeReadme(){
document.getElementById("readmeModal").style.display="none";
}



//====================================
// FUNGSI REGISTER PIN
//====================================
async function registerPIN(){

const otp =
document.getElementById("regOtp")
.value.trim();

const email =
document.getElementById("regEmail")
.value.trim();

const pin =
document.getElementById("regPin")
.value.trim();

const pin2 =
document.getElementById("regPin2")
.value.trim();

if(email===""){

    alert("Email wajib diisi");
    return;

}

if(otp===""){

    alert("Kode OTP wajib diisi");
    return;

}
if(pin===""){

    alert("PIN wajib diisi");
    return;

}

if(pin.length<6){

    alert("PIN minimal 6 digit");
    return;

}

if(pin!==pin2){

    alert("Konfirmasi PIN tidak sama");
    return;

}

const pinHash =
await generateHash(
email.toLowerCase().trim() +
"|" +
pin.trim()
);

const pin2Hash =
await generateHash(
email.toLowerCase().trim() +
"|" +
pin2.trim()
);

const url =
"https://script.google.com/macros/s/AKfycbwm4Qf-c5UIoOrEykFJEfYIFdrEXZEcVfgsZLdnhOTXFLaK87YSw_8FR4mxILR7ZTRdzQ/exec"+
"?action=register"+
"&email="+encodeURIComponent(email)+
"&otp="+encodeURIComponent(otp)+
"&pin="+encodeURIComponent(pinHash)+
"&pin2="+encodeURIComponent(pin2Hash);



try{

        const response = await fetch(url);

        const text = await response.text();

        const data = JSON.parse(text);

    if(data.success){

        document.getElementById("registerStatus").innerHTML=
        "<span style='color:green;font-weight:bold;'>✅ PIN berhasil dibuat.</span>";

        alert(
        "PIN berhasil disimpan.\n\nSilakan login menggunakan PIN baru."
        );

        backLogin();

    }else{

        document.getElementById("registerStatus").innerHTML=
        "<span style='color:red;font-weight:bold;'>"+data.message+"</span>";

        alert(data.message);

    }

}catch(err){

    console.error(err);

    alert(
    "Gagal menghubungi server."
    );

}

}

//====================================
// SEND OTP
//====================================
async function sendOTP(){

const email =
document.getElementById("regEmail")
.value.trim();

if(email===""){

    alert("Masukkan email terlebih dahulu.");
    return;

}

const btn =
document.getElementById("btnOTP");

btn.disabled=true;

const url =
"https://script.google.com/macros/s/AKfycbwm4Qf-c5UIoOrEykFJEfYIFdrEXZEcVfgsZLdnhOTXFLaK87YSw_8FR4mxILR7ZTRdzQ/exec"
+
"?action=sendotp"
+
"&email="
+
encodeURIComponent(email);

try{

const response = await fetch(url);

const text = await response.text();

const data = JSON.parse(text);

if(data.success){

document.getElementById("otpInfo").innerHTML=
"✅ OTP berhasil dikirim. Silakan cek Inbox atau folder Spam/Junk.";

startOTPCountdown(60);

}else{

alert(data.message);

btn.disabled=false;

}

}catch(err){

console.error(err);

alert("Gagal mengirim OTP.");

btn.disabled=false;

}

}


//====================================
// COUNT DOWN
//====================================

function startOTPCountdown(sec){

otpRemain = sec;

const btn =
document.getElementById("btnOTP");

btn.disabled=true;

btn.innerHTML =
"Kirim ulang OTP ("+otpRemain+")";

if(otpTimer){

clearInterval(otpTimer);

}

otpTimer =
setInterval(function(){

otpRemain--;

if(otpRemain<=0){

clearInterval(otpTimer);

btn.disabled=false;

btn.innerHTML="Kirim OTP";

return;

}

btn.innerHTML=
"Kirim ulang OTP ("+
otpRemain+
")";

},1000);

}

//====================================
// SIGNATURE PAD
//====================================

const sigCanvas=document.getElementById("signatureCanvas");

function resizeSignatureCanvas(){

const width =
Math.min(
700,
window.innerWidth*0.9
);

sigCanvas.width = width;
sigCanvas.height = 250;

}
resizeSignatureCanvas();

const sigCtx=sigCanvas.getContext("2d");

let drawing=false;
let sigHistory=[];

sigCtx.lineWidth=3;
sigCtx.lineCap="round";
sigCtx.strokeStyle="#1a237e";

function getPos(canvas,e){

const rect=canvas.getBoundingClientRect();

return{
x:(e.clientX-rect.left)*(canvas.width/rect.width),
y:(e.clientY-rect.top)*(canvas.height/rect.height)
};

}

function getOverlayPos(e){

const rect =
overlayCanvas.getBoundingClientRect();

const scaleX =
overlayCanvas.width / rect.width;

const scaleY =
overlayCanvas.height / rect.height;

return{
x:(e.clientX-rect.left)*scaleX,
y:(e.clientY-rect.top)*scaleY
};

}

sigCanvas.addEventListener("pointerdown",e=>{

activePointers.set(
e.pointerId,
{
x:e.clientX,
y:e.clientY
}
);

drawing=true;

const p=getPos(sigCanvas,e);

lastPoint=p;

sigCtx.beginPath();
sigCtx.moveTo(p.x,p.y);

sigHistory.push(
sigCanvas.toDataURL()
);

});

sigCanvas.addEventListener("pointermove",e=>{

activePointers.set(
e.pointerId,
{
x:e.clientX,
y:e.clientY
}
);

if(activePointers.size>=2){

dragging=false;
resizing=false;

return;
}

if(!drawing) return;

const p = getPos(sigCanvas,e);

const color =
document.getElementById("inkColor").value;

const style =
document.getElementById("penStyle").value;

sigCtx.strokeStyle = color;

let width = 2;

if(lastPoint){

const dx = p.x-lastPoint.x;
const dy = p.y-lastPoint.y;

const speed =
Math.sqrt(dx*dx+dy*dy);

if(style==="ballpoint"){

width =
Math.max(
1.2,
Math.min(
2.5,
4-(speed*0.08)
)
);

}else{

width =
Math.max(
2,
Math.min(
6,
8-(speed*0.15)
)
);

}

}

sigCtx.lineWidth = width;

sigCtx.lineTo(p.x,p.y);
sigCtx.stroke();

lastPoint = p;

});

sigCanvas.addEventListener("pointerup",e=>{

activePointers.delete(
e.pointerId
);

drawing=false;
lastPoint=null;

});

function clearSignature(){

sigCtx.clearRect(
0,0,
sigCanvas.width,
sigCanvas.height
);

sigHistory=[];

}

function undoSignature(){

if(sigHistory.length===0) return;

const img=new Image();

img.onload=()=>{

sigCtx.clearRect(
0,0,
sigCanvas.width,
sigCanvas.height
);

sigCtx.drawImage(img,0,0);

};

img.src=sigHistory.pop();

}

function createStamp(){

const imgData =
sigCtx.getImageData(
0,
0,
sigCanvas.width,
sigCanvas.height
);

const data = imgData.data;

let minX = sigCanvas.width;
let minY = sigCanvas.height;
let maxX = 0;
let maxY = 0;

for(let y=0;y<sigCanvas.height;y++){

for(let x=0;x<sigCanvas.width;x++){

const index =
(y*sigCanvas.width+x)*4;

const alpha =
data[index+3];

if(alpha>0){

if(x<minX) minX=x;
if(y<minY) minY=y;

if(x>maxX) maxX=x;
if(y>maxY) maxY=y;

}

}

}

if(maxX===0 && maxY===0){

alert("Tanda tangan masih kosong");
return;

}

const padding = 8;

minX=Math.max(0,minX-padding);
minY=Math.max(0,minY-padding);

maxX=Math.min(
sigCanvas.width,
maxX+padding
);

maxY=Math.min(
sigCanvas.height,
maxY+padding
);

const cropWidth =
maxX-minX;

const cropHeight =
maxY-minY;

stampRatio = cropWidth / cropHeight;

const cropCanvas =
document.createElement("canvas");

cropCanvas.width =
cropWidth;

cropCanvas.height =
cropHeight;

const cropCtx =
cropCanvas.getContext("2d");

cropCtx.drawImage(
sigCanvas,
minX,
minY,
cropWidth,
cropHeight,
0,
0,
cropWidth,
cropHeight
);

selectedInkColor = document.getElementById("inkColor").value;
  
signaturePNG =
cropCanvas.toDataURL(
"image/png"
);

alert(
"PNG tanda tangan siap ditempel."
);

}

//
// PDF LOAD
//

document.getElementById("pdfUpload")
.addEventListener("change", async e => {

const file = e.target.files[0];
if(!file) return;

// ===== RESET SEMUA DATA PDF SEBELUMNYA =====
pdfBytes = null;
pdfDoc = null;
pdfLibDoc = null;

signatures = {};

currentPage = 1;
totalPages = 1;

selectedIndex = -1;
dragging = false;
resizing = false;

overlayCtx.clearRect(
0,0,
overlayCanvas.width,
overlayCanvas.height
);

pdfCtx.clearRect(
0,0,
pdfCanvas.width,
pdfCanvas.height
);

// ===== LOAD PDF BARU =====
originalFileName = file.name;

try{

    pdfBytes = await file.arrayBuffer();

    pdfDoc =
    await pdfjsLib
    .getDocument({data: pdfBytes})
    .promise;

    totalPages = pdfDoc.numPages;

    pdfLibDoc =
    await PDFLib.PDFDocument.load(pdfBytes);

    renderPage(1);

}catch(err){

    console.error(err);

    if(err.message &&
       err.message.toLowerCase().includes("encrypted")){

        alert(
            "File PDF terenkripsi atau diproteksi.\n\n" +
            "Silakan buka proteksi PDF terlebih dahulu sebelum melakukan tanda tangan digital."
        );

    }else{

        alert(
            "Gagal membuka file PDF.\n\n" +
            err.message
        );

    }

    return;
 }
});


//====================================
// K2 API - GOOGLE APPS SCRIPT
//====================================

const K2_API_URL =
"https://script.google.com/macros/s/AKfycbxCRMDsIEMI2h4LVe-8F1Nb1NJaGZTIakiPpUKHxovcCz4B6mQWMpbKN_wkEEZFF5Ef-Q/exec";

async function K2_POST(data) {

    const response = await fetch(K2_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!result.success) {
        throw new Error(result.message || "Koneksi Apps Script gagal");
    }

    return result;
}

//====================================
// K2 - GENERATE QR CODE
//====================================

async function K2_generateQR(qrUrl) {

    // Load library QRCode.js jika belum tersedia
    if (!window.QRCode) {

        await new Promise((resolve, reject) => {

            const script = document.createElement("script");

            script.src =
            "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";

            script.onload = resolve;
            script.onerror = () =>
                reject(new Error("Gagal memuat library QR Code"));

            document.head.appendChild(script);

        });

    }

    const container = document.createElement("div");

    new QRCode(container, {
        text: qrUrl,
        width: 160,
        height: 160,
        correctLevel: QRCode.CorrectLevel.H
    });

    const canvas = container.querySelector("canvas");

    if (!canvas) {
        throw new Error("Gagal membuat gambar QR Code");
    }

    const qrDataURL = canvas.toDataURL("image/png");

    return qrDataURL;
}

//============================
// LOGIN PIN
//============================

async function loginPIN(){

const email =
document.getElementById("emailInput")
.value.trim();

const pin =
document.getElementById("pinInput")
.value.trim();

if(email==="" || pin===""){
    alert("Email dan PIN wajib diisi");
    return;
}

const pinHash =
await generateHash(
email.toLowerCase().trim() +
"|" +
pin.trim()
);

loginEmail = email.toLowerCase().trim();
loginPinHash = pinHash;

const url =
"https://script.google.com/macros/s/AKfycbwm4Qf-c5UIoOrEykFJEfYIFdrEXZEcVfgsZLdnhOTXFLaK87YSw_8FR4mxILR7ZTRdzQ/exec" +
"?email=" + encodeURIComponent(email) +
"&pin=" + encodeURIComponent(pinHash);


try{

const response =
await fetch(url);

const data =
await response.json();

//============================
// Cek Account
//============================

if(data.success){

    userAccounts = data.accounts || [];

    if(userAccounts.length === 0){

        alert("Email atau PIN tidak sesuai");
        return;

    }

    // Jika hanya ada satu identitas
    if(userAccounts.length === 1){

        useAccount(userAccounts[0]);
        return;

    }

    // Jika lebih dari satu identitas
    const select =
    document.getElementById("accountSelect");

    select.innerHTML = "";

    userAccounts.forEach((acc, index)=>{

        const opt =
        document.createElement("option");

        opt.value = index;

        opt.text =
        acc.nama +
        " | " +
        acc.jabatan +
        " - " +
        acc.instansi;

        select.appendChild(opt);

    });

    document.getElementById(
    "accountSection"
    ).style.display = "block";

}else{

    alert("PIN salah");

}

}catch(err){

alert(
"Gagal menghubungi server"
);

console.error(err);

}

}

//============================
// Select Account
//============================
function useSelectedAccount(){

    const index =
    document.getElementById("accountSelect").value;

    const acc =
    userAccounts[index];

    useAccount(acc);

}



//============================
// Gunakan akun terpilih
//============================
function useAccount(acc){

    if(acc.aktif !== "Y"){

        alert("User tidak aktif");
        return;

    }

    selectedAccount = acc;
    //============================
    // Timeout session
    //============================
    startSessionTimeout();

    signerName = acc.nama;
    signerAgency = acc.instansi;
    signerJabatan = acc.jabatan;
    NoPeg = String(acc.nopeg);

    document.getElementById("loginStatus").innerHTML =
    `
    <div style="color:green;font-weight:bold;">
        ✅ Login Berhasil
    </div>

    <br>

    <b>${signerName}</b>

    <br>

    ${signerJabatan}

    <br>

    ${signerAgency}
    `;

    document.getElementById(
    "accountSection"
    ).style.display="none";

    alert(
        "Login berhasil\n\n" +
        signerName +
        "\n" +
        signerJabatan +
        "\n" +
        signerAgency
    );

}

//====================================
// SESSION TIMEOUT & AUTO LOGOUT
//====================================

function startSessionTimeout(){

    sessionLastActivity = Date.now();

    if(sessionTimer){
        clearInterval(sessionTimer);
    }

    sessionTimer = setInterval(function(){

        if(!selectedAccount) return;

        const inactiveTime =
            Date.now() - sessionLastActivity;

        if(inactiveTime >= SESSION_TIMEOUT){

            logoutTTD(true);

        }

    }, 10000);

}


// Catat aktivitas pengguna
function updateSessionActivity(){

    if(selectedAccount){
        sessionLastActivity = Date.now();
    }

}


// Logout aplikasi
function logoutTTD(auto = false){

    if(sessionTimer){
        clearInterval(sessionTimer);
        sessionTimer = null;
    }

    // Bersihkan data sesi
    loginEmail = "";
    loginPinHash = "";

    selectedAccount = null;
    userAccounts = [];

    signerName = "";
    signerAgency = "";
    signerJabatan = "";
    NoPeg = "";

    // Kembali ke halaman login
    if(auto){
        alert(
            "Sesi Anda telah berakhir karena tidak ada aktivitas selama 5 menit.\n\nSilakan login kembali."
        );
    }

    location.reload();

}


// Pantau aktivitas pengguna
[
    "click",
    "mousemove",
    "mousedown",
    "keydown",
    "scroll",
    "touchstart",
    "wheel"
].forEach(function(eventName){

    document.addEventListener(
        eventName,
        updateSessionActivity,
        { passive: true }
    );

});


// Periksa sesi ketika kembali ke tab aplikasi
document.addEventListener("visibilitychange", function(){

    if(document.visibilityState === "visible" && selectedAccount){

        if(Date.now() - sessionLastActivity >= SESSION_TIMEOUT){
            logoutTTD(true);
        }

    }

});

//============================
// RENDER PDF
//============================

async function renderPage(pageNum){

const page=
await pdfDoc.getPage(pageNum);

const viewport=
page.getViewport({scale});

pdfCanvas.width=viewport.width;
pdfCanvas.height=viewport.height;

overlayCanvas.width=viewport.width;
overlayCanvas.height=viewport.height;

await page.render({
canvasContext:pdfCtx,
viewport
}).promise;

drawStamps();

document.getElementById("pageInfo")
.innerText=
`Page ${pageNum}/${totalPages}`;

}

//
// PAGE NAV
//

function prevPage(){

if(currentPage>1){

currentPage--;
renderPage(currentPage);

}

}

function nextPage(){

if(currentPage<totalPages){

currentPage++;
renderPage(currentPage);

}

}

//
// Fungsi Tempel Stamp TTD
//
function addStamp(centerX, centerY){

if(!signaturePNG){
    alert("Silakan buat PNG tanda tangan terlebih dahulu");
    return;
}

// ====================================
// KONFIRMASI PERSETUJUAN REGISTRASI
// ====================================

const approval = confirm(
    "KONFIRMASI REGISTRASI DOKUMEN\n\n" +
    "Antum akan mendaftarkan dokumen yang telah ditandatangani secara digital.\n\n" +
    "Dengan memilih OK, Antum menyatakan bahwa:\n" +
    "1. Identitas penandatangan sudah benar.\n" +
    "2. Dokumen telah diperiksa dan isinya sudah sesuai.\n" +
    "3. Antum menyetujui tanda tangan dan registrasi dokumen ini.\n" +
    "4. Dokumen akan disimpan dalam database dan diberikan ID serta QR Code verifikasi.\n\n" +
    "Apakah Antum yakin ingin melanjutkan?"

    
);

if (!approval) {
    return;
}

ensurePage();

const w = 140;
const h = w / stampRatio;

const newStamp = {

x:centerX-(w/2),
y:centerY-(h/2),

width:w,
height:h

};

signatures[currentPage].push(newStamp);

// otomatis pilih tempelan terbaru
selectedIndex =
signatures[currentPage].length - 1;

drawStamps();

}

//
// STAMP
//

function ensurePage(){

if(!signatures[currentPage]){

signatures[currentPage]=[];

}

}
//
//Double Click
//
overlayCanvas.addEventListener(
"dblclick",
e=>{

const pos = getOverlayPos(e);

addStamp(pos.x,pos.y);

});

//
//Paste Signature
//
function pasteSignature(){

addStamp(
overlayCanvas.width/2,
overlayCanvas.height/2
);

}


function drawStamps(){

overlayCtx.clearRect(
0,0,
overlayCanvas.width,
overlayCanvas.height
);

if(!signaturePNG) return;

if(!signatures[currentPage]) return;

const img=new Image();

img.onload=()=>{

signatures[currentPage]
.forEach((sig,i)=>{

overlayCtx.drawImage(
img,
sig.x,
sig.y,
sig.width,
sig.height
);

if(i===selectedIndex){

overlayCtx.fillStyle="#1976d2";

overlayCtx.fillRect(
sig.x+sig.width-10,
sig.y+sig.height-10,
10,
10
);

}

});

};

img.src=signaturePNG;

}

//
// DRAG
//

overlayCanvas.addEventListener(
"pointerdown",
e=>{

if(!signatures[currentPage]) return;

const pos =
getOverlayPos(e);

const mx = pos.x;
const my = pos.y;

for(
let i=signatures[currentPage].length-1;
i>=0;
i--
){

const s=
signatures[currentPage][i];

const handleX =
s.x+s.width-HANDLE_SIZE;

const handleY =
s.y+s.height-HANDLE_SIZE;

if(
mx>=handleX &&
mx<=handleX+HANDLE_SIZE &&
my>=handleY &&
my<=handleY+HANDLE_SIZE
){

selectedIndex=i;
resizing=true;

overlayCanvas.setPointerCapture(
e.pointerId
);

break;

}

if(
mx>=s.x &&
mx<=s.x+s.width &&
my>=s.y &&
my<=s.y+s.height
){

selectedIndex=i;
dragging=true;

dragOffsetX=mx-s.x;
dragOffsetY=my-s.y;

overlayCanvas.setPointerCapture(
e.pointerId
);

break;

}

}

});

overlayCanvas.addEventListener(
"pointermove",
e=>{

// ===== RESIZE =====
if(resizing){

const pos =
getOverlayPos(e);

const mx = pos.x;
const my = pos.y;

const sig=
signatures[currentPage][selectedIndex];

sig.width =
Math.max(
40,
mx-sig.x
);

sig.height =
sig.width / stampRatio;

drawStamps();

return;

}

// ===== DRAG =====
if(!dragging) return;

const pos =
getOverlayPos(e);

const mx = pos.x;
const my = pos.y;

const sig=
signatures[currentPage][selectedIndex];

sig.x=mx-dragOffsetX;
sig.y=my-dragOffsetY;

drawStamps();

});

window.addEventListener(
"pointerup",
e=>{

dragging=false;
resizing=false;

try{

overlayCanvas.releasePointerCapture(
e.pointerId
);

}catch(err){}

});

//
// UNDO
//

function undoStamp(){

if(!signatures[currentPage]) return;

signatures[currentPage].pop();

drawStamps();

}

function clearStamp(){

signatures[currentPage]=[];

drawStamps();

}

//
// HASH
//
async function generateHash(text){

const encoder =
new TextEncoder();

const data =
encoder.encode(text);

const hashBuffer =
await crypto.subtle.digest(
"SHA-256",
data
);

const hashArray =
Array.from(
new Uint8Array(hashBuffer)
);

return hashArray
.map(b=>b.toString(16).padStart(2,"0"))
.join("")
.toUpperCase();

}

//
// Generate USER ID
//

async function generateUserID(){

const rawHash =
await generateHash(
signerName +
signerAgency + 
NoPeg
);

return rawHash
.substring(0,12);

}
  
//
// fungsi konversi HEX ke RGB
//

function hexToRgb(hex){

hex = hex.replace("#","");

const bigint = parseInt(hex,16);

return PDFLib.rgb(
((bigint >> 16) & 255)/255,
((bigint >> 8) & 255)/255,
(bigint & 255)/255
);

}

//
// SAVE PDF
//
let isSavingPDF = false;
async function savePDF(){

    try{

        if(!signerName){

            alert("Silakan login terlebih dahulu");
            return;
        }
        
        if(!pdfLibDoc){
            alert("Silakan buka file PDF terlebih dahulu");
            return;
        }

        if(!signaturePNG){
            alert("Silakan buat PNG tanda tangan terlebih dahulu");
            return;
        }

        // Cegah proses Simpan PDF berjalan lebih dari satu kali
        if (isSavingPDF) return;

        isSavingPDF = true;

        const saveBtn = document.querySelector(".saveBtn");
        const processingModal = document.getElementById("processingModal");

        if (saveBtn) {
            saveBtn.disabled = true;
            saveBtn.textContent = "Sedang Memproses...";
        }

        if (processingModal) {
            processingModal.style.display = "flex";
        }

        // Beri kesempatan browser menampilkan popup sebelum proses berat dimulai
        await new Promise(resolve => requestAnimationFrame(resolve));

        // selalu load ulang dari file asli
        const pdfToSave =
        await PDFLib.PDFDocument.load(pdfBytes);

        const pages =
        pdfToSave.getPages();
        //

        if(!pdfLibDoc) return;

        signerUserID =
        await generateUserID();

        const qrModel = document.getElementById("qrModel").value;

        let qrPlacement = null;
        const qrSize = 60;

        //====================================
        // K2 - CREATE DOCUMENT
        //====================================

        const created = await K2_POST({
            action: "K2_CREATE_DOCUMENT",
            email: loginEmail,
            pinHash: loginPinHash,
            nama: signerName,
            instansi: signerAgency,
            jabatan: signerJabatan,
            nopeg: NoPeg,
            fileName: originalFileName,
            pageCount: totalPages
        });

        const documentId = created.documentId;
        const qrUrl = created.qrUrl;

       
        // Tanggal resmi dari Apps Script
        const signDate = new Date(created.tanggalTerbit).toLocaleString(
            "id-ID",
            {
                timeZone: "Asia/Makassar",
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false
            }
        ) + " WITA";

      
        for (let p = 1; p <= totalPages; p++) {

            if (!signatures[p]) continue;

            const page = pages[p - 1];

            const png = await pdfToSave.embedPng(signaturePNG);
            const size = page.getSize();

            const pageView = await pdfDoc.getPage(p);
            const viewport = pageView.getViewport({ scale });

            const ratioX = size.width / viewport.width;
            const ratioY = size.height / viewport.height;

            for (const sig of signatures[p]) {

                
                // ====================================
                // GAMBAR TANDA TANGAN
                // ====================================

                page.drawImage(png, {
                    x: sig.x * ratioX,
                    y: size.height - ((sig.y + sig.height) * ratioY),
                    width: sig.width * ratioX,
                    height: sig.height * ratioY
                });

                
                // ====================================
                // POSISI HORIZONTAL
                // ====================================

                const sigWidth = sig.width * ratioX;

                const lineX =
                    (sig.x * ratioX) + sigWidth + (sigWidth * 0.03);

                // ====================================
                // POSISI VERTIKAL
                // ====================================

                const sigTop = size.height - (sig.y * ratioY);

                const sigBottom =
                    size.height - ((sig.y + sig.height) * ratioY);

                const sigCenterY = (sigTop + sigBottom) / 2;

                const textColor = hexToRgb(selectedInkColor);

                // ====================================
                // MODEL B - DESAIN QR VERTIKAL
                // ====================================

                
                if (qrModel === "B") {
                                        
                    const blockWidth = 60;
                    const blockHeight = 72;

                    const blockX = lineX + 2;
                    const blockY = sigCenterY - (blockHeight / 2);
                    const centerX = blockX + blockWidth / 2;

                    // Font
                    const stampFont = await pdfToSave.embedFont(
                        PDFLib.StandardFonts.Helvetica
                    );

                    // Fungsi teks rata tengah
                    function drawCenteredText(text, y, fontSize) {

                        const textWidth =
                            stampFont.widthOfTextAtSize(text, fontSize);

                        page.drawText(text, {
                            x: centerX - (textWidth / 2),
                            y: y,
                            size: fontSize,
                            font: stampFont,
                            color: textColor
                        });
                    }

                    // Garis vertikal pendek
                    page.drawRectangle({
                        x: blockX,
                        y: sigCenterY - 22.5,
                        width: 0.75,
                        height: 45,
                        color: PDFLib.rgb(0, 0, 0)
                    });
                                        
                    // QR Code
                    const smallQR = qrSize / 2;

                    const qrX = centerX - (smallQR / 2);

                    // Pusat QR sejajar dengan pusat garis vertikal
                    const qrY = sigCenterY - (smallQR / 2) + 3;

                    qrPlacement = {
                        pageIndex: p - 1,
                        x: qrX,
                        y: qrY,
                        width: smallQR,
                        height: smallQR
                    };

                    // Judul di atas QR
                    drawCenteredText(
                        "Tanda Tangan Digital",
                        qrY + smallQR + 4,
                        5.5
                    );

                    // Tanggal di bawah QR
                    drawCenteredText(
                        signDate,
                        qrY - 6,
                        4.2
                    );

                    // ID Dokumen
                    drawCenteredText(
                        documentId.substring(0, 20),
                        qrY - 10,
                        4.2
                    );

                    drawCenteredText(
                        documentId.substring(20),
                        qrY - 14,
                        4.2
                    );

                }


                // ====================================
                // MODEL A - DESAIN LAMA
                // ====================================

                else {

                    const lineGap = 5;
                    const titleGap = 9;

                    const blockHeight = titleGap + (lineGap * 4);
                    const infoY = sigCenterY + (blockHeight / 2);

                    // Posisi QR
                    const qrX = lineX + 5;
                    const qrY = sigCenterY - (qrSize / 2);

                    qrPlacement = {
                        pageIndex: p - 1,
                        x: qrX,
                        y: qrY,
                        width: qrSize,
                        height: qrSize
                    };

                    const infoX = qrX + qrSize + 8;

                    // Garis vertikal
                    const blockTop = infoY + 6;

                    const blockBottom =
                        infoY - (titleGap + (lineGap * 5) + 3);

                    page.drawLine({
                        start: {
                            x: lineX,
                            y: blockTop
                        },
                        end: {
                            x: lineX,
                            y: blockBottom
                        },
                        thickness: 1,
                        color: textColor
                    });

                    // Informasi penandatangan
                    page.drawText("Ditandatangani Secara Digital", {
                        x: infoX,
                        y: infoY,
                        size: 8,
                        color: textColor
                    });

                    page.drawText(`${signerName}`, {
                        x: infoX,
                        y: infoY - titleGap,
                        size: 6,
                        color: textColor
                    });

                    page.drawText(`${signerAgency}`, {
                        x: infoX,
                        y: infoY - titleGap - lineGap,
                        size: 6,
                        color: textColor
                    });

                    page.drawText(`Jabatan : ${signerJabatan}`, {
                        x: infoX,
                        y: infoY - titleGap - (lineGap * 2),
                        size: 6,
                        color: textColor
                    });

                    page.drawText(`Tanggal : ${signDate}`, {
                        x: infoX,
                        y: infoY - titleGap - (lineGap * 3),
                        size: 6,
                        color: textColor
                    });

                    page.drawText(`ID Dokumen : ${documentId.substring(0, 25)}`, {
                        x: infoX,
                        y: infoY - titleGap - (lineGap * 4),
                        size: 5,
                        color: textColor
                    });

                    page.drawText(documentId.substring(25), {
                        x: infoX,
                        y: infoY - titleGap - (lineGap * 5),
                        size: 5,
                        color: textColor
                    });

                }
            }
        }


        // TAMBAH METADATA PDF
        pdfToSave.setAuthor(
        signerName
        );

        pdfToSave.setSubject(
        signerAgency
        );

        pdfToSave.setKeywords([
        NoPeg
        ]);

        pdfToSave.setTitle(
        originalFileName
        );

        pdfToSave.setProducer(
        "TTD PDF V3.36"
        );

        pdfToSave.setCreator(
        signerUserID
        );

       
       
            //====================================
            // K2 - EMBED QR CODE INTO PDF
            //====================================

            const qrDataURL = await K2_generateQR(qrUrl);

            // Konversi QR DataURL menjadi PNG
            const qrImageBytes = await fetch(qrDataURL)
                .then(response => response.arrayBuffer());

            // Embed QR ke PDF
            const qrImage = await pdfToSave.embedPng(qrImageBytes);

            // Pastikan posisi QR tersedia
            if (!qrPlacement) {
                throw new Error("Posisi QR Code tidak ditemukan");
            }

            // Ambil halaman tempat tanda tangan berada
            const qrPage = pages[qrPlacement.pageIndex];

            // Gambar QR di sebelah kanan garis vertikal
            qrPage.drawImage(qrImage, {
                x: qrPlacement.x,
                y: qrPlacement.y,
                width: qrPlacement.width,
                height: qrPlacement.height
            }); 

            //====================================
            // SIMPAN PDF FINAL
            //====================================

            const bytes = await pdfToSave.save();

            //====================================
            // K2 - SAVE FINAL PDF TO GOOGLE DRIVE
            //====================================

            const pdfBase64 = btoa(
                Array.from(bytes)
                    .map(byte => String.fromCharCode(byte))
                    .join("")
            );

            const saved = await K2_POST({
                action: "K2_SAVE_DOCUMENT",
                email: loginEmail,
                pinHash: loginPinHash,
                nama: signerName,
                instansi: signerAgency,
                jabatan: signerJabatan,
                nopeg: NoPeg,
                documentId: documentId,
                fileName: originalFileName,
                pdfBase64: pdfBase64
            });


            //====================================
            // DOWNLOAD PDF FINAL
            //====================================

            const blob = new Blob(
                [bytes],
                { type: "application/pdf" }
            );

            const link = document.createElement("a");

            const blobURL = URL.createObjectURL(blob);

            link.href = blobURL;
            link.download = originalFileName;

            link.click();

            setTimeout(() => {
                URL.revokeObjectURL(blobURL);
            }, 250);

    }

    catch (err) {

        console.error(err);

        alert(
            "Gagal menyimpan PDF : " + err.message
        );

    }
    finally {

        // Buka kembali tombol setelah proses selesai atau gagal
        isSavingPDF = false;

        const saveBtn = document.querySelector(".saveBtn");
        const processingModal = document.getElementById("processingModal");

        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.textContent = "Simpan PDF";
        }

        if (processingModal) {
            processingModal.style.display = "none";
        }

    }

}


//====================================
// VERIFY HASH
//====================================

async function verifyHash() {

    try {

        if (!pdfLibDoc) {
            alert("Silakan buka file PDF terlebih dahulu");
            return;
        }

        const signerNameMeta =
            pdfLibDoc.getAuthor() || "";

        const signerAgencyMeta =
            pdfLibDoc.getSubject() || "";

        const noPegMeta =
            pdfLibDoc.getKeywords() || "";

        const signerUserIDMeta =
            pdfLibDoc.getCreator() || "";


        // Periksa apakah PDF sudah ditandatangani
        if (!signerUserIDMeta) {

            alert("Document belum ditandatangani");

            document.getElementById("hashResult").innerHTML =
                "Document belum ditandatangani";

            return;
        }
   
   


        // Hitung ulang User ID
        const expectedUserID = (
            await generateHash(
                signerNameMeta +
                signerAgencyMeta +
                noPegMeta
            )
        ).substring(0, 12);


        // Bandingkan User ID
        const status =
            expectedUserID === signerUserIDMeta
                ? "✓ VALID"
                : "✗ DATA BERUBAH";


        // Tampilkan hasil verifikasi
        document.getElementById("hashResult").innerHTML = `
            <b>${status}</b>
            <br><br>
            Nama : ${signerNameMeta}
            <br>
            Instansi : ${signerAgencyMeta}
            <br>
            NoPeg. : ${noPegMeta}
            <br>
            User ID : ${signerUserIDMeta}
        `;

    } catch (err) {

        console.error(err);

        alert("Gagal membaca data penandatangan");
    }

}
