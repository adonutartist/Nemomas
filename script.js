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
const imageInput = document.getElementById("imageInput");
const imagePreview = document.getElementById("imagePreview");
const readImage = document.getElementById("readImage");
let selectedImage = null;
let previewURL = null;
let tapX = 0;
let tapY = 0;
let giftCount = 0;
let placing = false;
function showGift(gift) {
    const image = document.createElement("img");
    image.src = gift.picture;
    image.className = "gift";
    image.alt = "Gift";
    image.style.left = gift.x + "%";
    image.style.top = gift.y + "%";
    image.addEventListener("click", function () {
        readGift.src = gift.picture;
        readMessage.textContent = gift.message;
        readName.textContent = "from " + gift.name;
        readImage.hidden = !gift.image;
        if (gift.image) {
            readImage.src = gift.image;
        } else {
            readImage.removeAttribute("src");
        }
        readBox.showModal();
    });
    tree.appendChild(image);
    giftCount++;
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
form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const picture = form.querySelector("input[name='gift']:checked").value;
    const name = nameInput.value.trim();
    const message = messageInput.value.trim();
    if (!name || !message) {
        formStatus.textContent = "Please fill in both fields :>";
        return;
    }
    const submitButton = form.querySelector("button[type='submit']");
    submitButton.disabled = true;
    try {
        let compressedImage = "";
        if (selectedImage) {
            formStatus.textContent = "Squishing your picture...";
            compressedImage = await compressImage(selectedImage);
        }
        formStatus.textContent = "Hanging your gift...";
        await notebook.push({
            name: name,
            message: message,
            picture: picture,
            image: compressedImage,
            x: tapX,
            y: tapY
        });
        form.reset();
        selectedImage = null;
        if (previewURL) {
            URL.revokeObjectURL(previewURL);
            previewURL = null;
        }
        imagePreview.removeAttribute("src");
        imagePreview.hidden = true;
        formStatus.textContent = "";
        writeBox.close();
    } catch (error) {
        console.error("Gift submission failed:", error);
        formStatus.textContent =
            "Couldn't hang your gift. Try a smaller picture :c";
    } finally {
        submitButton.disabled = false;
    }
});
formCancel.addEventListener("click", function () {
    form.reset();
    selectedImage = null;
    if (previewURL) {
        URL.revokeObjectURL(previewURL);
        previewURL = null;
    }
    imagePreview.removeAttribute("src");
    imagePreview.hidden = true;
    formStatus.textContent = "";
    writeBox.close();
});
closeButton.addEventListener("click", function () {
    readBox.close();
});
imageInput.addEventListener("change", function () {
    const file = imageInput.files[0];
    if (previewURL) {
        URL.revokeObjectURL(previewURL);
        previewURL = null;
    }
    selectedImage = null;
    imagePreview.hidden = true;
    if (!file) return;
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];
    if (!allowedTypes.includes(file.type)) {
        formStatus.textContent = "That file isn't a supported image :c";
        imageInput.value = "";
        return;
    }
    if (file.size > 5 * 1024 * 1024) {
        formStatus.textContent = "Keep your picture under 5 MB :>";
        imageInput.value = "";
        return;
    }
    selectedImage = file;
    previewURL = URL.createObjectURL(file);
    imagePreview.src = previewURL;
    imagePreview.hidden = false;
    formStatus.textContent = "";
});
async function compressImage(file) {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    let width = bitmap.width;
    let height = bitmap.height;
    const maxDimension = 1280;
    if (width > maxDimension || height > maxDimension) {
        const scale = maxDimension / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
    }
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    let quality = 0.85;
    let blob;
    while (quality >= 0.35) {
        blob = await new Promise(resolve =>
            canvas.toBlob(resolve, "image/jpeg", quality)
        );

        if (!blob) {
            throw new Error("Image compression failed");
        }

        if (blob.size <= 90 * 1024) break;
        quality -= 0.1;
    }
    if (blob.size > 90 * 1024) {
        throw new Error("Image is too detailed to compress enough");
    }
    return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}