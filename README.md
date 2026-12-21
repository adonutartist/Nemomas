# Christmas + Nemo = Nemomas

<p align="center">
  <img width="816" height="781" alt="image" src="https://github.com/user-attachments/assets/081322b6-b65b-4218-8da4-71e6d13a53b4" />
</p>

A Christmas tree where people can leave gifts, pictures and messages for me to open on Christmas.

**[Live Demo](https://adonutartist.github.io/Nemomas/)**

## Features

- Interactive Christmas tree with clickable gifts.
- Leave a message with your name and choose a wrapping.
- Optionally attach an image to a gift.
- Images are compressed in the browser before being saved.
- Click gifts to read their messages and view attached pictures.
- Gifts and messages are shared between visitors.
- Responsive layout for desktop and mobile (I hope).

## Tech Stack

- **HTML** Page structure and forms.
- **CSS** Styling and layout.
- **JavaScript** Gift placement, interactions and image processing.
- **Firebase Realtime Database** Stores and syncs gifts and messages.
- **Canvas API** Resizes and compresses uploaded images.
- **FileReader API** Converts compressed images into data URLs.

## How It Works

Visitors click the tree to choose where to place a gift. They can enter their name, write a message, choose wrapping and optionally attach an image.
Images are processed in the browser before being saved. They are resized and compressed, then stored as data URLs alongside the gift information in Firebase Realtime Database (cuz of limited 1GB storage).
Firebase syncs the gift records between visitors. Clicking a gift opens its message and attached image.
