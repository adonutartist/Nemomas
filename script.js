const firebaseConfig = {
  apiKey: "AIzaSyCg6DnvRXDCxWkgOtgCZm6vA5L9Z72rLHE",
  authDomain: "nemomas-3f374.firebaseapp.com",
  databaseURL: "https://nemomas-3f374-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "nemomas-3f374",
  storageBucket: "nemomas-3f374.firebasestorage.app",
  messagingSenderId: "842253383869",
  appId: "1:842253383869:web:a1e177504727c13bd81fd4"
};
firebase.initializeApp(firebaseConfig);
const notebook = firebase.database().ref("gifts");
const tree = document.getElementById("tree");
const count = document.getElementById("count");
const hint = document.getElementById("hint");
const hangButton = document.getElementById("hangButton");
const cancelButton = document.getElementById("cancelButton");
const writeBox = document.getElementById("writeBox");
const form = document.getElementById("form");
const nameInput = document.getElementById("nameInput");
const messageInput = document.getElementById("messageInput");
const formCancel = document.getElementById("formCancel");
const readBox = document.getElementById("readBox");
const readGift = document.getElementById("readGift");
const readMessage = document.getElementById("readMessage");
const readName = document.getElementById("readName");
const closeButton = document.getElementById("closeButton");
const formStatus = document.getElementById("formStatus");
let tapX = 0;
let tapY = 0;
let giftCount = 0;
let placing = false;
function showGift(gift) {
    const image = document.createElement("img");
    image.src = gift.picture;
    image.className = "gift";
    image.style.left = gift.x + "%";
    image.style.top = gift.y + "%";
    image.addEventListener("click", function () {
        readGift.src = gift.picture;
        readMessage.textContent = gift.message;
        readName.textContent = "from " + gift.name;
        readBox.showModal();
    });
    tree.appendChild(image);
    giftCount = giftCount + 1;
    count.textContent = giftCount + " gifts on the tree :>";
}
notebook.on("child_added", function (snapshot) {
    showGift(snapshot.val());
});
hangButton.addEventListener("click", function () {
    placing = true;
    tree.classList.add("placing");
    hint.hidden = false;
    hangButton.hidden = true;
    cancelButton.hidden = false;
});
function stopPlacing() {
    placing = false;
    tree.classList.remove("placing");
    hint.hidden = true;
    hangButton.hidden = false;
    cancelButton.hidden = true;
}
cancelButton.addEventListener("click", stopPlacing);
tree.addEventListener("click", function (event) {
    if (!placing) return;
    const box = tree.getBoundingClientRect();
    tapX = Math.round((event.clientX - box.left) / box.width * 100);
    tapY = Math.round((event.clientY - box.top) / box.height * 100);
    stopPlacing();
    writeBox.showModal();
});
form.addEventListener("submit", function (event) {
    event.preventDefault();
    const picture = form.querySelector("input[name='gift']:checked").value;
    const name = nameInput.value.trim();
    const message = messageInput.value.trim();
    if (!name || !message) {
        formStatus.textContent = "Please fill in both fields :>";
        return;
    }
    formStatus.textContent = "Hanging your gift...";
    const submitButton = form.querySelector("button[type='submit']");
    submitButton.disabled = true;
    notebook.push({
        name: name,
        message: message,
        picture: picture,
        x: tapX,
        y: tapY
    }, function (error) {
        submitButton.disabled = false;
        if (error) {
            formStatus.textContent = "Couldn't hang your gift. Try again!";
            return;
        }
        form.reset();
        formStatus.textContent = "";
        writeBox.close();
    });
});
formCancel.addEventListener("click", function () {
    writeBox.close();
});
closeButton.addEventListener("click", function () {
    readBox.close();
});